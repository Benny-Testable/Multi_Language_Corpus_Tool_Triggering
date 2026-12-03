"""Tests that cover part of orderlab.perf: n_plus_one, nested_loops and shipping_cost only.

allocation_in_loop, race_condition, ledger/reporting and unused_imports are deliberately
left uncovered so coverage on perf/ is partial.
"""
from orderlab.perf.complex_pricing import shipping_cost
from orderlab.perf.n_plus_one import FakeSession, customer_names_for_orders
from orderlab.perf.nested_loops import count_matching_triples, pairwise_overlap


def test_n_plus_one_makes_one_round_trip_per_order():
    session = FakeSession()
    names = customer_names_for_orders(session, [1, 2, 3])
    assert names == ["Ada Example", "Grace Example", "Linus Example"]
    assert session.round_trips == 3


def test_nested_loops_count():
    assert count_matching_triples(3, 3, 3, 2) == 14
    assert pairwise_overlap([[1, 2], [2, 3]]) == 6


def test_shipping_cost_light_local_parcel():
    assert shipping_cost(1, "local", False, False, False, False, "", 0) == 5.0


def test_shipping_cost_member_free_shipping():
    assert shipping_cost(12, "national", True, True, True, True, "FREESHIP", 900) == 0.0
