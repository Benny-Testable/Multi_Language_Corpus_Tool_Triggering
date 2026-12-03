"""Half of a deliberate circular dependency with cycle_a."""
from orderlab.perf import cycle_a


def pong(depth: int) -> int:
    return 0 if depth <= 0 else 1 + cycle_a.ping(depth - 1)
