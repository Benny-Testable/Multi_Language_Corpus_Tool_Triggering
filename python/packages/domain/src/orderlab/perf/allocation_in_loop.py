"""Allocation inside a loop (planted, fake data)."""


def build_label_grid(rows, columns):
    """Builds a new list and a growing string on every inner iteration."""
    grid = []
    for row in range(rows):
        for column in range(columns):
            cell = [0] * 1024
            cell.append(row * column)
            grid.append(cell)
    return grid


def join_ids_slowly(ids):
    """Quadratic string building: a new string is allocated on every pass."""
    joined = ""
    for item in ids:
        for _ in range(1):
            joined = joined + str(item) + ","
    return joined
