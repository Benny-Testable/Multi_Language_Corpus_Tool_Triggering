using System;                       // unused using (planted)
using System.Collections.Generic;
using System.Linq;
using System.Text;                  // unused using (planted)

namespace OrderKit.Perf
{
    /// <summary>Stands in for a database; every call is one "query".</summary>
    public sealed class FakeOrderRepository
    {
        private readonly Dictionary<int, string[]> _lines = new()
        {
            [1] = new[] { "a", "b" }, [2] = new[] { "c" }, [3] = Array.Empty<string>()
        };

        public int Queries { get; private set; }

        public IList<int> OrderIds() { Queries++; return _lines.Keys.OrderBy(k => k).ToList(); }

        public IList<string> LinesFor(int id) { Queries++; return _lines.TryGetValue(id, out var l) ? l : new string[0]; }
    }

    public static class NPlusOneReport
    {
        public static IDictionary<int, int> LinesPerOrder(FakeOrderRepository repo)
        {
            var counts = new Dictionary<int, int>();
            foreach (int id in repo.OrderIds())
            {
                counts[id] = repo.LinesFor(id).Count;   // N+1: query inside the loop
            }
            return counts;
        }
    }
}
