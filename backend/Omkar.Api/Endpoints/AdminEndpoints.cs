using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using Omkar.Api.DTOs;

namespace Omkar.Api.Endpoints;

public static class AdminEndpoints
{
    public static void MapAdminEndpoints(this WebApplication app)
    {
        app.MapPost("/api/admin/login", (
            [FromBody] LoginRequest request,
            IConfiguration configuration) =>
        {
            var adminUsername = configuration["Admin:Username"];
            var adminPassword = configuration["Admin:Password"];

            if (string.IsNullOrWhiteSpace(adminUsername) ||
                string.IsNullOrWhiteSpace(adminPassword))
            {
                return Results.Problem(
                    "Admin credentials are not configured.");
            }

            var passwordBytes = Encoding.UTF8.GetBytes(request.Password);
            var expectedBytes = Encoding.UTF8.GetBytes(adminPassword);

            var passwordMatches =
                passwordBytes.Length == expectedBytes.Length &&
                CryptographicOperations.FixedTimeEquals(
                    passwordBytes, expectedBytes);

            if (request.Username != adminUsername || !passwordMatches)
            {
                return Results.Unauthorized();
            }

            var jwtSecret = configuration["Jwt:Secret"]!;
            var jwtIssuer = configuration["Jwt:Issuer"]!;
            var jwtAudience = configuration["Jwt:Audience"]!;

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtSecret));

            var credentials = new SigningCredentials(
                key, SecurityAlgorithms.HmacSha256);

            var expires = DateTime.UtcNow.AddMinutes(30);

            var claims = new[]
            {
                new Claim(ClaimTypes.Name, adminUsername),
                new Claim(ClaimTypes.Role, "Admin")
            };

            var token = new JwtSecurityToken(
                issuer: jwtIssuer,
                audience: jwtAudience,
                claims: claims,
                expires: expires,
                signingCredentials: credentials
            );

            var accessToken = new JwtSecurityTokenHandler()
                .WriteToken(token);

            return Results.Ok(new LoginResponse
            {
                AccessToken = accessToken,
                TokenType = "Bearer",
                ExpiresAtUtc = expires
            });
        });

        var admin = app.MapGroup("/api/admin")
         .RequireAuthorization(policy => policy.RequireRole("Admin"));

          admin.MapGet("/secure-test", () =>
          {
          return Results.Ok("Admin authorization successful!");
          });

    }
}
