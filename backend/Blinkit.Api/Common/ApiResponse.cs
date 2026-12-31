namespace Blinkit.Api.Common;

/// <summary>The same response shape as the old Express API: message, error, success, data.</summary>
public class ApiResponse
{
    public string Message { get; init; } = "";
    public bool Error { get; init; }
    public bool Success => !Error;

    public static ApiResponse Ok(string message) => new() { Message = message };
    public static ApiResponse Fail(string message) => new() { Message = message, Error = true };
    public static ApiResponse<T> Ok<T>(string message, T data) => new() { Message = message, Data = data };
}

public class ApiResponse<T> : ApiResponse
{
    public T? Data { get; init; }
}

public class PagedResponse<T> : ApiResponse<List<T>>
{
    public int TotalCount { get; init; }
    public int TotalPage { get; init; }
    public int Page { get; init; }
    public int Limit { get; init; }
}

/// <summary>Throw this for an expected problem. The message is shown to the user.</summary>
public class ApiException : Exception
{
    public int StatusCode { get; }
    public ApiException(int statusCode, string message) : base(message) => StatusCode = statusCode;
}
