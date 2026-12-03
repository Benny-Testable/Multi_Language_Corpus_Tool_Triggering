"""Minimal JSON HTTP helpers for Python microservice adapters (stdlib only)."""
from __future__ import annotations

import json
import sys
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler
from typing import Any, Callable, Dict, Mapping, Optional, Tuple
from urllib.parse import urlparse

RouteHandler = Callable[[Mapping[str, Any]], Tuple[int, Dict[str, Any]]]


class JsonRouteHandler(BaseHTTPRequestHandler):
    """Dispatch GET/POST by path to registered JSON handlers."""

    routes: Dict[str, RouteHandler] = {}

    def log_message(self, fmt: str, *args: object) -> None:
        sys.stderr.write("%s - - [%s] %s\n" % (self.address_string(), self.log_date_time_string(), fmt % args))

    def _read_json(self) -> Dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        if not raw:
            return {}
        parsed = json.loads(raw.decode("utf-8"))
        if not isinstance(parsed, dict):
            raise ValueError("JSON body must be an object")
        return parsed

    def _send(self, status: int, body: Dict[str, Any]) -> None:
        payload = json.dumps(body).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self) -> None:
        path = urlparse(self.path).path
        handler = self.routes.get(path)
        if handler is None:
            self._send(HTTPStatus.NOT_FOUND, {"error": "not_found", "path": path})
            return
        try:
            status, body = handler({})
            self._send(status, body)
        except Exception as exc:  # pragma: no cover - surfaced to client for integration debugging
            self._send(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "internal_error", "message": str(exc)})

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        handler = self.routes.get(path)
        if handler is None:
            self._send(HTTPStatus.NOT_FOUND, {"error": "not_found", "path": path})
            return
        try:
            body = self._read_json()
            status, response = handler(body)
            self._send(status, response)
        except json.JSONDecodeError:
            self._send(HTTPStatus.BAD_REQUEST, {"error": "invalid_json"})
        except ValueError as exc:
            self._send(HTTPStatus.BAD_REQUEST, {"error": "bad_request", "message": str(exc)})
        except Exception as exc:  # pragma: no cover
            self._send(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "internal_error", "message": str(exc)})


def serve(routes: Dict[str, RouteHandler], host: str, port: int) -> None:
    class _Handler(JsonRouteHandler):
        pass

    _Handler.routes = routes
    from http.server import HTTPServer

    server = HTTPServer((host, port), _Handler)
    sys.stderr.write("listening on http://%s:%d\n" % (host, port))
    server.serve_forever()