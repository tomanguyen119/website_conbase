using System.Security.Cryptography;
using System.Text;

namespace ConbaseWeb.Api.Security;

/// <summary>One-way, salted hash of the client IP (raw IPs are never stored).</summary>
public sealed class IpHasher(IConfiguration config)
{
    private readonly byte[] _salt = Encoding.UTF8.GetBytes(config["Security:IpHashSalt"] ?? "");

    public string? Hash(string? ip)
    {
        if (string.IsNullOrEmpty(ip) || _salt.Length == 0) return null;
        return Convert.ToHexString(HMACSHA256.HashData(_salt, Encoding.UTF8.GetBytes(ip))).ToLowerInvariant();
    }
}
