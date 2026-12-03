"""HTTP edge for the Python services.

This is the surface the JavaScript (Node) application calls. It speaks the wire
contract from ``contracts`` (order book envelope version 1.0) and uses only the
standard library, so it adds no dependency and does not touch any planted pin.

Routes
    GET  /health   gateway and pricing service health
    POST /orders   order book envelope -> priced results   (gateway_service.handle)
    POST /quote    one quote -> discount, net, tax, total  (pricing_service.quote)
"""
import json
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any, Dict, Optional, Tuple

import pricing_service
from gateway_service import handle, health

MAX_BODY_BYTES = 1024 * 1024
QUOTE_FIELDS = ("tier", "units", "channel", "region", "amount")


def route(method: str, path: str, body: Optional[Dict[str, Any]]) -> Tuple[int, Dict[str, Any]]:
    """Pure routing: returns (status, payload). Kept separate so tests need no socket."""
    if method == "GET" and path == "/health":
        return 200, {"gateway": health(), "pricing": pricing_service.health()}
    if method == "POST" and path == "/orders":
        if not isinstance(body, dict):
            return 400, {"error": "body must be a JSON object"}
        try:
            result = handle(body)
        except ValueError as problem:  # e.g. OrderLineError: a line the domain cannot accept
            return 422, {"error": "invalid order: {0}".format(problem)}
        return (422 if "errors" in result else 200), result
    if method == "POST" and path == "/quote":
        if not isinstance(body, dict):
            return 400, {"error": "body must be a JSON object"}
        missing = [name for name in QUOTE_FIELDS if name not in body]
        if missing:
            return 422, {"error": "missing fields: " + ", ".join(missing)}
        try:
            return 200, pricing_service.quote(
                str(body["tier"]), int(body["units"]), str(body["channel"]),
                str(body["region"]), float(body["amount"]), body.get("promo"))
        except (TypeError, ValueError, KeyError) as problem:
            return 422, {"error": "invalid quote request: {0}".format(problem)}
    if path in ("/health", "/orders", "/quote"):
        return 405, {"error": "method not allowed"}
    return 404, {"error": "not found"}


class Handler(BaseHTTPRequestHandler):
    server_version = "orderlab-gateway/1.0"

    def _send(self, status: int, payload: Dict[str, Any]) -> None:
        data = json.dumps(payload, sort_keys=True).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _body(self) -> Tuple[Optional[Dict[str, Any]], Optional[str]]:
        length = int(self.headers.get("Content-Length") or 0)
        if length > MAX_BODY_BYTES:
            return None, "body too large"
        if length == 0:
            return None, None
        try:
            return json.loads(self.rfile.read(length).decode("utf-8")), None
        except (ValueError, UnicodeDecodeError):
            return None, "body is not valid JSON"

    def do_GET(self) -> None:
        self._send(*route("GET", self.path, None))

    def do_POST(self) -> None:
        body, problem = self._body()
        if problem:
            self._send(400, {"error": problem})
            return
        self._send(*route("POST", self.path, body))

    def log_message(self, fmt: str, *args: Any) -> None:
        sys.stderr.write("gateway: " + (fmt % args) + "\n")


def make_server(host: str = "127.0.0.1", port: int = 0) -> ThreadingHTTPServer:
    return ThreadingHTTPServer((host, port), Handler)


def main(argv=None) -> int:
    argv = list(sys.argv[1:] if argv is None else argv)
    port = int(argv[argv.index("--port") + 1]) if "--port" in argv else 8081
    server = make_server("127.0.0.1", port)
    print("LISTENING {0}".format(server.server_address[1]), flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
