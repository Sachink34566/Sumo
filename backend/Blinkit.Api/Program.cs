using System.IdentityModel.Tokens.Jwt;
using System.Text;
using Blinkit.Api.Common;
using Blinkit.Api.Configuration;
using Blinkit.Api.Data;
using Blinkit.Api.Entities;
using Blinkit.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;

// ---------- Settings ----------
builder.Services.Configure<AppOptions>(config.GetSection("App"));
builder.Services.Configure<JwtOptions>(config.GetSection("Jwt"));
builder.Services.Configure<StorageOptions>(config.GetSection("Storage"));
builder.Services.Configure<EmailOptions>(config.GetSection("Email"));
builder.Services.Configure<StripeOptions>(config.GetSection("Stripe"));
builder.Services.Configure<AdminOptions>(config.GetSection("Admin"));

var jwt = config.GetSection("Jwt").Get<JwtOptions>();
if (Encoding.UTF8.GetByteCount(jwt.SigningKey) < 32)
    throw new InvalidOperationException("Set Jwt:SigningKey to a random value of at least 32 characters.");

var connectionString = config.GetConnectionString("Default");
if (string.IsNullOrEmpty(connectionString))
    throw new InvalidOperationException("Set ConnectionStrings:Default to your PostgreSQL connection string.");

// ---------- Services ----------
builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));
builder.Services.AddMemoryCache();
builder.Services.AddSingleton<IPasswordHasher<User>, PasswordHasher<User>>();
builder.Services.AddSingleton<ImageStorage>();
builder.Services.AddScoped<TokenService>();
builder.Services.AddScoped<UserService>();
builder.Services.AddScoped<OrderService>();
builder.Services.AddHttpClient<EmailSender>(x => x.Timeout = TimeSpan.FromSeconds(15));
builder.Services.AddHttpClient<StripeClient>(x => x.Timeout = TimeSpan.FromSeconds(30));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo { Title = "Blinkit API", Version = "v1" });

    var xmlFile = Path.Combine(AppContext.BaseDirectory, $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml");
    if (File.Exists(xmlFile))
        options.IncludeXmlComments(xmlFile);

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Description = "JWT access token. Example: \"Bearer eyJhbGciOi...\"",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

builder.Services.AddControllers().ConfigureApiBehaviorOptions(options =>
{
    // Validation errors use the same response shape as everything else.
    options.InvalidModelStateResponseFactory = context =>
    {
        var message = context.ModelState.Values.SelectMany(x => x.Errors)
            .Select(x => x.ErrorMessage).FirstOrDefault(x => x != "") ?? "Invalid request";
        return new BadRequestObjectResult(ApiResponse.Fail(message));
    };
});

// ---------- JWT ----------
JwtSecurityTokenHandler.DefaultInboundClaimTypeMap.Clear(); // keep "sub" and "role" as they are
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidIssuer = jwt.Issuer,
        ValidAudience = jwt.Audience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.SigningKey)),
        ValidateIssuerSigningKey = true,
        ValidAlgorithms = new[] { SecurityAlgorithms.HmacSha256 },
        ClockSkew = TimeSpan.FromSeconds(30),
        NameClaimType = "sub",
        RoleClaimType = "role"
    };
    options.Events = new JwtBearerEvents
    {
        OnChallenge = async context =>
        {
            context.HandleResponse();
            context.Response.StatusCode = 401;
            await context.Response.WriteAsJsonAsync(ApiResponse.Fail("Please login"));
        },
        OnForbidden = async context =>
        {
            context.Response.StatusCode = 403;
            await context.Response.WriteAsJsonAsync(ApiResponse.Fail("You do not have permission"));
        }
    };
});
builder.Services.AddAuthorization();

var origins = config.GetSection("App:CorsOrigins").Get<string[]>() ?? Array.Empty<string>();
builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

// Reads the real client IP and scheme when the API runs behind nginx or IIS on the same machine.
builder.Services.Configure<ForwardedHeadersOptions>(options =>
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto);

var app = builder.Build();

// ---------- Pipeline ----------
app.UseForwardedHeaders();
app.UseMiddleware<ExceptionMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options => options.SwaggerEndpoint("/swagger/v1/swagger.json", "Blinkit API v1"));
}

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(app.Services.GetRequiredService<ImageStorage>().RootPath),
    RequestPath = ImageStorage.UrlPrefix,
    OnPrepareResponse = context =>
    {
        // File names are random and never reused, so browsers can cache them.
        context.Context.Response.Headers["Cache-Control"] = "public,max-age=31536000,immutable";
        context.Context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    }
});

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/", () => ApiResponse.Ok("Blinkit API is running"));
app.MapControllers();

await DbInitializer.InitializeAsync(app.Services, config.GetValue<bool>("Database:AutoMigrate"));
app.Run();
