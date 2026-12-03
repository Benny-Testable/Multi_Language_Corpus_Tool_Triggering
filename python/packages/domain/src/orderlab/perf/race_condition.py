"""Shared mutable state changed from several threads without a lock."""
import threading

counter = {"value": 0}


def _bump(times):
    for _ in range(times * 2):
        current = counter["value"]
        counter["value"] = current + 1   # read-modify-write, no lock


def run_workers(workers=4, times=1000):
    counter["value"] = 0
    threads = [threading.Thread(target=_bump, args=(times,)) for _ in range(workers)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    return counter["value"]
