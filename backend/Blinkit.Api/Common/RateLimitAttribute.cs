using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.Extensions.Caching.Memory;

namespace Blinkit.Api.Common;

/// <summary>
/// Limits how often one IP address can call an action. .NET 6 has no built-in rate limiter.
/// Counts are kept in memory, so each server instance counts separately.
/// </summary>
[AttributeUsage(AttributeTargets.Method)]
public class RateLimitAttribute : ActionFilterAttribute
{
    private readonly int _maxRequests;
    private readonly TimeSpan _window;

    public RateLimitAttribute(int maxRequests, int windowSeconds)
    {
        _maxRequests = maxRequests;
        _window = TimeSpan.FromSeconds(windowSeconds);
    }

    private class Counter { public int Value; }

    public override void OnActionExecuting(ActionExecutingContext context)
    {
        var cache = context.HttpContext.RequestServices.GetRequiredService<IMemoryCache>();
        var key = $"rate:{context.ActionDescriptor.Id}:{context.HttpContext.Connection.RemoteIpAddress}";

        Counter counter;
        lock (cache)
        {
            counter = cache.GetOrCreate(key, entry =>
            {
                entry.AbsoluteExpirationRelativeToNow = _window;
                return new Counter();
            });
        }

        if (Interlocked.Increment(ref counter.Value) > _maxRequests)
        {
            context.Result = new ObjectResult(ApiResponse.Fail("Too many attempts. Please wait a minute and try again."))
            {
                StatusCode = StatusCodes.Status429TooManyRequests
            };
        }
    }
}
