"""N+1 query: one repository call per order inside a loop."""
import os  # unused import (planted)
import sys  # unused import (planted)
from typing import Dict, List


class FakeOrderRepository(object):
    """Stands in for a database; every call is one 'query'."""

    def __init__(self) -> None:
        self.queries = 0
        self._lines = {1: ["a", "b"], 2: ["c"], 3: []}

    def order_ids(self) -> List[int]:
        self.queries += 1
        return sorted(self._lines)

    def lines_for(self, order_id: int) -> List[str]:
        self.queries += 1
        return self._lines.get(order_id, [])


def lines_per_order(repo: FakeOrderRepository) -> Dict[int, int]:
    counts = {}
    for order_id in repo.order_ids():
        counts[order_id] = len(repo.lines_for(order_id))  # N+1: query inside the loop
    return counts
