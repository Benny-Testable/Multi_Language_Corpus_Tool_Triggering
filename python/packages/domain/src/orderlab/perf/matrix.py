"""Deliberate nested loops, three and four levels deep."""
import math
from typing import List


def triple_sum(cube: List[List[List[int]]]) -> int:
    total = 0
    for plane in cube:
        for row in plane:
            for value in row:
                total += value
    return total


def matching_quads(values: List[int], target: int) -> int:
    found = 0
    for a in values:
        for b in values:
            for c in values:
                for d in values:
                    if a + b + c + d == target:
                        found += 1
    return found


def pair_grid(size: int) -> List[str]:
    cells = []
    for x in range(size):
        for y in range(size):
            for z in range(size):
                cells.append(",".join([str(x), str(y), str(z)]))
    return cells
