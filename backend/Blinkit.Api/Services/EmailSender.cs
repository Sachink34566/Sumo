using System.Net.Http.Headers;
using Blinkit.Api.Configuration;
using Microsoft.Extensions.Options;

namespace Blinkit.Api.Services;

/// <summary>Sends email with Resend. Without an API key, Development prints the email in the console.</summary>
public class EmailSender
{
    private readonly HttpClient _http;
    private readonly EmailOptions _options;
    private readonly IHostEnvironment _environment;
    private readonly ILogger<EmailSender> _logger;

    public EmailSender(HttpClient http, IOptions<EmailOptions> options, IHostEnvironment environment,
        ILogger<EmailSender> logger)
    {
        _http = http;
        _options = options.Value;
        _environment = environment;
        _logger = logger;
    }

    public async Task SendAsync(string to, string subject, string html)
    {
        if (_options.ResendApiKey == "")
        {
            if (_environment.IsDevelopment())
                _logger.LogInformation("Email not sent (no Resend key). To: {To}, subject: {Subject}\n{Html}", to, subject, html);
            else
                _logger.LogWarning("Email not sent because Email:ResendApiKey is empty. Subject: {Subject}", subject);
            return;
        }

        try
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.resend.com/emails")
            {
                Content = JsonContent.Create(new { from = _options.From, to = new[] { to }, subject, html })
            };
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _options.ResendApiKey);
            using var response = await _http.SendAsync(request);
            if (!response.IsSuccessStatusCode)
                _logger.LogError("Resend returned {Status}: {Body}", (int)response.StatusCode,
                    await response.Content.ReadAsStringAsync());
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        {
            // A mail problem must not break registration.
            _logger.LogError(ex, "Could not reach Resend");
        }
    }
}
