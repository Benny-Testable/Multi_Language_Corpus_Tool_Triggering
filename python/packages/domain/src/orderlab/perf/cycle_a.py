"""Half of a deliberate circular dependency with cycle_b."""
from orderlab.perf import cycle_b


def ping(depth: int) -> int:
    return 0 if depth <= 0 else 1 + cycle_b.pong(depth - 1)
