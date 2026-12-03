using OrderKit.PerfAlpha;           // ... and Beta uses Alpha.

namespace OrderKit.PerfBeta
{
    public static class CircularBeta
    {
        public static int Pong(int n) => n <= 0 ? n : CircularAlpha.Ping(n - 1);
    }
}
