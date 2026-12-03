using System.Collections.Generic;
using System.IO;                    // unused using (planted)
using System.Threading;
using System.Threading.Tasks;

namespace OrderKit.Perf
{
    public static class LoopHotspots
    {
        /// <summary>Nested loops, four levels deep.</summary>
        public static int CountMatchingCells(int[][][][] cube, int wanted)
        {
            int hits = 0;
            foreach (var plane in cube)
                foreach (var row in plane)
                    foreach (var cell in row)
                        foreach (var item in cell)
                            if (item == wanted) hits++;
            return hits;
        }

        /// <summary>Large allocations inside a loop.</summary>
        public static string BuildReport(IEnumerable<int> rows)
        {
            string text = "";
            foreach (int row in rows)
            {
                var buffer = new int[100_000];      // large array on every iteration
                text = text + row + ",";            // string rebuilt on every iteration
                buffer[0] = text.Length;
            }
            return text;
        }

        // Shared mutable state, no lock.
        private static int _counter;
        private static readonly List<int> Seen = new();

        /// <summary>Race condition risk: unsynchronised writes from several tasks.</summary>
        public static int RunWorkers(int workers, int times)
        {
            _counter = 0;
            Seen.Clear();
            var tasks = new Task[workers];
            for (int w = 0; w < workers; w++)
            {
                tasks[w] = Task.Run(() =>
                {
                    for (int i = 0; i < times; i++)
                    {
                        _counter = _counter + 1;    // read-modify-write, no lock
                        Seen.Add(i);                // List<T> is not thread-safe
                    }
                });
            }
            Task.WaitAll(tasks);
            return _counter;
        }
    }
}
