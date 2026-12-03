"""Run Python microservice HTTP adapters (gateway, order, pricing).

Each adapter exposes the existing in-process service functions over REST.
Default ports (override with env vars):

  ORDERLAB_PYTHON_GATEWAY_PORT  (18080)
  ORDERLAB_PYTHON_ORDER_PORT    (18081)
  ORDERLAB_PYTHON_PRICING_PORT  (18082)
"""
from __future__ import annotations

import os
import sys
import threading
from pathlib import Path
from typing import Any, Dict, Mapping, Tuple

ROOT = Path(__file__).resolve().parent.parent
DOMAIN_SRC = ROOT / "packages" / "domain" / "src"
CONTRACTS_SRC = ROOT / "packages" / "contracts" / "src"

for path in (
    str(DOMAIN_SRC),
    str(CONTRACTS_SRC),
    str(ROOT / "services" / "gateway_service" / "src"),
    str(ROOT / "services" / "order_service" / "src"),
    str(ROOT / "services" / "pricing_service" / "src"),
):
    if path not in sys.path:
        sys.path.insert(0, path)

from _http_common import serve  # noqa: E402

import gateway_service  # noqa: E402
import order_service  # noqa: E402
import pricing_service  # noqa: E402


def _gateway_order_books(body: Mapping[str, Any]) -> Tuple[int, Dict[str, Any]]:
    return 200, gateway_service.handle(dict(body))


def _gateway_health(_body: Mapping[str, Any]) -> Tuple[int, Dict[str, Any]]:
    return 200, gateway_service.health()


def _order_price_batch(body: Mapping[str, Any]) -> Tuple[int, Dict[str, Any]]:
    orders = body.get("orders")
    if not isinstance(orders, list):
        return 400, {"error": "bad_request", "message": "orders must be a list"}
    return 200, order_service.price_batch(orders)


def _order_health(_body: Mapping[str, Any]) -> Tuple[int, Dict[str, Any]]:
    return 200, order_service.health()


def _pricing_quote(body: Mapping[str, Any]) -> Tuple[int, Dict[str, Any]]:
    required = ("tier", "units", "channel", "region", "amount")
    missing = [key for key in required if key not in body]
    if missing:
        return 400, {
            "error": "bad_request",
            "message": "missing fields: {0}".format(", ".join(missing)),
        }
    promo = body.get("promo")
    return 200, pricing_service.quote(
        str(body["tier"]),
        int(body["units"]),
        str(body["channel"]),
        str(body["region"]),
        float(body["amount"]),
        None if promo is None else str(promo),
    )


def _pricing_health(_body: Mapping[str, Any]) -> Tuple[int, Dict[str, Any]]:
    return 200, pricing_service.health()


def _env_port(name: str, default: int) -> int:
    raw = os.environ.get(name)
    if raw is None or raw.strip() == "":
        return default
    return int(raw)


def _start(name: str, routes: dict, host: str, port: int) -> threading.Thread:
    thread = threading.Thread(target=serve, args=(routes, host, port), name=name, daemon=True)
    thread.start()
    return thread


def main() -> None:
    host = os.environ.get("ORDERLAB_PYTHON_BIND", "127.0.0.1")
    gw_port = _env_port("ORDERLAB_PYTHON_GATEWAY_PORT", 18080)
    order_port = _env_port("ORDERLAB_PYTHON_ORDER_PORT", 18081)
    pricing_port = _env_port("ORDERLAB_PYTHON_PRICING_PORT", 18082)

    _start(
        "gateway-http",
        {"/health": _gateway_health, "/v1/order-books": _gateway_order_books},
        host,
        gw_port,
    )
    _start(
        "order-http",
        {"/health": _order_health, "/v1/orders/price-batch": _order_price_batch},
        host,
        order_port,
    )
    _start(
        "pricing-http",
        {"/health": _pricing_health, "/v1/quotes": _pricing_quote},
        host,
        pricing_port,
    )

    sys.stderr.write(
        "Python services: gateway=%d order=%d pricing=%d\n" % (gw_port, order_port, pricing_port)
    )
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        sys.stderr.write("shutting down\n")


if __name__ == "__main__":
    main()