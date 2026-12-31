using Blinkit.Api.Common;
using Blinkit.Api.Data;
using Blinkit.Api.Dtos;
using Blinkit.Api.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Blinkit.Api.Controllers;

[ApiController]
[Route("api/address")]
[Authorize]
public class AddressController : ControllerBase
{
    private readonly AppDbContext _db;
    public AddressController(AppDbContext db) => _db = db;

    [HttpGet("get")]
    public async Task<ApiResponse> Get()
    {
        var userId = User.GetUserId();
        var items = await _db.Addresses.AsNoTracking().Where(x => x.UserId == userId && x.Status)
            .OrderByDescending(x => x.CreatedAt).ToListAsync();
        return ApiResponse.Ok("Address list", items.Select(AddressDto.From).ToList());
    }

    [HttpPost("create")]
    public async Task<ApiResponse> Create(AddressRequest request)
    {
        var address = new Address { UserId = User.GetUserId() };
        Apply(address, request);
        _db.Addresses.Add(address);
        await _db.SaveChangesAsync();
        return ApiResponse.Ok("Address added", AddressDto.From(address));
    }

    [HttpPut("update")]
    public async Task<ApiResponse> Update(UpdateAddressRequest request)
    {
        var address = await FindAsync(request.Id);
        Apply(address, request);
        await _db.SaveChangesAsync();
        return ApiResponse.Ok("Address updated", AddressDto.From(address));
    }

    [HttpDelete("disable")]
    public async Task<ApiResponse> Disable(IdRequest request)
    {
        var address = await FindAsync(request.Id);
        address.Status = false;
        await _db.SaveChangesAsync();
        return ApiResponse.Ok("Address removed");
    }

    private async Task<Address> FindAsync(string id)
    {
        var userId = User.GetUserId();
        return await _db.Addresses.FirstOrDefaultAsync(x => x.Id == id && x.UserId == userId && x.Status)
            ?? throw new ApiException(404, "Address not found");
    }

    private static void Apply(Address address, AddressRequest request)
    {
        address.AddressLine = request.AddressLine.Trim();
        address.City = request.City.Trim();
        address.State = request.State.Trim();
        address.Pincode = request.Pincode.Trim();
        address.Country = request.Country.Trim();
        address.Mobile = request.Mobile.Trim();
    }
}
