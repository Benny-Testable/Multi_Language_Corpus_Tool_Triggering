"""Start the Python HTTP gateway that the JavaScript application calls.

    python serve.py --port 8081

Sets up the source roots the same way tests/conftest.py does, so it runs from a
plain checkout with no install step.
"""
import os
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
for rel in ("packages/domain/src", "packages/contracts/src",
            "services/gateway_service/src", "services/pricing_service/src",
            "services/order_service/src"):
    path = os.path.join(ROOT, *rel.split("/"))
    if path not in sys.path:
        sys.path.insert(0, path)

from gateway_service.server import main  # noqa: E402

if __name__ == "__main__":
    raise SystemExit(main())
