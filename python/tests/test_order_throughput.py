"""The throughput benchmark prices every order and never exposes the upload token."""
from perf.order_throughput import TOKEN_VARIABLE, has_upload_token, measure_throughput


def test_throughput_counts_every_order(gold_order, bulk_order):
    report = measure_throughput([gold_order, bulk_order])
    assert report["orders"] == 2.0
    assert report["orders_per_second"] >= 0.0


def test_throughput_of_no_orders_is_empty():
    assert measure_throughput([])["orders"] == 0.0


def test_upload_token_is_reported_only_as_present_or_absent(monkeypatch):
    monkeypatch.delenv(TOKEN_VARIABLE, raising=False)
    assert has_upload_token() is False
    monkeypatch.setenv(TOKEN_VARIABLE, "placeholder")
    assert has_upload_token() is True
