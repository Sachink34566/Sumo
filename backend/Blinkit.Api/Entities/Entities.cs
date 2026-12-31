using Blinkit.Api.Data;

namespace Blinkit.Api.Entities;

public abstract class BaseEntity
{
    public string Id { get; set; } = IdGenerator.NewId();
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class Category : BaseEntity
{
    public string Name { get; set; } = "";
    public string Image { get; set; } = "";
    public List<SubCategory> SubCategories { get; set; } = new();
    public List<Product> Products { get; set; } = new();
}

public class SubCategory : BaseEntity
{
    public string Name { get; set; } = "";
    public string Image { get; set; } = "";
    public List<Category> Categories { get; set; } = new();
    public List<Product> Products { get; set; } = new();
}

public class Product : BaseEntity
{
    public string Name { get; set; } = "";
    public List<string> Images { get; set; } = new();
    public List<Category> Categories { get; set; } = new();
    public List<SubCategory> SubCategories { get; set; } = new();
    public string Unit { get; set; } = "";
    public int? Stock { get; set; }
    public decimal Price { get; set; }
    public decimal? Discount { get; set; }
    public string Description { get; set; } = "";
    public Dictionary<string, string> MoreDetails { get; set; } = new();
    public bool Publish { get; set; } = true;

    /// <summary>Price after discount. The discount amount is rounded up, as in the original app.</summary>
    public decimal FinalPrice => Price - Math.Ceiling(Price * (Discount ?? 0) / 100);
}

public class CartItem : BaseEntity
{
    public string UserId { get; set; } = "";
    public string ProductId { get; set; } = "";
    public Product Product { get; set; } = null!;
    public int Quantity { get; set; } = 1;
}

public class Address : BaseEntity
{
    public string UserId { get; set; } = "";
    public string AddressLine { get; set; } = "";
    public string City { get; set; } = "";
    public string State { get; set; } = "";
    public string Pincode { get; set; } = "";
    public string Country { get; set; } = "";
    public string Mobile { get; set; } = "";

    /// <summary>False after the user removes the address. The row stays because old orders use it.</summary>
    public bool Status { get; set; } = true;
}

public static class PaymentStatus
{
    public const string CashOnDelivery = "CASH ON DELIVERY";
    public const string Pending = "PENDING";
    public const string Paid = "PAID";
}

/// <summary>One row per product in an order, the same as the original app.</summary>
public class Order : BaseEntity
{
    public string OrderNumber { get; set; } = "";
    public string UserId { get; set; } = "";
    public string? ProductId { get; set; }

    // Copied from the product, so the order still reads correctly if the product changes later.
    public string ProductName { get; set; } = "";
    public List<string> ProductImages { get; set; } = new();

    public int Quantity { get; set; }
    public string PaymentId { get; set; } = "";
    public string PaymentStatus { get; set; } = "";
    public string DeliveryAddressId { get; set; } = "";
    public Address DeliveryAddress { get; set; } = null!;
    public decimal SubTotal { get; set; }
    public decimal Total { get; set; }
}
