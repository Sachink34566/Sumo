using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using Blinkit.Api.Entities;

namespace Blinkit.Api.Dtos;

public class IdRequest
{
    [JsonPropertyName("_id"), Required] public string Id { get; set; } = "";
}

/// <summary>A category or subcategory chosen in a form. Other fields the client sends are ignored.</summary>
public class IdRef
{
    [JsonPropertyName("_id"), Required] public string Id { get; set; } = "";
}

public class CategoryRequest
{
    [Required, MaxLength(100)] public string Name { get; set; } = "";
    [Required, MaxLength(500)] public string Image { get; set; } = "";
}

public class UpdateCategoryRequest : CategoryRequest
{
    [JsonPropertyName("_id"), Required] public string Id { get; set; } = "";
}

public class SubCategoryRequest : CategoryRequest
{
    [Required, MinLength(1)] public List<IdRef> Category { get; set; } = new();
}

public class UpdateSubCategoryRequest : SubCategoryRequest
{
    [JsonPropertyName("_id"), Required] public string Id { get; set; } = "";
}

public class ProductRequest
{
    [Required, MaxLength(300)] public string Name { get; set; } = "";
    [Required, MinLength(1), MaxLength(20)] public List<string> Image { get; set; } = new();
    [Required, MinLength(1)] public List<IdRef> Category { get; set; } = new();
    [Required, MinLength(1)] public List<IdRef> SubCategory { get; set; } = new();
    [Required, MaxLength(100)] public string Unit { get; set; } = "";
    [Range(0, int.MaxValue)] public int? Stock { get; set; }
    [Range(0.01, 99999999)] public decimal Price { get; set; }
    [Range(0, 100)] public decimal? Discount { get; set; }
    [Required] public string Description { get; set; } = "";
    [JsonPropertyName("more_details")] public Dictionary<string, string>? MoreDetails { get; set; }
}

public class UpdateProductRequest : ProductRequest
{
    [JsonPropertyName("_id"), Required] public string Id { get; set; } = "";
}

public class ProductListRequest
{
    [Range(1, 100000)] public int Page { get; set; } = 1;
    [Range(1, 100)] public int Limit { get; set; } = 10;
    [MaxLength(200)] public string? Search { get; set; }
}

public class ProductsByCategoryRequest
{
    [Required] public string Id { get; set; } = "";
}

public class ProductsBySubCategoryRequest
{
    [Required] public string CategoryId { get; set; } = "";
    [Required] public string SubCategoryId { get; set; } = "";
    [Range(1, 100000)] public int Page { get; set; } = 1;
    [Range(1, 100)] public int Limit { get; set; } = 10;
}

public class ProductDetailsRequest
{
    [Required] public string ProductId { get; set; } = "";
}

public record CategoryDto([property: JsonPropertyName("_id")] string Id, string Name, string Image)
{
    public static CategoryDto From(Category x) => new(x.Id, x.Name, x.Image);
}

public record SubCategoryDto(
    [property: JsonPropertyName("_id")] string Id, string Name, string Image, List<CategoryDto> Category)
{
    public static SubCategoryDto From(SubCategory x) =>
        new(x.Id, x.Name, x.Image, x.Categories.Select(CategoryDto.From).ToList());
}

public record ProductDto(
    [property: JsonPropertyName("_id")] string Id,
    string Name,
    List<string> Image,
    List<CategoryDto> Category,
    List<CategoryDto> SubCategory,
    string Unit,
    int? Stock,
    decimal Price,
    decimal? Discount,
    string Description,
    [property: JsonPropertyName("more_details")] Dictionary<string, string> MoreDetails)
{
    public static ProductDto From(Product x) => new(
        x.Id, x.Name, x.Images,
        x.Categories.Select(CategoryDto.From).ToList(),
        x.SubCategories.Select(s => new CategoryDto(s.Id, s.Name, s.Image)).ToList(),
        x.Unit, x.Stock, x.Price, x.Discount, x.Description, x.MoreDetails);
}

public record UploadDto(string Url);
