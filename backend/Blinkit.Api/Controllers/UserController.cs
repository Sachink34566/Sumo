using Blinkit.Api.Common;
using Blinkit.Api.Configuration;
using Blinkit.Api.Dtos;
using Blinkit.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace Blinkit.Api.Controllers;

[ApiController]
[Route("api/user")]
public class UserController : ControllerBase
{
    private const string RefreshCookie = "refreshToken";

    private readonly UserService _users;
    private readonly TokenService _tokens;
    private readonly JwtOptions _jwt;

    public UserController(UserService users, TokenService tokens, IOptions<JwtOptions> jwt)
    {
        _users = users;
        _tokens = tokens;
        _jwt = jwt.Value;
    }

    [HttpPost("register"), RateLimit(10, 60)]
    public async Task<ApiResponse> Register(RegisterRequest request) =>
        ApiResponse.Ok("Registered successfully. Please check your email.", await _users.RegisterAsync(request));

    [HttpPost("verify-email"), RateLimit(10, 60)]
    public async Task<ApiResponse> VerifyEmail(VerifyEmailRequest request)
    {
        await _users.VerifyEmailAsync(request.Code);
        return ApiResponse.Ok("Email verified");
    }

    [HttpPost("login"), RateLimit(10, 60)]
    public async Task<ApiResponse> Login(LoginRequest request)
    {
        var user = await _users.CheckLoginAsync(request);
        SetRefreshCookie(await _tokens.CreateRefreshTokenAsync(user.Id));
        return ApiResponse.Ok("Login successfully", new AccessTokenDto(_tokens.CreateAccessToken(user)));
    }

    /// <summary>Uses the HttpOnly cookie to give the Angular app a new access token.</summary>
    [HttpPost("refresh-token")]
    public async Task<ActionResult<ApiResponse>> Refresh()
    {
        var token = Request.Cookies[RefreshCookie];
        var result = string.IsNullOrEmpty(token) ? null : await _tokens.RotateAsync(token);
        if (result == null)
        {
            Response.Cookies.Delete(RefreshCookie, CookieOptions());
            return Unauthorized(ApiResponse.Fail("Please login"));
        }

        SetRefreshCookie(result.Value.RefreshToken);
        return ApiResponse.Ok("New access token", new AccessTokenDto(_tokens.CreateAccessToken(result.Value.User)));
    }

    /// <summary>Works even when the access token has expired.</summary>
    [HttpPost("logout")]
    public async Task<ApiResponse> Logout()
    {
        var token = Request.Cookies[RefreshCookie];
        if (!string.IsNullOrEmpty(token)) await _tokens.RevokeAsync(token);
        Response.Cookies.Delete(RefreshCookie, CookieOptions());
        return ApiResponse.Ok("Logout successfully");
    }

    [Authorize, HttpGet("user-details")]
    public async Task<ApiResponse> Details() =>
        ApiResponse.Ok("User details", await _users.GetAsync(User.GetUserId()));

    [Authorize, HttpPut("update-user")]
    public async Task<ApiResponse> Update(UpdateUserRequest request) =>
        ApiResponse.Ok("Updated successfully", await _users.UpdateAsync(User.GetUserId(), request));

    [Authorize, HttpPut("upload-avatar")]
    public async Task<ApiResponse> UploadAvatar(IFormFile? avatar) =>
        ApiResponse.Ok("Profile picture updated", await _users.UpdateAvatarAsync(User.GetUserId(), avatar));

    [HttpPut("forgot-password"), RateLimit(5, 60)]
    public async Task<ApiResponse> ForgotPassword(ForgotPasswordRequest request)
    {
        await _users.SendPasswordOtpAsync(request.Email);
        return ApiResponse.Ok("If this email is registered, an OTP has been sent");
    }

    [HttpPut("verify-forgot-password-otp"), RateLimit(10, 60)]
    public async Task<ApiResponse> VerifyOtp(VerifyOtpRequest request) =>
        ApiResponse.Ok("OTP verified", new ResetTokenDto(await _users.VerifyOtpAsync(request)));

    [HttpPut("reset-password"), RateLimit(10, 60)]
    public async Task<ApiResponse> ResetPassword(ResetPasswordRequest request)
    {
        await _users.ResetPasswordAsync(request);
        return ApiResponse.Ok("Password updated successfully");
    }

    private void SetRefreshCookie(string token)
    {
        var options = CookieOptions();
        options.Expires = DateTimeOffset.UtcNow.AddDays(_jwt.RefreshTokenDays);
        Response.Cookies.Append(RefreshCookie, token, options);
    }

    private CookieOptions CookieOptions() => new()
    {
        HttpOnly = true,
        Secure = _jwt.CookieSecure,
        SameSite = _jwt.CookieSameSite,
        Path = "/api/user"
    };
}
