"""Circular import half A."""
import cycle_b


def value_from_a():
    return "a-" + cycle_b.label_from_b()