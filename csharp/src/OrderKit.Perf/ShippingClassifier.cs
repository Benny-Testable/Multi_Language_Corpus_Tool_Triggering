using System.Linq;                  // unused using (planted)

namespace OrderKit.Perf
{
    public static class ShippingClassifier
    {
        /// <summary>One method with many branches (cyclomatic hotspot).</summary>
        public static string Classify(int weight, string zone, bool express, bool fragile, string tier)
        {
            if (weight <= 0) return "invalid";
            switch (zone)
            {
                case "local":
                    if (express) return weight < 5 ? "L-X" : "L-XH";
                    return weight < 5 ? "L" : "LH";
                case "national":
                    if (express && fragile) return "N-XF";
                    else if (express) return "N-X";
                    else if (fragile) return "N-F";
                    return "N";
                case "eu":
                    if (tier == "gold") return "E-G";
                    else if (tier == "silver") return "E-S";
                    else if (weight > 20) return "E-H";
                    return "E";
                case "apac":
                    if (tier == "gold" || express) return "A-P";
                    else if (weight > 30 && fragile) return "A-HF";
                    else if (weight > 60) return "A-H";
                    return "A";
                default:
                    return "unknown";
            }
        }
    }
}
