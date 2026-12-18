using System.Net;
using System.Net.Sockets;

namespace ConbaseWeb.Api.Security;

/// <summary>Rate-limit partition key for a client address. IPv6 clients are grouped by /64, the smallest block an ISP normally hands out,
/// so one host cannot dodge the limits by rotating through its own addresses.</summary>
public static class ClientKey
{
    public static string For(IPAddress? ip)
    {
        if (ip is null) return "unknown";
        if (ip.IsIPv4MappedToIPv6) ip = ip.MapToIPv4();
        if (ip.AddressFamily != AddressFamily.InterNetworkV6) return ip.ToString();
        var b = ip.GetAddressBytes();
        Array.Clear(b, 8, 8);
        return new IPAddress(b) + "/64";
    }
}
