"""Circular dependency: circular_b imports circular_a, which imports circular_b."""
from orderlab.perf import circular_a


def pong(n):
    return n if n <= 0 else circular_a.ping(n - 1)
