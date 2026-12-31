using System.Globalization;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Blinkit.Api.Common;
using Blinkit.Api.Configuration;
using Blinkit.Api.Dtos;
using Microsoft.Extensions.Options;

namespace Blinkit.Api.Services;

public record StripeLine(string Name, string? ImageUrl, decimal UnitPrice, int Quantity);

/// <summary>The two parts of Stripe this app needs: create a checkout page and check webhook signatures.</summary>
public class StripeClient
{
    private readonly HttpClient _http;
    private readonly StripeOptions _options;
    private readonly ILogger<StripeClient> _logger;

    public StripeClient(HttpClient http, IOptions<StripeOptions> options, ILogger<StripeClient> logger)
    {
        _http = http;
        _options = options.Value;
        _logger = logger;
    }

    public bool IsConfigured => _options.SecretKey != "" && _options.WebhookSecret != "";

    public async Task<CheckoutSessionDto> CreateSessionAsync(IEnumerable<StripeLine> lines, string email,
        string successUrl, string cancelUrl)
    {
        var form = new Dictionary<string, string>
        {
            ["mode"] = "payment",
            ["submit_type"] = "pay",
            ["payment_method_types[0]"] = "card",
            ["customer_email"] = email,
            ["success_url"] = successUrl,
            ["cancel_url"] = cancelUrl
        };
        var i = 0;
        foreach (var line in lines)
        {
            var key = $"line_items[{i++}]";
            form[$"{key}[quantity]"] = line.Quantity.ToString(CultureInfo.InvariantCulture);
            form[$"{key}[price_data][currency]"] = "inr";
            form[$"{key}[price_data][unit_amount]"] =
                ((long)Math.Round(line.UnitPrice * 100)).ToString(CultureInfo.InvariantCulture); // paise
            form[$"{key}[price_data][product_data][name]"] = line.Name;
            if (line.ImageUrl != null) form[$"{key}[price_data][product_data][images][0]"] = line.ImageUrl;
        }

        using var request = new HttpRequestMessage(HttpMethod.Post, $"{_options.ApiBase}/v1/checkout/sessions")
        {
            Content = new FormUrlEncodedContent(form)
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _options.SecretKey);

        using var response = await _http.SendAsync(request);
        var body = await response.Content.ReadAsStringAsync();
        if (!response.IsSuccessStatusCode)
        {
            _logger.LogError("Stripe returned {Status}: {Body}", (int)response.StatusCode, body);
            throw new ApiException(502, "Could not start the online payment. Please try again.");
        }

        using var json = JsonDocument.Parse(body);
        return new CheckoutSessionDto(
            json.RootElement.GetProperty("id").GetString()!,
            json.RootElement.GetProperty("url").GetString()!);
    }

    /// <summary>Checks the Stripe-Signature header, so nobody else can mark an order as paid.</summary>
    public bool IsValidSignature(string payload, string? header)
    {
        if (_options.WebhookSecret == "" || string.IsNullOrEmpty(header)) return false;

        var parts = header.Split(',').Select(x => x.Trim().Split('=', 2)).Where(x => x.Length == 2).ToList();
        var timestamp = parts.FirstOrDefault(x => x[0] == "t")?[1];
        if (!long.TryParse(timestamp, NumberStyles.None, CultureInfo.InvariantCulture, out var seconds)) return false;
        if (Math.Abs(DateTimeOffset.UtcNow.ToUnixTimeSeconds() - seconds) > 300) return false;

        var hash = HMACSHA256.HashData(Encoding.UTF8.GetBytes(_options.WebhookSecret),
            Encoding.UTF8.GetBytes($"{timestamp}.{payload}"));
        var expected = Encoding.UTF8.GetBytes(Convert.ToHexString(hash).ToLowerInvariant());
        return parts.Where(x => x[0] == "v1")
            .Any(x => CryptographicOperations.FixedTimeEquals(expected, Encoding.UTF8.GetBytes(x[1])));
    }
}
