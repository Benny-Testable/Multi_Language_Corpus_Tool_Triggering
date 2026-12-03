using NUnit.Framework;
using OrderKit.Perf;

namespace OrderKit.Tests
{
    /// <summary>Covers only part of OrderKit.Perf on purpose (partial performance coverage).</summary>
    [TestFixture]
    public class PerfPartialTests
    {
        [Test]
        public void NPlusOne_IssuesOneQueryPerOrderPlusOne()
        {
            var repo = new FakeOrderRepository();
            var counts = NPlusOneReport.LinesPerOrder(repo);
            Assert.That(counts[1], Is.EqualTo(2));
            Assert.That(repo.Queries, Is.EqualTo(4));
        }

        [Test]
        public void Classifier_Branches()
        {
            Assert.That(ShippingClassifier.Classify(0, "local", false, false, "x"), Is.EqualTo("invalid"));
            Assert.That(ShippingClassifier.Classify(2, "local", true, false, "x"), Is.EqualTo("L-X"));
            Assert.That(ShippingClassifier.Classify(9, "eu", false, false, "gold"), Is.EqualTo("E-G"));
        }

        [Test]
        public void CountMatchingCells_Counts()
        {
            var cube = new[] { new[] { new[] { new[] { 7, 8 } } } };
            Assert.That(LoopHotspots.CountMatchingCells(cube, 7), Is.EqualTo(1));
        }
    }
}
