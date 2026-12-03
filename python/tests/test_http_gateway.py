"""The HTTP edge the JavaScript application calls: routing and a real socket round trip."""
import json
import os
import sys
import threading
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for rel in ("packages/contracts/src", "services/gateway_service/src",
            "services/pricing_service/src", "services/order_service/src"):
    path = os.path.join(ROOT, *rel.split("/"))
    if path not in sys.path:
        sys.path.insert(0, path)

from gateway_service.server import make_server, route  # noqa: E402

ENVELOPE = {
    "version": "1.0",
    "batch_id": "B-1",
    "orders": [{
        "order_id": "P-1", "channel": "retail", "region": "US", "tier": "gold",
        "lines": [{"sku": "PLOT-7", "quantity": 4, "unit_price": 25.0}],
    }],
}


def test_health_route():
    status, payload = route("GET", "/health", None)
    assert status == 200
    assert payload["pricing"]["service"] == "pricing-service"


def test_orders_route_prices_an_envelope():
    status, payload = route("POST", "/orders", ENVELOPE)
    assert status == 200
    assert payload["batch_id"] == "B-1"
    assert payload["results"][0]["order_id"] == "P-1"
    assert payload["results"][0]["total"] > 0


def test_orders_route_rejects_bad_envelope():
    status, payload = route("POST", "/orders", {"version": "9.9", "orders": []})
    assert status == 422
    assert payload["results"][0]["errors"] if "results" in payload else payload["errors"]


def test_orders_route_rejects_a_line_the_domain_cannot_accept():
    bad = {"version": "1.0", "batch_id": "B-2", "orders": [{
        "order_id": "P-2", "channel": "retail", "region": "US", "tier": "gold",
        "lines": [{"sku": "PLOT-1", "quantity": 0, "unit_price": 10.0}]}]}
    status, payload = route("POST", "/orders", bad)
    assert status == 422
    assert "quantity must be positive" in payload["error"]


def test_quote_route_applies_tier_discount():
    status, payload = route("POST", "/quote", {
        "tier": "gold", "units": 40, "channel": "retail", "region": "US", "amount": 100.0})
    assert status == 200
    assert payload["discount_rate"] == 0.12
    assert payload["net"] == 88.0


def test_quote_route_reports_missing_fields():
    status, payload = route("POST", "/quote", {"tier": "gold"})
    assert status == 422
    assert "units" in payload["error"]


def test_unknown_route_and_wrong_method():
    assert route("GET", "/nope", None)[0] == 404
    assert route("GET", "/orders", None)[0] == 405


def test_real_socket_round_trip():
    server = make_server("127.0.0.1", 0)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        port = server.server_address[1]
        request = urllib.request.Request(
            "http://127.0.0.1:{0}/orders".format(port),
            data=json.dumps(ENVELOPE).encode("utf-8"),
            headers={"Content-Type": "application/json"}, method="POST")
        with urllib.request.urlopen(request, timeout=5) as response:
            assert response.status == 200
            assert json.loads(response.read())["results"][0]["order_id"] == "P-1"
        bad = urllib.request.Request(
            "http://127.0.0.1:{0}/orders".format(port), data=b"not json", method="POST")
        try:
            urllib.request.urlopen(bad, timeout=5)
            raise AssertionError("expected HTTP 400")
        except urllib.error.HTTPError as problem:
            assert problem.code == 400
    finally:
        server.shutdown()
        server.server_close()
