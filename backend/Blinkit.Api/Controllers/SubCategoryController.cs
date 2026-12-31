using Blinkit.Api.Common;
using Blinkit.Api.Data;
using Blinkit.Api.Dtos;
using Blinkit.Api.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Blinkit.Api.Controllers;

[ApiController]
[Route("api/subcategory")]
[Authorize(Roles = Roles.Admin)]
public class SubCategoryController : ControllerBase
{
    private readonly AppDbContext _db;
    public SubCategoryController(AppDbContext db) => _db = db;

    [AllowAnonymous, HttpPost("get")]
    public async Task<ApiResponse> Get()
    {
        var items = await _db.SubCategories.AsNoTracking().Include(x => x.Categories)
            .OrderByDescending(x => x.CreatedAt).ToListAsync();
        return ApiResponse.Ok("Sub category data", items.Select(SubCategoryDto.From).ToList());
    }

    [HttpPost("create")]
    public async Task<ApiResponse> Create(SubCategoryRequest request)
    {
        var item = new SubCategory
        {
            Name = request.Name.Trim(),
            Image = request.Image,
            Categories = await LoadCategoriesAsync(request.Category)
        };
        _db.SubCategories.Add(item);
        await _db.SaveChangesAsync();
        return ApiResponse.Ok("Sub category created", SubCategoryDto.From(item));
    }

    [HttpPut("update")]
    public async Task<ApiResponse> Update(UpdateSubCategoryRequest request)
    {
        var item = await FindAsync(request.Id);
        item.Name = request.Name.Trim();
        item.Image = request.Image;
        item.Categories = await LoadCategoriesAsync(request.Category);
        await _db.SaveChangesAsync();
        return ApiResponse.Ok("Sub category updated", SubCategoryDto.From(item));
    }

    [HttpDelete("delete")]
    public async Task<ApiResponse> Delete(IdRequest request)
    {
        var item = await FindAsync(request.Id);
        if (await _db.Products.AnyAsync(x => x.SubCategories.Any(s => s.Id == request.Id)))
            throw new ApiException(409, "This sub category is in use, so it can't be deleted");

        _db.SubCategories.Remove(item);
        await _db.SaveChangesAsync();
        return ApiResponse.Ok("Sub category deleted");
    }

    private async Task<SubCategory> FindAsync(string id) =>
        await _db.SubCategories.Include(x => x.Categories).FirstOrDefaultAsync(x => x.Id == id)
        ?? throw new ApiException(404, "Sub category not found");

    private async Task<List<Category>> LoadCategoriesAsync(List<IdRef> refs)
    {
        var ids = refs.Select(x => x.Id).Distinct().ToList();
        var categories = await _db.Categories.Where(x => ids.Contains(x.Id)).ToListAsync();
        if (categories.Count != ids.Count) throw new ApiException(400, "Category not found");
        return categories;
    }
}
