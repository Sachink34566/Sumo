using Blinkit.Api.Common;
using Blinkit.Api.Data;
using Blinkit.Api.Dtos;
using Blinkit.Api.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Blinkit.Api.Controllers;

[ApiController]
[Route("api/category")]
[Authorize(Roles = Roles.Admin)]
public class CategoryController : ControllerBase
{
    private readonly AppDbContext _db;
    public CategoryController(AppDbContext db) => _db = db;

    [AllowAnonymous, HttpGet("get")]
    public async Task<ApiResponse> Get()
    {
        var categories = await _db.Categories.AsNoTracking().OrderByDescending(x => x.CreatedAt).ToListAsync();
        return ApiResponse.Ok("Category data", categories.Select(CategoryDto.From).ToList());
    }

    [HttpPost("add-category")]
    public async Task<ApiResponse> Add(CategoryRequest request)
    {
        var category = new Category { Name = request.Name.Trim(), Image = request.Image };
        _db.Categories.Add(category);
        await _db.SaveChangesAsync();
        return ApiResponse.Ok("Category added", CategoryDto.From(category));
    }

    [HttpPut("update")]
    public async Task<ApiResponse> Update(UpdateCategoryRequest request)
    {
        var category = await FindAsync(request.Id);
        category.Name = request.Name.Trim();
        category.Image = request.Image;
        await _db.SaveChangesAsync();
        return ApiResponse.Ok("Category updated", CategoryDto.From(category));
    }

    [HttpDelete("delete")]
    public async Task<ApiResponse> Delete(IdRequest request)
    {
        var category = await FindAsync(request.Id);
        var inUse = await _db.Categories.AnyAsync(x =>
            x.Id == request.Id && (x.SubCategories.Any() || x.Products.Any()));
        if (inUse) throw new ApiException(409, "This category is in use, so it can't be deleted");

        _db.Categories.Remove(category);
        await _db.SaveChangesAsync();
        return ApiResponse.Ok("Category deleted");
    }

    private async Task<Category> FindAsync(string id) =>
        await _db.Categories.FirstOrDefaultAsync(x => x.Id == id) ?? throw new ApiException(404, "Category not found");
}
