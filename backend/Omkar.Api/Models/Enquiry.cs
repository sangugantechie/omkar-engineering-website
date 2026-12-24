
using System.ComponentModel.DataAnnotations;

namespace Omkar.Api.Models;

public class Enquiry
{
    public int Id { get; set; }

    [Required]
    [MaxLength(120)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(30)]
    public string Phone { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MaxLength(120)]
    public string ServiceRequired { get; set; } = string.Empty;

    [MaxLength(2000)]
    public string? ProjectDetails { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [MaxLength(30)]
    public string Status { get; set; } = "New";
}
