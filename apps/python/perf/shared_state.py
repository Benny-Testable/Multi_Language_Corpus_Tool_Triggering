"""Shared mutable state updated from concurrent workers (race-risk pattern)."""
import threading

_SHARED_COUNTER = {"value": 0}


def bump_counter(times):
    def worker():
        for _ in range(times):
            current = _SHARED_COUNTER["value"]
            _SHARED_COUNTER["value"] = current + 1

    threads = [threading.Thread(target=worker) for _ in range(5)]  # churn: worker count
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    return _SHARED_COUNTER["value"]