"""Integration tests: the Java order service calling the Python pricing service.

Needs the Java classes in java/target/classes (`make build`).
"""
import json
import os
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request

import pytest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLASSES = os.path.join(ROOT, "java", "target", "classes")
PYTHON_PATH = os.pathsep.join([
    os.path.join(ROOT, "python", "packages", "domain", "src"),
    os.path.join(ROOT, "python", "services", "pricing_service", "src"),
])


def load(*parts):
    with open(os.path.join(ROOT, *parts), encoding="utf-8-sig") as handle:
        return json.load(handle)


def free_port():
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        return probe.getsockname()[1]


@pytest.fixture(scope="module")
def service_url():
    port = free_port()
    url = "http://127.0.0.1:{0}".format(port)
    process = subprocess.Popen(
        [sys.executable, "-m", "pricing_service.server", "--port", str(port)],
        env=dict(os.environ, PYTHONPATH=PYTHON_PATH))
    try:
        for _ in range(100):
            try:
                urllib.request.urlopen(url + "/health", timeout=1).close()
                break
            except OSError:
                time.sleep(0.1)
        else:
            pytest.fail("pricing service did not start")
        yield url
    finally:
        process.terminate()
        process.wait(timeout=10)


def run_java(url, *args):
    assert os.path.isdir(CLASSES), "Java classes missing: run `make build` first"
    done = subprocess.run(
        ["java", "-cp", CLASSES, "com.pramora.testable.app.Main"] + list(args),
        env=dict(os.environ, PRICING_SERVICE_URL=url),
        stdout=subprocess.PIPE, universal_newlines=True, timeout=60, check=True)
    return dict((key.strip(), value.strip()) for key, value in
                (line.split(":", 1) for line in done.stdout.splitlines() if ":" in line))


def post(url, payload):
    request = urllib.request.Request(
        url + "/quote", data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=5) as response:
        return json.load(response)


def test_java_checkout_uses_python_discount_and_tax(service_url):
    # 89.97 gold retail US: 10% off = 80.97, 8.25% tax = 6.68, free shipping.
    output = run_java(service_url, "O-1", "retail", "US")
    assert output["quoted net"] == "8097"
    assert output["quoted tax"] == "668"
    assert output["payable"] == "8765"


def test_channel_and_region_reach_python(service_url):
    expected = post(service_url, {"tier": "gold", "units": 3, "channel": "wholesale",
                                  "region": "EU", "amount": 89.97})
    output = run_java(service_url, "O-2", "wholesale", "EU")
    assert output["quoted tax"] == str(int(round(expected["tax"] * 100)))


def test_python_rejection_is_reported_by_java(service_url):
    output = run_java(service_url, "O-3", "bogus", "US")
    assert "HTTP 400" in output["quote"]
    assert "payable" not in output


def test_java_survives_service_being_down():
    output = run_java("http://127.0.0.1:{0}".format(free_port()), "O-4")
    assert output["quote"].startswith("unavailable")
    assert "total" in output


def test_service_response_matches_contract(service_url):
    contract = load("contracts", "pricing-quote.json")
    payload = {"tier": "silver", "units": 30, "channel": "retail", "region": "US", "amount": 100.0}
    assert set(payload) == set(contract["request"]["required"])
    assert sorted(post(service_url, payload)) == sorted(contract["response"])


def test_service_rejects_incomplete_request(service_url):
    with pytest.raises(urllib.error.HTTPError) as caught:
        post(service_url, {"tier": "gold"})
    assert caught.value.code == 400


def test_root_dataset_matches_sub_datasets():
    languages = dict((entry["language"], entry) for entry in load("dataset.json")["languages"])
    assert languages["java"]["answerKey"] == load("java", "dataset.json")["answerKey"]
    assert languages["java"]["plantedCves"] == load("java", "dataset.json")["plantedCves"]
    assert languages["python"]["plantedFixtures"] == load("python", "dataset.json")["plantedFixtures"]
