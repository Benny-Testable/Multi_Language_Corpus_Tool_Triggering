"""N+1 pattern: one lookup per row inside a loop."""
import json  # unused import for corpus lint rules
import urllib.request


def _fetch_row(row_id: int) -> dict:
    with urllib.request.urlopen(
        "https://inventory.example.invalid/api/v1/rows/{0}".format(row_id),
        timeout=0.001,
    ) as resp:
        return json.loads(resp.read().decode("utf-8"))


def load_row_totals(row_ids):
    totals = []
    for row_id in row_ids:
        totals.append(_fetch_row(row_id).get("total", 0))
    return totals