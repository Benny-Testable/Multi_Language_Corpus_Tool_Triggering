"""Circular dependency, half two: reporting imports ledger, ledger imports reporting."""
from orderlab.perf import ledger


def summarise():
    return {"count": len(ledger.ENTRIES), "total": sum(amount for amount, _ in ledger.ENTRIES)}
