using System.Net;
using System.Security.Cryptography;
using Blinkit.Api.Common;
using Blinkit.Api.Configuration;
using Blinkit.Api.Data;
using Blinkit.Api.Dtos;
using Blinkit.Api.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Blinkit.Api.Services;

public class UserService
{
    private const int MaxOtpAttempts = 5;

    private readonly AppDbContext _db;
    private readonly IPasswordHasher<User> _hasher;
    private readonly TokenService _tokens;
    private readonly EmailSender _email;
    private readonly ImageStorage _images;
    private readonly AppOptions _app;

    public UserService(AppDbContext db, IPasswordHasher<User> hasher, TokenService tokens, EmailSender email,
        ImageStorage images, IOptions<AppOptions> app)
    {
        _db = db;
        _hasher = hasher;
        _tokens = tokens;
        _email = email;
        _images = images;
        _app = app.Value;
    }

    public async Task<UserDto> RegisterAsync(RegisterRequest request)
    {
        var email = Normalize(request.Email);
        if (await _db.Users.AnyAsync(x => x.Email == email))
            throw new ApiException(409, "This email is already registered");

        var user = new User { Name = request.Name.Trim(), Email = email };
        user.PasswordHash = _hasher.HashPassword(user, request.Password);
        var code = SetVerificationCode(user);
        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        await SendVerificationEmailAsync(user, code);
        return UserDto.From(user);
    }

    public async Task VerifyEmailAsync(string code)
    {
        var hash = TokenService.Hash(code);
        var user = await _db.Users.FirstOrDefaultAsync(x => x.EmailVerificationHash == hash)
            ?? throw new ApiException(400, "This link is invalid or was already used");
        user.EmailVerified = true;
        user.EmailVerificationHash = null;
        await _db.SaveChangesAsync();
    }

    public async Task<User> CheckLoginAsync(LoginRequest request)
    {
        var email = Normalize(request.Email);
        var user = await _db.Users.FirstOrDefaultAsync(x => x.Email == email);

        // One message for both cases, so nobody can find out which emails are registered.
        if (user == null ||
            _hasher.VerifyHashedPassword(user, user.PasswordHash, request.Password) == PasswordVerificationResult.Failed)
            throw new ApiException(400, "Invalid email or password");

        if (user.Status != UserStatus.Active)
            throw new ApiException(403, "Your account is not active. Please contact the admin.");

        user.LastLoginAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return user;
    }

    public async Task<UserDto> GetAsync(string userId) => UserDto.From(await FindAsync(userId));

    public async Task<UserDto> UpdateAsync(string userId, UpdateUserRequest request)
    {
        var user = await FindAsync(userId);
        var email = Normalize(request.Email);
        string? code = null;

        if (email != user.Email)
        {
            if (await _db.Users.AnyAsync(x => x.Email == email))
                throw new ApiException(409, "This email is already registered");
            user.Email = email;
            user.EmailVerified = false;
            code = SetVerificationCode(user);
        }

        user.Name = request.Name.Trim();
        user.Mobile = request.Mobile?.Trim() ?? "";
        await _db.SaveChangesAsync();

        if (code != null) await SendVerificationEmailAsync(user, code);
        return UserDto.From(user);
    }

    public async Task<AvatarDto> UpdateAvatarAsync(string userId, IFormFile? file)
    {
        var user = await FindAsync(userId);
        var oldAvatar = user.Avatar;
        user.Avatar = await _images.SaveAsync(file);
        await _db.SaveChangesAsync();
        _images.Delete(oldAvatar);
        return new AvatarDto(user.Id, user.Avatar);
    }

    public async Task SendPasswordOtpAsync(string emailInput)
    {
        var email = Normalize(emailInput);
        var user = await _db.Users.FirstOrDefaultAsync(x => x.Email == email);
        if (user == null) return; // The controller gives the same answer either way.

        var otp = RandomNumberGenerator.GetInt32(100000, 1000000).ToString();
        user.OtpHash = _hasher.HashPassword(user, otp);
        user.OtpExpiresAt = DateTime.UtcNow.AddMinutes(15);
        user.OtpAttempts = 0;
        user.ResetTokenHash = null;
        user.ResetTokenExpiresAt = null;
        await _db.SaveChangesAsync();

        await _email.SendAsync(user.Email, "Your password reset OTP", $@"
<p>Dear {WebUtility.HtmlEncode(user.Name)},</p>
<p>You requested a password reset. Use this OTP to continue:</p>
<div style=""background:yellow;font-size:20px;padding:20px;text-align:center;font-weight:800"">{otp}</div>
<p>This OTP is valid for 15 minutes. If you did not ask for it, you can ignore this email.</p>");
    }

    /// <summary>Checks the OTP and returns a one-time token that allows the password change.</summary>
    public async Task<string> VerifyOtpAsync(VerifyOtpRequest request)
    {
        var email = Normalize(request.Email);
        var user = await _db.Users.FirstOrDefaultAsync(x => x.Email == email);
        if (user?.OtpHash == null || user.OtpExpiresAt < DateTime.UtcNow || user.OtpAttempts >= MaxOtpAttempts)
            throw new ApiException(400, "OTP is invalid or expired. Please request a new one.");

        if (_hasher.VerifyHashedPassword(user, user.OtpHash, request.Otp) == PasswordVerificationResult.Failed)
        {
            user.OtpAttempts++;
            await _db.SaveChangesAsync();
            throw new ApiException(400, "Invalid OTP");
        }

        var resetToken = TokenService.NewSecret();
        user.OtpHash = null;
        user.OtpExpiresAt = null;
        user.ResetTokenHash = TokenService.Hash(resetToken);
        user.ResetTokenExpiresAt = DateTime.UtcNow.AddMinutes(10);
        await _db.SaveChangesAsync();
        return resetToken;
    }

    public async Task ResetPasswordAsync(ResetPasswordRequest request)
    {
        if (request.NewPassword != request.ConfirmPassword)
            throw new ApiException(400, "New password and confirm password must be the same");

        var email = Normalize(request.Email);
        var hash = TokenService.Hash(request.ResetToken);
        var user = await _db.Users.FirstOrDefaultAsync(x => x.Email == email && x.ResetTokenHash == hash);
        if (user == null || user.ResetTokenExpiresAt < DateTime.UtcNow)
            throw new ApiException(400, "Your reset session has expired. Please request a new OTP.");

        user.PasswordHash = _hasher.HashPassword(user, request.NewPassword);
        user.ResetTokenHash = null;
        user.ResetTokenExpiresAt = null;
        await _db.SaveChangesAsync();
        await _tokens.RevokeAllAsync(user.Id); // Log out every device after a password change.
    }

    private async Task<User> FindAsync(string userId) =>
        await _db.Users.FirstOrDefaultAsync(x => x.Id == userId) ?? throw new ApiException(401, "Please login");

    private static string Normalize(string email) => email.Trim().ToLowerInvariant();

    private static string SetVerificationCode(User user)
    {
        var code = TokenService.NewSecret();
        user.EmailVerificationHash = TokenService.Hash(code);
        return code;
    }

    private Task SendVerificationEmailAsync(User user, string code)
    {
        var url = $"{_app.FrontendUrl.TrimEnd('/')}/verify-email?code={code}";
        return _email.SendAsync(user.Email, "Verify your email", $@"
<p>Dear {WebUtility.HtmlEncode(user.Name)},</p>
<p>Thank you for registering. Please verify your email:</p>
<p><a href=""{url}"" style=""color:black;background:orange;padding:12px 20px;display:inline-block"">Verify Email</a></p>");
    }
}
