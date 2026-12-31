namespace Blinkit.Api.Entities;

public static class Roles
{
    public const string Admin = "ADMIN";
    public const string User = "USER";
}

public static class UserStatus
{
    public const string Active = "Active";
    public const string Inactive = "Inactive";
    public const string Suspended = "Suspended";
}

public class User : BaseEntity
{
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public string Avatar { get; set; } = "";
    public string Mobile { get; set; } = "";
    public string Role { get; set; } = Roles.User;
    public string Status { get; set; } = UserStatus.Active;
    public DateTime? LastLoginAt { get; set; }

    public bool EmailVerified { get; set; }
    public string? EmailVerificationHash { get; set; }

    public string? OtpHash { get; set; }
    public DateTime? OtpExpiresAt { get; set; }
    public int OtpAttempts { get; set; }

    public string? ResetTokenHash { get; set; }
    public DateTime? ResetTokenExpiresAt { get; set; }

    public List<RefreshToken> RefreshTokens { get; set; } = new();
}

/// <summary>Only the SHA-256 hash is stored, so a leaked database does not leak usable tokens.</summary>
public class RefreshToken : BaseEntity
{
    public string UserId { get; set; } = "";
    public User User { get; set; } = null!;
    public string TokenHash { get; set; } = "";
    public DateTime ExpiresAt { get; set; }

    /// <summary>Set when the token has been exchanged for a new one.</summary>
    public DateTime? RotatedAt { get; set; }
}
