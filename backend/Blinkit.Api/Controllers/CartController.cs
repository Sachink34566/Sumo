using Blinkit.Api.Common;
using Blinkit.Api.Data;
using Blinkit.Api.Dtos;
using Blinkit.Api.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Blinkit.Api.Controllers;

[ApiController]
[Route("api/cart")]
[Authorize]
public class CartController : ControllerBase
{
    private readonly AppDbContext _db;
    public CartController(AppDbContext db) => _db = db;

    [HttpGet("get")]
    public async Task<ApiResponse> Get()
    {
        var userId = User.GetUserId();
        var items = await _db.CartItems.AsNoTracking().Include(x => x.Product)
            .Where(x => x.UserId == userId).OrderBy(x => x.CreatedAt).ToListAsync();
        return ApiResponse.Ok("Cart items", items.Select(CartItemDto.From).ToList());
    }

    [HttpPost("create")]
    public async Task<ApiResponse> Add(AddToCartRequest request)
    {
        var product = await _db.Products.FirstOrDefaultAsync(x => x.Id == request.ProductId)
            ?? throw new ApiException(404, "Product not found");
        if (product.Stock == 0) throw new ApiException(400, "This product is out of stock");

        var item = new CartItem { UserId = User.GetUserId(), ProductId = product.Id, Product = product };
        _db.CartItems.Add(item);
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException
            { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            throw new ApiException(409, "Item already in cart");
        }
        return ApiResponse.Ok("Item added", CartItemDto.From(item));
    }

    [HttpPut("update-qty")]
    public async Task<ApiResponse> UpdateQty(UpdateCartQtyRequest request)
    {
        var item = await FindAsync(request.Id);
        if (request.Qty > item.Quantity && request.Qty > item.Product.Stock)
            throw new ApiException(400, $"Only {item.Product.Stock} left in stock");
        item.Quantity = request.Qty;
        await _db.SaveChangesAsync();
        return ApiResponse.Ok("Cart updated", CartItemDto.From(item));
    }

    [HttpDelete("delete-cart-item")]
    public async Task<ApiResponse> Delete(IdRequest request)
    {
        _db.CartItems.Remove(await FindAsync(request.Id));
        await _db.SaveChangesAsync();
        return ApiResponse.Ok("Item removed");
    }

    private async Task<CartItem> FindAsync(string id)
    {
        var userId = User.GetUserId();
        return await _db.CartItems.Include(x => x.Product).FirstOrDefaultAsync(x => x.Id == id && x.UserId == userId)
            ?? throw new ApiException(404, "Cart item not found");
    }
}
