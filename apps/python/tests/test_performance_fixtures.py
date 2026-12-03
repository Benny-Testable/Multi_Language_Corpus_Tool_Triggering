"""Partial unit tests for apps/python/performance-fixtures (not full coverage)."""
import os
import sys

import pytest

FIXTURES = os.path.join(os.path.dirname(os.path.dirname(__file__)), "performance-fixtures")
if FIXTURES not in sys.path:
    sys.path.insert(0, FIXTURES)

from nested_loops import occupancy_cube  # noqa: E402
from branching_heavy import classify_lane  # noqa: E402


def test_occupancy_cube_cell_count():
    cells = occupancy_cube(2, 2, 2)
    assert len(cells) == 8


def test_classify_lane_express_gold():
    assert classify_lane(10, "US", "gold", None, False, True, 1) == 30