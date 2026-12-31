using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Blinkit.Api.Configuration;
using Blinkit.Api.Data;
using Blinkit.Api.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace Blinkit.Api.Services;

public class TokenService
{
    // Two tabs can refresh at the same moment with the same cookie. That is not theft.
    private static readonly TimeSpan ReuseGrace = TimeSpan.FromSeconds(30);

    private readonly AppDbContext _db;
    private readonly JwtOptions _options;

    public TokenService(AppDbContext db, IOptions<JwtOptions> options)
    {
        _db = db;
        _options = options.Value;
    }

    public string CreateAccessToken(User user)
    {
        var claims = new[]
        {
            new Claim("sub", user.Id),
            new Claim("role", user.Role),
            new Claim("jti", Guid.NewGuid().ToString("N"))
        };
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_options.SigningKey));
        var token = new JwtSecurityToken(
            _options.Issuer,
            _options.Audience,
            claims,
            notBefore: DateTime.UtcNow,
            expires: DateTime.UtcNow.AddMinutes(_options.AccessTokenMinutes),
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));
        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    /// <summary>Saves a new refresh token and returns its plain value for the cookie.</summary>
    public async Task<string> CreateRefreshTokenAsync(string userId)
    {
        var now = DateTime.UtcNow;
        var expired = await _db.RefreshTokens.Where(x => x.UserId == userId && x.ExpiresAt < now).ToListAsync();
        _db.RefreshTokens.RemoveRange(expired);

        var token = NewSecret();
        _db.RefreshTokens.Add(new RefreshToken
        {
            UserId = userId,
            TokenHash = Hash(token),
            ExpiresAt = now.AddDays(_options.RefreshTokenDays)
        });
        await _db.SaveChangesAsync();
        return token;
    }

    /// <summary>
    /// Swaps a refresh token for a new one. Returns null if it is not valid.
    /// An already used token means it may be stolen, so every session of that user is ended.
    /// </summary>
    public async Task<(User User, string RefreshToken)?> RotateAsync(string token)
    {
        var hash = Hash(token);
        var stored = await _db.RefreshTokens.Include(x => x.User).FirstOrDefaultAsync(x => x.TokenHash == hash);
        if (stored == null || stored.ExpiresAt < DateTime.UtcNow || stored.User.Status != UserStatus.Active)
            return null;

        if (stored.RotatedAt == null)
        {
            stored.RotatedAt = DateTime.UtcNow;
        }
        else if (DateTime.UtcNow - stored.RotatedAt > ReuseGrace)
        {
            await RevokeAllAsync(stored.UserId);
            return null;
        }

        return (stored.User, await CreateRefreshTokenAsync(stored.UserId));
    }

    public async Task RevokeAsync(string token)
    {
        var hash = Hash(token);
        var stored = await _db.RefreshTokens.FirstOrDefaultAsync(x => x.TokenHash == hash);
        if (stored == null) return;
        _db.RefreshTokens.Remove(stored);
        await _db.SaveChangesAsync();
    }

    public async Task RevokeAllAsync(string userId)
    {
        _db.RefreshTokens.RemoveRange(await _db.RefreshTokens.Where(x => x.UserId == userId).ToListAsync());
        await _db.SaveChangesAsync();
    }

    public static string NewSecret() => Convert.ToHexString(RandomNumberGenerator.GetBytes(32)).ToLowerInvariant();

    public static string Hash(string value) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(value))).ToLowerInvariant();
}
