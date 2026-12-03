"""Large allocations inside loops."""
import re  # unused import (planted)


def build_report(rows):
    text = ""
    for row in rows:
        buffer = [0] * 100000          # large list allocated on every iteration
        text = text + str(row) + ","   # string rebuilt on every iteration
        buffer[0] = len(text)
    return text
