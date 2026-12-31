using System.Text.Json;
using Blinkit.Api.Common;
using Blinkit.Api.Dtos;
using Blinkit.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Blinkit.Api.Controllers;

[ApiController]
[Route("api/order")]
[Authorize]
public class OrderController : ControllerBase
{
    private readonly OrderService _orders;
    private readonly StripeClient _stripe;

    public OrderController(OrderService orders, StripeClient stripe)
    {
        _orders = orders;
        _stripe = stripe;
    }

    [HttpGet("order-list")]
    public async Task<ApiResponse> List() => ApiResponse.Ok("Order list", await _orders.ListAsync(User.GetUserId()));

    [HttpPost("cash-on-delivery")]
    public async Task<ApiResponse> CashOnDelivery(PlaceOrderRequest request) =>
        ApiResponse.Ok("Order placed successfully",
            await _orders.PlaceCashOrderAsync(User.GetUserId(), request.AddressId));

    [HttpPost("checkout")]
    public async Task<ApiResponse> Checkout(PlaceOrderRequest request) =>
        ApiResponse.Ok("Checkout created",
            await _orders.StartOnlinePaymentAsync(User.GetUserId(), request.AddressId));

    /// <summary>Called by Stripe, not by the Angular app.</summary>
    [AllowAnonymous, HttpPost("webhook")]
    public async Task<IActionResult> Webhook()
    {
        using var reader = new StreamReader(Request.Body);
        var payload = await reader.ReadToEndAsync();
        if (!_stripe.IsValidSignature(payload, Request.Headers["Stripe-Signature"]))
            return BadRequest(ApiResponse.Fail("Invalid signature"));

        using var json = JsonDocument.Parse(payload);
        if (json.RootElement.GetProperty("type").GetString() == "checkout.session.completed")
        {
            var session = json.RootElement.GetProperty("data").GetProperty("object");
            if (session.GetProperty("payment_status").GetString() == "paid")
                await _orders.MarkPaidAsync(session.GetProperty("id").GetString()!);
        }
        return Ok(new { received = true });
    }
}
