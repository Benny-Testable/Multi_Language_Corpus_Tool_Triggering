"""Race condition risk: shared mutable state changed from threads without a lock
(planted, fake data)."""
import threading

shared_counter = {"value": 0}


def increment_many(times):
    for _ in range(times):
        current = shared_counter["value"]
        shared_counter["value"] = current + 1


def run_unsafe_workers(workers=4, times=1000):
    """Read-modify-write on shared_counter from several threads, no lock held."""
    shared_counter["value"] = 0
    threads = []
    for _ in range(workers):
        thread = threading.Thread(target=increment_many, args=(times,))
        thread.start()
        threads.append(thread)
    for thread in threads:
        thread.join()
    return shared_counter["value"]
