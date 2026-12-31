using Blinkit.Api.Common;
using Blinkit.Api.Configuration;
using Blinkit.Api.Data;
using Blinkit.Api.Dtos;
using Blinkit.Api.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Blinkit.Api.Services;

public class OrderService
{
    private readonly AppDbContext _db;
    private readonly StripeClient _stripe;
    private readonly AppOptions _app;

    public OrderService(AppDbContext db, StripeClient stripe, IOptions<AppOptions> app)
    {
        _db = db;
        _stripe = stripe;
        _app = app.Value;
    }

    public async Task<List<OrderDto>> PlaceCashOrderAsync(string userId, string addressId)
    {
        await using var transaction = await _db.Database.BeginTransactionAsync();

        // Locks this user, so a double click cannot create the same order twice.
        await _db.Database.ExecuteSqlInterpolatedAsync($"SELECT 1 FROM users WHERE id = {userId} FOR UPDATE");

        var (cart, address) = await LoadCartAsync(userId, addressId);
        var orders = BuildOrders(userId, address, cart, PaymentStatus.CashOnDelivery, "");
        _db.Orders.AddRange(orders);
        _db.CartItems.RemoveRange(cart);
        await _db.SaveChangesAsync();
        await transaction.CommitAsync();
        return orders.Select(OrderDto.From).ToList();
    }

    /// <summary>Saves the orders as PENDING. The Stripe webhook marks them PAID.</summary>
    public async Task<CheckoutSessionDto> StartOnlinePaymentAsync(string userId, string addressId)
    {
        if (!_stripe.IsConfigured)
            throw new ApiException(503, "Online payment is not available yet. Please use cash on delivery.");

        var (cart, address) = await LoadCartAsync(userId, addressId);
        var email = await _db.Users.Where(x => x.Id == userId).Select(x => x.Email).FirstAsync();
        var frontend = _app.FrontendUrl.TrimEnd('/');

        var session = await _stripe.CreateSessionAsync(
            cart.Select(x => new StripeLine(x.Product.Name, PublicImageUrl(x.Product), x.Product.FinalPrice, x.Quantity)),
            email, $"{frontend}/success", $"{frontend}/cancel");

        _db.Orders.AddRange(BuildOrders(userId, address, cart, PaymentStatus.Pending, session.Id));
        await _db.SaveChangesAsync();
        return session;
    }

    /// <summary>Stripe can send the same event more than once, so a second call changes nothing.</summary>
    public async Task MarkPaidAsync(string sessionId)
    {
        var orders = await _db.Orders
            .Where(x => x.PaymentId == sessionId && x.PaymentStatus == PaymentStatus.Pending).ToListAsync();
        if (orders.Count == 0) return;

        foreach (var order in orders) order.PaymentStatus = PaymentStatus.Paid;

        var userId = orders[0].UserId;
        var productIds = orders.Select(x => x.ProductId).ToList();
        _db.CartItems.RemoveRange(await _db.CartItems
            .Where(x => x.UserId == userId && productIds.Contains(x.ProductId)).ToListAsync());
        await _db.SaveChangesAsync();
    }

    public async Task<List<OrderDto>> ListAsync(string userId)
    {
        var orders = await _db.Orders.AsNoTracking().Include(x => x.DeliveryAddress)
            .Where(x => x.UserId == userId && x.PaymentStatus != PaymentStatus.Pending)
            .OrderByDescending(x => x.CreatedAt).ToListAsync();
        return orders.Select(OrderDto.From).ToList();
    }

    private async Task<(List<CartItem> Cart, Address Address)> LoadCartAsync(string userId, string addressId)
    {
        var address = await _db.Addresses
            .FirstOrDefaultAsync(x => x.Id == addressId && x.UserId == userId && x.Status)
            ?? throw new ApiException(400, "Please choose a delivery address");

        var cart = await _db.CartItems.Include(x => x.Product).Where(x => x.UserId == userId)
            .OrderBy(x => x.CreatedAt).ToListAsync();
        if (cart.Count == 0) throw new ApiException(400, "Your cart is empty");

        var soldOut = cart.FirstOrDefault(x => x.Product.Stock == 0);
        if (soldOut != null) throw new ApiException(400, $"{soldOut.Product.Name} is out of stock");
        return (cart, address);
    }

    private static List<Order> BuildOrders(string userId, Address address, List<CartItem> cart, string status,
        string paymentId) =>
        cart.Select(x => new Order
        {
            OrderNumber = $"ORD-{IdGenerator.NewId()}",
            UserId = userId,
            ProductId = x.ProductId,
            ProductName = x.Product.Name,
            ProductImages = x.Product.Images.ToList(),
            Quantity = x.Quantity,
            PaymentId = paymentId,
            PaymentStatus = status,
            DeliveryAddressId = address.Id,
            DeliveryAddress = address,
            SubTotal = x.Product.Price * x.Quantity,
            Total = x.Product.FinalPrice * x.Quantity
        }).ToList();

    private string? PublicImageUrl(Product product)
    {
        var image = product.Images.FirstOrDefault();
        if (image == null) return null;
        if (image.StartsWith("http")) return image;
        return _app.PublicUrl == "" ? null : _app.PublicUrl.TrimEnd('/') + image;
    }
}
