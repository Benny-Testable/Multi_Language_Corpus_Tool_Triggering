"""Integration: the real HTTP server, called the way OrderKit (C#) calls it."""
import json
import os
import sys
import threading
import urllib.error
import urllib.request

import pytest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

for _rel in ("packages/contracts/src", "services/pricing_service/src"):
    sys.path.insert(0, os.path.join(ROOT, *_rel.split("/")))

from pricing_service.server import make_server  # noqa: E402

CONTRACT = os.path.join(os.path.dirname(ROOT), "contracts", "pricing-quote.schema.json")


@pytest.fixture(scope="module")
def base_url():
    server = make_server(0)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    yield "http://127.0.0.1:{0}".format(server.server_address[1])
    server.shutdown()


def post(url, payload):
    request = urllib.request.Request(
        url + "/quote", data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(request) as response:
            return response.status, json.load(response)
    except urllib.error.HTTPError as failure:
        return failure.code, json.load(failure)


def test_quote_matches_contract(base_url):
    with open(CONTRACT) as handle:
        contract = json.load(handle)
    status, body = post(base_url, {"tier": "gold", "units": 40, "channel": "retail",
                                   "region": "US", "amount": 400.0})
    assert status == 200
    assert set(contract["response"]["required"]) <= set(body)
    assert body["discount_rate"] == 0.12
    assert body["total"] == 381.04


def test_unknown_channel_is_422(base_url):
    status, body = post(base_url, {"tier": "gold", "units": 1, "channel": "nope",
                                   "region": "US", "amount": 1.0})
    assert status == 422 and "error" in body


def test_missing_field_is_400(base_url):
    status, body = post(base_url, {"tier": "gold"})
    assert status == 400 and "units" in body["error"]


def test_health(base_url):
    with urllib.request.urlopen(base_url + "/health") as response:
        assert "retail" in json.load(response)["channels"]
