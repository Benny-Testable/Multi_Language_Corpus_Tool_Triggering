"""Deliberate N+1 query and allocation inside a loop."""
import os
import json
from typing import Dict, List


class FakeOrderRepository:
    """In-memory stand-in for a database; counts every query."""

    def __init__(self, rows: Dict[int, int]) -> None:
        self.rows = dict(rows)
        self.queries = 0

    def find_total(self, order_id: int) -> int:
        self.queries += 1
        return self.rows.get(order_id, 0)


def total_for(repository: FakeOrderRepository, order_ids: List[int]) -> int:
    total = 0
    for order_id in order_ids:
        total += repository.find_total(order_id)  # N+1: one query per id
    return total


def padded_rows(count: int) -> List[str]:
    rows = []
    for index in range(count):
        buffer = ["x"] * 10000  # large list allocated on every pass
        rows.append("".join(buffer)[:8] + str(index))
    return rows


def labels_for(repository: FakeOrderRepository, order_ids: List[int]) -> List[str]:
    labels = []
    for order_id in order_ids:
        labels.append("{0}:{1}".format(order_id, repository.find_total(order_id)))
    return labels
