using Blinkit.Api.Common;
using Blinkit.Api.Configuration;
using Microsoft.Extensions.Options;

namespace Blinkit.Api.Services;

/// <summary>Saves uploaded images in a local folder. The database keeps only the "/uploads/name" path.</summary>
public class ImageStorage
{
    public const string UrlPrefix = "/uploads";

    private readonly long _maxBytes;
    public string RootPath { get; }

    public ImageStorage(IOptions<StorageOptions> options, IWebHostEnvironment environment)
    {
        _maxBytes = options.Value.MaxFileSizeMb * 1024L * 1024L;
        RootPath = Path.GetFullPath(Path.Combine(environment.ContentRootPath, options.Value.UploadPath));
        Directory.CreateDirectory(RootPath);
    }

    public async Task<string> SaveAsync(IFormFile? file)
    {
        if (file == null || file.Length == 0)
            throw new ApiException(400, "Please choose an image");
        if (file.Length > _maxBytes)
            throw new ApiException(400, $"Image must be smaller than {_maxBytes / 1024 / 1024} MB");

        await using var input = file.OpenReadStream();
        var header = new byte[12];
        var read = 0;
        while (read < header.Length)
        {
            var count = await input.ReadAsync(header.AsMemory(read));
            if (count == 0) break;
            read += count;
        }

        // The type comes from the file content. The name and content type sent by the browser can be faked.
        var extension = DetectExtension(header)
            ?? throw new ApiException(400, "Only JPG, PNG, WEBP and GIF images are allowed");
        input.Position = 0;

        var fileName = $"{Guid.NewGuid():N}{extension}";
        await using var output = new FileStream(Path.Combine(RootPath, fileName), FileMode.CreateNew);
        await input.CopyToAsync(output);
        return $"{UrlPrefix}/{fileName}";
    }

    /// <summary>Deletes a file saved by this class. Other addresses, such as old Cloudinary URLs, are ignored.</summary>
    public void Delete(string url)
    {
        if (!url.StartsWith(UrlPrefix + "/")) return;
        var path = Path.Combine(RootPath, Path.GetFileName(url));
        if (File.Exists(path)) File.Delete(path);
    }

    private static string? DetectExtension(byte[] h)
    {
        if (h[0] == 0xFF && h[1] == 0xD8 && h[2] == 0xFF) return ".jpg";
        if (h[0] == 0x89 && h[1] == 'P' && h[2] == 'N' && h[3] == 'G') return ".png";
        if (h[0] == 'G' && h[1] == 'I' && h[2] == 'F' && h[3] == '8') return ".gif";
        if (h[0] == 'R' && h[1] == 'I' && h[2] == 'F' && h[3] == 'F' &&
            h[8] == 'W' && h[9] == 'E' && h[10] == 'B' && h[11] == 'P') return ".webp";
        return null;
    }
}
