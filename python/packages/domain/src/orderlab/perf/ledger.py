"""Circular dependency, half one: ledger imports reporting, reporting imports ledger."""
from orderlab.perf import reporting

ENTRIES = []


def record(amount, note):
    ENTRIES.append((amount, note))
    return reporting.summarise()
