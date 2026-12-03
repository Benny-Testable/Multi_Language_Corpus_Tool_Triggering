"""Nested loops, four levels deep."""
import json  # unused import (planted)


def count_matching_cells(cube, wanted):
    hits = 0
    for plane in cube:
        for row in plane:
            for cell in row:
                for item in cell:
                    if item == wanted:
                        hits += 1
    return hits
