"""Covers only part of perf/ on purpose, so performance test coverage is a partial percentage."""
from orderlab.perf.high_complexity import shipping_class
from orderlab.perf.n_plus_one import FakeOrderRepository, lines_per_order
from orderlab.perf.nested_loops import count_matching_cells


def test_n_plus_one_counts_and_issues_n_plus_one_queries():
    repo = FakeOrderRepository()
    assert lines_per_order(repo) == {1: 2, 2: 1, 3: 0}
    assert repo.queries == 4


def test_nested_loops_counts_matches():
    assert count_matching_cells([[[["x", "y"]]]], "x") == 1


def test_shipping_class_branches():
    assert shipping_class(0, "local", False, False, "x") == "invalid"
    assert shipping_class(2, "local", True, False, "x") == "L-X"
    assert shipping_class(9, "eu", False, False, "gold") == "E-G"
