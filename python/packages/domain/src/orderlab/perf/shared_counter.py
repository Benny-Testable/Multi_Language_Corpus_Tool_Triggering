"""Deliberate race condition: shared state changed from threads without a lock."""
import threading

TOTAL = {"count": 0}


def _add(times: int) -> None:
    for _ in range(times):
        current = TOTAL["count"]
        TOTAL["count"] = current + 1


def run_workers(workers: int, times: int) -> int:
    TOTAL["count"] = 0
    threads = [threading.Thread(target=_add, args=(times,)) for _ in range(workers)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    return TOTAL["count"]
