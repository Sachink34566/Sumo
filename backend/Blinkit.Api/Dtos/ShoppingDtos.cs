using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using Blinkit.Api.Entities;

namespace Blinkit.Api.Dtos;

public class AddToCartRequest
{
    [Required] public string ProductId { get; set; } = "";
}

public class UpdateCartQtyRequest
{
    [JsonPropertyName("_id"), Required] public string Id { get; set; } = "";
    [Range(1, 999)] public int Qty { get; set; }
}

public class AddressRequest
{
    [JsonPropertyName("address_line"), Required, MaxLength(300)] public string AddressLine { get; set; } = "";
    [Required, MaxLength(100)] public string City { get; set; } = "";
    [Required, MaxLength(100)] public string State { get; set; } = "";
    [Required, MaxLength(20)] public string Pincode { get; set; } = "";
    [Required, MaxLength(100)] public string Country { get; set; } = "";
    [Required, MaxLength(20)] public string Mobile { get; set; } = "";
}

public class UpdateAddressRequest : AddressRequest
{
    [JsonPropertyName("_id"), Required] public string Id { get; set; } = "";
}

/// <summary>Only the address is needed. Items and prices always come from the database.</summary>
public class PlaceOrderRequest
{
    [Required] public string AddressId { get; set; } = "";
}

/// <summary>productId holds the whole product, the same as the old API.</summary>
public record CartItemDto(
    [property: JsonPropertyName("_id")] string Id,
    [property: JsonPropertyName("productId")] ProductDto Product,
    int Quantity)
{
    public static CartItemDto From(CartItem x) => new(x.Id, ProductDto.From(x.Product), x.Quantity);
}

public record AddressDto(
    [property: JsonPropertyName("_id")] string Id,
    [property: JsonPropertyName("address_line")] string AddressLine,
    string City, string State, string Pincode, string Country, string Mobile, bool Status)
{
    public static AddressDto From(Address x) =>
        new(x.Id, x.AddressLine, x.City, x.State, x.Pincode, x.Country, x.Mobile, x.Status);
}

public record OrderProductDto(string Name, List<string> Image);

public record OrderDto(
    [property: JsonPropertyName("_id")] string Id,
    string OrderId,
    string? ProductId,
    [property: JsonPropertyName("product_details")] OrderProductDto ProductDetails,
    int Quantity,
    [property: JsonPropertyName("payment_status")] string PaymentStatus,
    [property: JsonPropertyName("delivery_address")] AddressDto DeliveryAddress,
    decimal SubTotalAmt,
    decimal TotalAmt,
    DateTime CreatedAt)
{
    public static OrderDto From(Order x) => new(
        x.Id, x.OrderNumber, x.ProductId, new OrderProductDto(x.ProductName, x.ProductImages), x.Quantity,
        x.PaymentStatus, AddressDto.From(x.DeliveryAddress), x.SubTotal, x.Total, x.CreatedAt);
}

public record CheckoutSessionDto(string Id, string Url);
