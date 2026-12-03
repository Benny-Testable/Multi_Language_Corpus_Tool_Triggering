"""HTTP adapters call the same functions as the in-process microservices."""
from __future__ import annotations

import json
import os
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
RUNNER = ROOT / "services" / "run_python_services.py"
GOLD_ORDER = {
    "order_id": "T-1",
    "channel": "retail",
    "region": "US",
    "tier": "gold",
    "lines": [{"sku": "S-1", "quantity": 40, "unit_price": 10.0}],
}


def _get(url: str) -> dict:
    with urllib.request.urlopen(url, timeout=5) as response:
        return json.loads(response.read().decode("utf-8"))


def _post(url: str, body: dict) -> dict:
    payload = json.dumps(body).encode("utf-8")
    request = urllib.request.Request(
        url, data=payload, headers={"Content-Type": "application/json"}, method="POST"
    )
    with urllib.request.urlopen(request, timeout=5) as response:
        return json.loads(response.read().decode("utf-8"))


@pytest.fixture(scope="module")
def python_servers():
    env = os.environ.copy()
    env["ORDERLAB_PYTHON_GATEWAY_PORT"] = "28080"
    env["ORDERLAB_PYTHON_ORDER_PORT"] = "28081"
    env["ORDERLAB_PYTHON_PRICING_PORT"] = "28082"
    proc = subprocess.Popen(
        [sys.executable, str(RUNNER)],
        cwd=str(ROOT),
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
    )
    import time

    for _ in range(50):
        try:
            _get("http://127.0.0.1:28081/health")
            break
        except (urllib.error.URLError, ConnectionResetError):
            time.sleep(0.1)
    else:
        proc.kill()
        stderr = proc.stderr.read().decode("utf-8", errors="replace") if proc.stderr else ""
        pytest.fail("Python HTTP services did not start:\n" + stderr)

    yield {
        "gateway": "http://127.0.0.1:28080",
        "order": "http://127.0.0.1:28081",
        "pricing": "http://127.0.0.1:28082",
    }
    proc.terminate()
    try:
        proc.wait(timeout=5)
    except subprocess.TimeoutExpired:
        proc.kill()


def test_order_health(python_servers):
    body = _get(python_servers["order"] + "/health")
    assert body["service"] == "order-service"


def test_pricing_quote(python_servers):
    body = _post(
        python_servers["pricing"] + "/v1/quotes",
        {"tier": "gold", "units": 600, "channel": "retail", "region": "US", "amount": 100.0},
    )
    assert body["service"] == "pricing-service"
    assert body["discount_rate"] > 0


def test_order_price_batch(python_servers):
    body = _post(python_servers["order"] + "/v1/orders/price-batch", {"orders": [GOLD_ORDER]})
    assert body["service"] == "order-service"
    assert body["priced"][0]["order_id"] == "T-1"
    assert body["priced"][0]["total"] > 0


def test_gateway_order_book(python_servers):
    envelope = {"version": "1.0", "batch_id": "B-1", "orders": [GOLD_ORDER]}
    body = _post(python_servers["gateway"] + "/v1/order-books", envelope)
    assert body["batch_id"] == "B-1"
    assert body["results"][0]["order_id"] == "T-1"