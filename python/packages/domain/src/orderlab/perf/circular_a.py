"""Circular dependency: circular_a imports circular_b, which imports circular_a."""
from orderlab.perf import circular_b


def ping(n):
    return n if n <= 0 else circular_b.pong(n - 1)
