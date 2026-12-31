using Blinkit.Api.Configuration;
using Blinkit.Api.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Blinkit.Api.Data;

public static class DbInitializer
{
    public static async Task InitializeAsync(IServiceProvider services, bool migrate)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        if (migrate)
            await db.Database.MigrateAsync();

        await CreateFirstAdminAsync(scope.ServiceProvider, db);
    }

    /// <summary>Creates the admin from configuration, only when the database has no admin yet.</summary>
    private static async Task CreateFirstAdminAsync(IServiceProvider services, AppDbContext db)
    {
        var admin = services.GetRequiredService<IOptions<AdminOptions>>().Value;
        if (admin.Email == "" || admin.Password == "") return;
        if (await db.Users.AnyAsync(x => x.Role == Roles.Admin)) return;

        var email = admin.Email.Trim().ToLowerInvariant();
        if (await db.Users.AnyAsync(x => x.Email == email)) return;

        var user = new User { Name = admin.Name, Email = email, Role = Roles.Admin, EmailVerified = true };
        user.PasswordHash = services.GetRequiredService<IPasswordHasher<User>>().HashPassword(user, admin.Password);
        db.Users.Add(user);
        await db.SaveChangesAsync();
    }
}
