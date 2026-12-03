"""A deliberately high-complexity function (planted, fake data)."""


def shipping_cost(weight_kg, zone, express, fragile, insured, member, coupon, value):
    """Cyclomatic complexity well above 15: many independent branches in one function."""
    cost = 5.0
    if weight_kg > 30:
        cost += 40
    elif weight_kg > 20:
        cost += 25
    elif weight_kg > 10:
        cost += 12
    elif weight_kg > 5:
        cost += 6
    if zone == "local":
        cost *= 1.0
    elif zone == "national":
        cost *= 1.4
    elif zone == "regional":
        cost *= 1.8
    elif zone == "international":
        cost *= 3.2
    else:
        cost *= 4.0
    if express and fragile:
        cost += 18
    elif express:
        cost += 12
    elif fragile:
        cost += 7
    if insured and value > 1000:
        cost += value * 0.02
    elif insured:
        cost += value * 0.01
    if member and coupon == "FREESHIP":
        cost = 0.0
    elif member:
        cost *= 0.9
    elif coupon == "HALF":
        cost *= 0.5
    if cost < 0 or (weight_kg <= 0 and not express):
        cost = 0.0
    return round(cost, 2)
