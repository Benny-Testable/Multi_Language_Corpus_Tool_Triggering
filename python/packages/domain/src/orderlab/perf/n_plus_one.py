"""N+1 query: a repository call inside a loop (planted, fake data)."""


class FakeSession(object):
    """In-memory stand-in for a database session; counts the round trips."""

    def __init__(self):
        self.round_trips = 0
        self.customers = {1: "Ada Example", 2: "Grace Example", 3: "Linus Example"}

    def execute(self, statement, params=()):
        self.round_trips += 1
        return [self.customers.get(params[0], "unknown")]


def customer_names_for_orders(session, order_customer_ids, limit=None):
    """One query per order instead of a single IN (...) query: the N+1 shape."""
    names = []
    for customer_id in order_customer_ids[:limit]:
        row = session.execute("SELECT name FROM customers WHERE id = ?", (customer_id,))
        names.append(row[0])
    return names
