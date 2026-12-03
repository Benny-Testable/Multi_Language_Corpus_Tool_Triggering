"""Start the pricing HTTP service without installing anything: python serve_pricing.py [port]"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
for rel in ("packages/domain/src", "packages/contracts/src", "services/pricing_service/src"):
    sys.path.insert(0, os.path.join(HERE, *rel.split("/")))

from pricing_service.server import main  # noqa: E402

if __name__ == "__main__":
    sys.exit(main())
