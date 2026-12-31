using Blinkit.Api.Common;
using Blinkit.Api.Dtos;
using Blinkit.Api.Entities;
using Blinkit.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Blinkit.Api.Controllers;

[ApiController]
[Route("api/file")]
[Authorize(Roles = Roles.Admin)]
public class FileController : ControllerBase
{
    private readonly ImageStorage _images;
    public FileController(ImageStorage images) => _images = images;

    [HttpPost("upload")]
    public async Task<ApiResponse> Upload(IFormFile? image) =>
        ApiResponse.Ok("Upload done", new UploadDto(await _images.SaveAsync(image)));
}
