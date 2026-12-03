using OrderKit.PerfBeta;            // circular: Alpha uses Beta ...

namespace OrderKit.PerfAlpha
{
    public static class CircularAlpha
    {
        public static int Ping(int n) => n <= 0 ? n : CircularBeta.Pong(n - 1);
    }
}
