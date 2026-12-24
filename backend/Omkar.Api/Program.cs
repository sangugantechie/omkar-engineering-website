using Omkar.Api.Services;
using Omkar.Api.Endpoints;
using Omkar.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Email notification service
builder.Services.AddScoped<EmailService>();

// OpenAPI
builder.Services.AddOpenApi();

// PostgreSQL database
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("DefaultConnection")
    ));

// JWT configuration
var jwtSecret = builder.Configuration["Jwt:Secret"]
    ?? throw new InvalidOperationException("JWT Secret is missing.");

var jwtIssuer = builder.Configuration["Jwt:Issuer"]
    ?? throw new InvalidOperationException("JWT Issuer is missing.");

var jwtAudience = builder.Configuration["Jwt:Audience"]
    ?? throw new InvalidOperationException("JWT Audience is missing.");

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtSecret)
            ),

            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,

            ValidateAudience = true,
            ValidAudience = jwtAudience,

            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromMinutes(1)
        };
    });

builder.Services.AddAuthorization();

// CORS configuration for Careers website
builder.Services.AddCors(options =>
{
    options.AddPolicy("CareersWebsite", policy =>
    {
        policy.WithOrigins("http://127.0.0.1:5501")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseCors("CareersWebsite");

app.UseAuthentication();
app.UseAuthorization();

// Job vacancy endpoints

app.MapJobEndpoints();
app.MapAdminEndpoints();

// Job application endpoints
app.MapJobApplicationEndpoints();

// Customer enquiry endpoints
app.MapEnquiryEndpoints();


// Database connection check
app.MapGet("/api/database-check", async (AppDbContext db) =>
{
    var canConnect = await db.Database.CanConnectAsync();

    return Results.Ok(new
    {
        database = "omkar_db",
        connected = canConnect
    });
});

// Health check
app.MapGet("/api/health", () =>
{
    return Results.Ok(new
    {
        status = "Healthy",
        application = "OMKAR Engineering API",
        message = "Backend is running successfully."
    });
});

// Existing weather forecast endpoint
var summaries = new[]
{
    "Freezing", "Bracing", "Chilly", "Cool", "Mild",
    "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
};

app.MapGet("/weatherforecast", () =>
{
    var forecast = Enumerable.Range(1, 5).Select(index =>
        new WeatherForecast
        (
            DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
            Random.Shared.Next(-20, 55),
            summaries[Random.Shared.Next(summaries.Length)]
        ))
        .ToArray();

    return forecast;
})
.WithName("GetWeatherForecast");



// TEMPORARY: Test Gmail email delivery
app.MapGet("/api/test-email", async (EmailService emailService) =>
{
    try
    {
        await emailService.SendNotificationAsync(
            "OMKAR API - Email Test",
            "Congratulations! Your OMKAR Engineering API email notification service is working successfully."
        );

        return Results.Ok(new
        {
            status = "Success",
            message = "Test email sent successfully!"
        });
    }
    catch (Exception ex)
    {
        return Results.Problem(
            title: "Email delivery failed",
            detail: ex.Message
        );
    }
});

app.Run();

record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    public int TemperatureF =>
        32 + (int)(TemperatureC / 0.5556);
}
