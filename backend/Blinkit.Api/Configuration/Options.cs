namespace Blinkit.Api.Configuration;

public class AppOptions
{
    /// <summary>Address of the Angular app. Used in emails and Stripe redirects.</summary>
    public string FrontendUrl { get; set; } = "http://localhost:4200";

    /// <summary>Public address of this API. Only needed so Stripe can show product images.</summary>
    public string PublicUrl { get; set; } = "";

    public string[] CorsOrigins { get; set; } = Array.Empty<string>();
}

public class JwtOptions
{
    public string Issuer { get; set; } = "";
    public string Audience { get; set; } = "";
    public string SigningKey { get; set; } = "";
    public int AccessTokenMinutes { get; set; } = 15;
    public int RefreshTokenDays { get; set; } = 7;
    public bool CookieSecure { get; set; } = true;
    public SameSiteMode CookieSameSite { get; set; } = SameSiteMode.Strict;
}

public class StorageOptions
{
    /// <summary>Folder for uploaded images. A relative path is resolved from the API folder.</summary>
    public string UploadPath { get; set; } = "uploads";
    public int MaxFileSizeMb { get; set; } = 5;
}

public class EmailOptions
{
    public string ResendApiKey { get; set; } = "";
    public string From { get; set; } = "";
}

public class StripeOptions
{
    public string SecretKey { get; set; } = "";
    public string WebhookSecret { get; set; } = "";
    public string ApiBase { get; set; } = "https://api.stripe.com";
}

public class AdminOptions
{
    public string Name { get; set; } = "Admin";
    public string Email { get; set; } = "";
    public string Password { get; set; } = "";
}
