using System.Security.Claims;

namespace Blinkit.Api.Common;

public static class ClaimsPrincipalExtensions
{
    public static string GetUserId(this ClaimsPrincipal user) =>
        user.FindFirstValue("sub") ?? throw new ApiException(401, "Please login");
}
