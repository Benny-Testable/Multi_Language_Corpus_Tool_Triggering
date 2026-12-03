"""HTTP front for the pricing service -- the endpoint OrderKit (C#) calls.

    GET  /health   -> {"service": ..., "channels": [...]}
    POST /quote    -> body per contracts/pricing-quote.schema.json (request)

Standard library only, so the Python side adds no dependency to the planted pins.
"""
import json
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from typing import Any, Dict, Tuple

from orderlab.models.tax_table import UnknownChannel
from pricing_service import health, quote

REQUIRED = ("tier", "units", "channel", "region", "amount")


def handle_quote(payload: Dict[str, Any]) -> Tuple[int, Dict[str, Any]]:
    missing = [name for name in REQUIRED if name not in payload]
    if missing:
        return 400, {"error": "missing fields: " + ", ".join(missing)}
    try:
        result = quote(payload["tier"], int(payload["units"]), payload["channel"],
                       payload["region"], float(payload["amount"]), payload.get("promo"))
    except UnknownChannel as failure:
        return 422, {"error": str(failure)}
    except (TypeError, ValueError) as failure:
        return 400, {"error": "bad field value: {0}".format(failure)}
    return 200, result


class Handler(BaseHTTPRequestHandler):
    def _send(self, status: int, body: Dict[str, Any]) -> None:
        data = json.dumps(body).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:  # noqa: N802
        if self.path == "/health":
            self._send(200, health())
        else:
            self._send(404, {"error": "not found"})

    def do_POST(self) -> None:  # noqa: N802
        if self.path != "/quote":
            self._send(404, {"error": "not found"})
            return
        length = int(self.headers.get("Content-Length") or 0)
        try:
            payload = json.loads(self.rfile.read(length) or b"{}")
        except ValueError:
            self._send(400, {"error": "body is not JSON"})
            return
        status, body = handle_quote(payload)
        self._send(status, body)

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        pass


def make_server(port: int = 0, host: str = "127.0.0.1") -> HTTPServer:
    return HTTPServer((host, port), Handler)


def main(argv=None) -> int:
    argv = sys.argv[1:] if argv is None else argv
    port = int(argv[0]) if argv else 8081
    server = make_server(port)
    print("pricing-service listening on {0}".format(server.server_address[1]), flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
