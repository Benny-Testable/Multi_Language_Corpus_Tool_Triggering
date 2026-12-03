using System;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading;
using System.Threading.Tasks;

namespace OrderKit
{
    /// <summary>Response of the Python pricing-service (contracts/pricing-quote.schema.json).</summary>
    public sealed class PythonQuote
    {
        [JsonPropertyName("service")] public string Service { get; set; }
        [JsonPropertyName("discount_rate")] public double DiscountRate { get; set; }
        [JsonPropertyName("explanation")] public string Explanation { get; set; }
        [JsonPropertyName("net")] public double Net { get; set; }
        [JsonPropertyName("tax")] public double Tax { get; set; }
        [JsonPropertyName("total")] public double Total { get; set; }

        public long TotalCents() => (long)Math.Round(Total * 100.0, MidpointRounding.AwayFromZero);
    }

    public sealed class PythonPricingException : Exception
    {
        public PythonPricingException(string message) : base(message) { }
    }

    /// <summary>
    /// C# -> Python call: asks the Python pricing-service (python/serve_pricing.py) for the
    /// tier/volume/promo discount and the channel/region tax of an order, over HTTP.
    /// </summary>
    public sealed class PythonPricingClient
    {
        private readonly HttpClient _http;

        public PythonPricingClient(HttpClient http)
        {
            _http = http ?? throw new ArgumentNullException(nameof(http));
        }

        public async Task<PythonQuote> QuoteAsync(
            Order order, string channel, string region, string promo = null,
            CancellationToken cancel = default)
        {
            if (order == null) throw new ArgumentNullException(nameof(order));

            int units = 0;
            foreach (OrderLine line in order.Lines) units += line.Quantity;

            var request = new
            {
                tier = MapTier(order.CustomerTier),
                units,
                channel,
                region,
                amount = order.SubtotalCents() / 100.0,
                promo
            };
            using var content = new StringContent(
                JsonSerializer.Serialize(request), Encoding.UTF8, "application/json");
            using HttpResponseMessage response = await _http.PostAsync("/quote", content, cancel)
                .ConfigureAwait(false);
            string body = await response.Content.ReadAsStringAsync(cancel).ConfigureAwait(false);
            if (!response.IsSuccessStatusCode)
                throw new PythonPricingException($"pricing-service {(int)response.StatusCode}: {body}");
            return JsonSerializer.Deserialize<PythonQuote>(body);
        }

        /// <summary>OrderKit has a platinum tier; the Python rule table tops out at gold.</summary>
        public static string MapTier(string orderKitTier) => orderKitTier switch
        {
            "platinum" => "gold",
            "gold" => "gold",
            "silver" => "silver",
            _ => "standard"
        };
    }
}
