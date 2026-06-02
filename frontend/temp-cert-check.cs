using System;
using System.Net.Security;
using System.Net.Sockets;
using System.Security.Cryptography.X509Certificates;

var host = "tunnel.us.ngrok.com";
using var client = new TcpClient(host, 443);
using var ssl = new SslStream(client.GetStream(), false, (sender, cert, chain, errors) => {
    Console.WriteLine($"SslPolicyErrors={errors}");
    if (cert != null) {
        var c = new X509Certificate2(cert);
        Console.WriteLine($"Subject={c.Subject}");
        Console.WriteLine($"Issuer={c.Issuer}");
        Console.WriteLine($"Thumbprint={c.Thumbprint}");
    }
    if (chain != null) {
        foreach (var element in chain.ChainElements) {
            Console.WriteLine($"Chain={element.Certificate.Subject} | Issuer={element.Certificate.Issuer}");
        }
    }
    return true;
});
ssl.AuthenticateAsClient(host);
Console.WriteLine("TLS_OK");
