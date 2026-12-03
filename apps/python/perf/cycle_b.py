"""Circular import half B."""
import cycle_a


def label_from_b():
    return cycle_a.value_from_a() + "-b"