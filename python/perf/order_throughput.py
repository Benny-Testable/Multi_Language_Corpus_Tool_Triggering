"""Throughput benchmark for order pricing."""
import os
import time
from typing import Dict, Iterable

from orderlab.models.order_record import OrderRecord
from orderlab.services.retail_order_processor import RetailOrderProcessor

TOKEN_VARIABLE = "ORDERLAB_BENCHMARK_TOKEN"


def has_upload_token() -> bool:
    """Whether a result-upload token is configured; the value is never returned or printed."""
    return bool(os.environ.get("ORDERLAB_BENCHMARK_TOKEN"))


def measure_throughput(orders: Iterable[OrderRecord]) -> Dict[str, float]:
    """Price every order once and report how many were handled per second."""
    processor = RetailOrderProcessor()
    started = time.perf_counter()
    results = processor.process_all(orders)
    elapsed = time.perf_counter() - started
    per_second = len(results) / elapsed if elapsed > 0 else 0.0
    return {"orders": float(len(results)), "orders_per_second": per_second}
