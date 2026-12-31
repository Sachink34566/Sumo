using System.Security.Cryptography;

namespace Blinkit.Api.Data;

/// <summary>
/// Creates 24-character hex ids: 4 bytes of time followed by 8 random bytes.
/// This is the same shape as a MongoDB ObjectId, so the old ids stay valid if data is imported,
/// and the id contains no "-", which the product and category URLs rely on.
/// </summary>
public static class IdGenerator
{
    public static string NewId()
    {
        Span<byte> bytes = stackalloc byte[12];
        RandomNumberGenerator.Fill(bytes[4..]);
        var seconds = (uint)DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        System.Buffers.Binary.BinaryPrimitives.WriteUInt32BigEndian(bytes, seconds);
        return Convert.ToHexString(bytes).ToLowerInvariant();
    }
}
