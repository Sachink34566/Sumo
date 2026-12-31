using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using Blinkit.Api.Entities;

namespace Blinkit.Api.Dtos;

public record RegisterRequest(
    [Required, MaxLength(100)] string Name,
    [Required, EmailAddress, MaxLength(200)] string Email,
    [Required, MinLength(8), MaxLength(100)] string Password);

public record LoginRequest([Required] string Email, [Required] string Password);

public record VerifyEmailRequest([Required] string Code);

public record ForgotPasswordRequest([Required, EmailAddress] string Email);

public record VerifyOtpRequest([Required, EmailAddress] string Email, [Required] string Otp);

public record ResetPasswordRequest(
    [Required, EmailAddress] string Email,
    [Required] string ResetToken,
    [Required, MinLength(8), MaxLength(100)] string NewPassword,
    [Required] string ConfirmPassword);

public record UpdateUserRequest(
    [Required, MaxLength(100)] string Name,
    [Required, EmailAddress, MaxLength(200)] string Email,
    [MaxLength(20)] string? Mobile);

public record AccessTokenDto(string AccessToken);

public record ResetTokenDto(string ResetToken);

public record AvatarDto([property: JsonPropertyName("_id")] string Id, string Avatar);

public record UserDto(
    [property: JsonPropertyName("_id")] string Id,
    string Name,
    string Email,
    string Avatar,
    string Mobile,
    [property: JsonPropertyName("verify_email")] bool VerifyEmail,
    [property: JsonPropertyName("last_login_date")] DateTime? LastLoginDate,
    string Status,
    string Role)
{
    public static UserDto From(User x) =>
        new(x.Id, x.Name, x.Email, x.Avatar, x.Mobile, x.EmailVerified, x.LastLoginAt, x.Status, x.Role);
}
