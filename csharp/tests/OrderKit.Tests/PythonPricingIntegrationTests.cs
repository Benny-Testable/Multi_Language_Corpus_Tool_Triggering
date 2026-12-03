using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Net.Sockets;
using System.Threading.Tasks;
using NUnit.Framework;

namespace OrderKit.Tests
{
    /// <summary>
    /// Cross-language integration: spawns the real Python pricing-service
    /// (python/serve_pricing.py) and calls it through PythonPricingClient.
    /// Set REQUIRE_PYTHON=1 (CI and `make test` do) to fail instead of skip when Python is absent.
    /// </summary>
    [TestFixture]
    public class PythonPricingIntegrationTests
    {
        private Process _python;
        private HttpClient _http;
        private PythonPricingClient _client;

        [OneTimeSetUp]
        public async Task StartPython()
        {
            string script = FindServeScript();
            int port = FreePort();
            string exe = Environment.GetEnvironmentVariable("PYTHON") ?? (OperatingSystem.IsWindows() ? "python" : "python3");
            try
            {
                _python = Process.Start(new ProcessStartInfo(exe, $"\"{script}\" {port}")
                {
                    RedirectStandardOutput = true,
                    RedirectStandardError = true,
                    UseShellExecute = false
                });
            }
            catch (Exception e) when (e is System.ComponentModel.Win32Exception || e is InvalidOperationException)
            {
                Unavailable($"cannot start '{exe}': {e.Message}");
                return;
            }

            _http = new HttpClient { BaseAddress = new Uri($"http://127.0.0.1:{port}") };
            _client = new PythonPricingClient(_http);
            for (int i = 0; i < 50; i++)
            {
                try
                {
                    var r = await _http.GetAsync("/health");
                    if (r.IsSuccessStatusCode) return;
                }
                catch (HttpRequestException) { }
                await Task.Delay(200);
            }
            Unavailable("pricing-service did not come up");
        }

        [OneTimeTearDown]
        public void StopPython()
        {
            try { if (_python != null && !_python.HasExited) _python.Kill(true); } catch (InvalidOperationException) { }
            _http?.Dispose();
        }

        private static void Unavailable(string why)
        {
            if (Environment.GetEnvironmentVariable("REQUIRE_PYTHON") == "1") Assert.Fail(why);
            Assert.Ignore(why);
        }

        private static int FreePort()
        {
            var l = new TcpListener(IPAddress.Loopback, 0);
            l.Start();
            int port = ((IPEndPoint)l.LocalEndpoint).Port;
            l.Stop();
            return port;
        }

        private static string FindServeScript()
        {
            string dir = TestContext.CurrentContext.TestDirectory;
            while (dir != null)
            {
                string candidate = Path.Combine(dir, "python", "serve_pricing.py");
                if (File.Exists(candidate)) return candidate;
                dir = Path.GetDirectoryName(dir);
            }
            throw new FileNotFoundException("python/serve_pricing.py not found above the test directory");
        }

        private static Order GoldOrder()
        {
            var order = new Order("INT-1", "gold");
            order.AddLine(new OrderLine("S-1", 40, 1000, "general"));
            return order;
        }

        [Test]
        public async Task GoldOrder_IsPricedByPython()
        {
            PythonQuote q = await _client.QuoteAsync(GoldOrder(), "retail", "US");
            Assert.That(q.Service, Is.EqualTo("pricing-service"));
            Assert.That(q.DiscountRate, Is.EqualTo(0.12).Within(1e-9));
            Assert.That(q.Total, Is.EqualTo(381.04).Within(1e-9));
            Assert.That(q.TotalCents(), Is.EqualTo(38104L));
        }

        [Test]
        public async Task PlatinumTier_MapsToPythonGold()
        {
            var order = GoldOrder();
            order.CustomerTier = "platinum";
            PythonQuote q = await _client.QuoteAsync(order, "retail", "US");
            Assert.That(q.DiscountRate, Is.EqualTo(0.12).Within(1e-9));
        }

        [Test]
        public async Task PromoCode_StacksInPython()
        {
            PythonQuote q = await _client.QuoteAsync(GoldOrder(), "retail", "US", "SPRING10");
            Assert.That(q.DiscountRate, Is.EqualTo(0.20).Within(1e-9)); // capped at MAX_COMBINED
        }

        [Test]
        public void UnknownChannel_SurfacesAsPythonPricingException()
        {
            var ex = Assert.ThrowsAsync<PythonPricingException>(
                () => _client.QuoteAsync(GoldOrder(), "nope", "US"));
            StringAssert.Contains("422", ex.Message);
        }
    }
}
