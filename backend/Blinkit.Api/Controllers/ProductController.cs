using Blinkit.Api.Common;
using Blinkit.Api.Data;
using Blinkit.Api.Dtos;
using Blinkit.Api.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Blinkit.Api.Controllers;

[ApiController]
[Route("api/product")]
[Authorize(Roles = Roles.Admin)]
public class ProductController : ControllerBase
{
    private readonly AppDbContext _db;
    public ProductController(AppDbContext db) => _db = db;

    [AllowAnonymous, HttpPost("get"), HttpPost("search-product")]
    public Task<PagedResponse<ProductDto>> Get(ProductListRequest request)
    {
        var query = WithDetails();
        var words = (request.Search ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Take(10);
        foreach (var word in words)
        {
            var pattern = $"%{word.Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_")}%";
            query = query.Where(x => 
                EF.Functions.ILike(x.Name, pattern, "\\") || EF.Functions.ILike(x.Description, pattern, "\\"));
        }
        return PageAsync(query, request.Page, request.Limit);
    }

    [AllowAnonymous, HttpPost("get-product-by-category")]
    public async Task<ApiResponse> ByCategory(ProductsByCategoryRequest request)
    {
        var products = await WithDetails().Where(x => x.Categories.Any(c => c.Id == request.Id))
            .OrderByDescending(x => x.CreatedAt).ThenBy(x => x.Id).Take(15).ToListAsync();
        return ApiResponse.Ok("Category product list", products.Select(ProductDto.From).ToList());
    }

    // The spelling "pruduct" is kept from the old API.
    [AllowAnonymous, HttpPost("get-pruduct-by-category-and-subcategory")]
    public Task<PagedResponse<ProductDto>> BySubCategory(ProductsBySubCategoryRequest request) =>
        PageAsync(WithDetails().Where(x =>
                x.Categories.Any(c => c.Id == request.CategoryId) &&
                x.SubCategories.Any(s => s.Id == request.SubCategoryId)),
            request.Page, request.Limit);

    [AllowAnonymous, HttpPost("get-product-details")]
    public async Task<ApiResponse> Details(ProductDetailsRequest request)
    {
        var product = await WithDetails().FirstOrDefaultAsync(x => x.Id == request.ProductId)
            ?? throw new ApiException(404, "Product not found");
        return ApiResponse.Ok("Product details", ProductDto.From(product));
    }

    [HttpPost("create")]
    public async Task<ApiResponse> Create(ProductRequest request)
    {
        var product = new Product();
        await ApplyAsync(product, request);
        _db.Products.Add(product);
        await _db.SaveChangesAsync();
        return ApiResponse.Ok("Product created successfully", ProductDto.From(product));
    }

    [HttpPut("update-product-details")]
    public async Task<ApiResponse> Update(UpdateProductRequest request)
    {
        var product = await _db.Products.Include(x => x.Categories).Include(x => x.SubCategories).AsSplitQuery()
            .FirstOrDefaultAsync(x => x.Id == request.Id) ?? throw new ApiException(404, "Product not found");
        await ApplyAsync(product, request);
        await _db.SaveChangesAsync();
        return ApiResponse.Ok("Product updated successfully", ProductDto.From(product));
    }

    [HttpDelete("delete-product")]
    public async Task<ApiResponse> Delete(IdRequest request)
    {
        var product = await _db.Products.FirstOrDefaultAsync(x => x.Id == request.Id)
            ?? throw new ApiException(404, "Product not found");
        _db.Products.Remove(product);
        await _db.SaveChangesAsync();
        // Image files stay on disk, because old orders still show them.
        return ApiResponse.Ok("Product deleted");
    }

    private IQueryable<Product> WithDetails() =>
        _db.Products.AsNoTracking().Include(x => x.Categories).Include(x => x.SubCategories).AsSplitQuery();

    private static async Task<PagedResponse<ProductDto>> PageAsync(IQueryable<Product> query, int page, int limit)
    {
        var total = await query.CountAsync();
        var products = await query.OrderByDescending(x => x.CreatedAt).ThenBy(x => x.Id)
            .Skip((page - 1) * limit).Take(limit).ToListAsync();
        return new PagedResponse<ProductDto>
        {
            Message = "Product data",
            Data = products.Select(ProductDto.From).ToList(),
            TotalCount = total,
            TotalPage = (int)Math.Ceiling(total / (double)limit),
            Page = page,
            Limit = limit
        };
    }

    private async Task ApplyAsync(Product product, ProductRequest request)
    {
        var categoryIds = request.Category.Select(x => x.Id).Distinct().ToList();
        var subCategoryIds = request.SubCategory.Select(x => x.Id).Distinct().ToList();
        var categories = await _db.Categories.Where(x => categoryIds.Contains(x.Id)).ToListAsync();
        var subCategories = await _db.SubCategories.Where(x => subCategoryIds.Contains(x.Id)).ToListAsync();
        if (categories.Count != categoryIds.Count) throw new ApiException(400, "Category not found");
        if (subCategories.Count != subCategoryIds.Count) throw new ApiException(400, "Sub category not found");

        product.Name = request.Name.Trim();
        product.Images = request.Image;
        product.Categories = categories;
        product.SubCategories = subCategories;
        product.Unit = request.Unit.Trim();
        product.Stock = request.Stock;
        product.Price = request.Price;
        product.Discount = request.Discount;
        product.Description = request.Description.Trim();
        product.MoreDetails = request.MoreDetails ?? new Dictionary<string, string>();
    }
}
