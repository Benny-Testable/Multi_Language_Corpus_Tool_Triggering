"""HTTP front of the pricing service, called by the Java order service.

The request and response fields are fixed by contracts/pricing-quote.json.
Standard library only, so no dependency pin changes.
"""
import argparse
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any, Dict

from pricing_service import health, quote

MAX_BODY_BYTES = 65536


def quote_from_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate a request body and price it. Raises ValueError on bad input."""
    try:
        tier = str(payload["tier"])
        units = int(payload["units"])
        channel = str(payload["channel"])
        region = str(payload["region"])
        amount = float(payload["amount"])
    except (KeyError, TypeError) as problem:
        raise ValueError("missing or malformed field: {0}".format(problem))
    if units < 0 or not 0.0 <= amount < float("inf"):
        raise ValueError("units and amount must be non-negative")
    return quote(tier, units, channel, region, amount, payload.get("promo"))


class PricingHandler(BaseHTTPRequestHandler):
    """Serves GET /health and POST /quote."""

    def _reply(self, status: int, body: Dict[str, Any]) -> None:
        data = json.dumps(body).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:  # noqa: N802 - name fixed by http.server
        if self.path != "/health":
            self._reply(404, {"error": "not found"})
            return
        self._reply(200, health())

    def do_POST(self) -> None:  # noqa: N802 - name fixed by http.server
        if self.path != "/quote":
            self._reply(404, {"error": "not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= MAX_BODY_BYTES:
                raise ValueError("request body is empty or too large")
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
            if not isinstance(payload, dict):
                raise ValueError("request body must be a JSON object")
            result = quote_from_payload(payload)
        except (ValueError, KeyError) as problem:
            self._reply(400, {"error": str(problem)})
            return
        self._reply(200, result)

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        """Keep test and CI output quiet."""


def main(argv=None) -> None:
    parser = argparse.ArgumentParser(description="Run the pricing service.")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    options = parser.parse_args(argv)
    server = ThreadingHTTPServer((options.host, options.port), PricingHandler)
    print("pricing-service listening on {0}:{1}".format(options.host, options.port), flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
