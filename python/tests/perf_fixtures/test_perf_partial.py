"""Covers only part of orderlab.perf, so its coverage is deliberately partial."""
from orderlab.perf.matrix import triple_sum
from orderlab.perf.report_queries import FakeOrderRepository, total_for
from orderlab.perf.shipping_rules import shipping_fee


def test_one_query_per_order():
    repository = FakeOrderRepository({1: 10, 2: 20})
    assert total_for(repository, [1, 2]) == 30
    assert repository.queries == 2


def test_triple_sum():
    assert triple_sum([[[1, 2], [3]], [[4]]]) == 10


def test_us_light_parcel():
    assert shipping_fee("US", 2, False, False, False) == 6
