"""Deliberately high cyclomatic complexity."""
import sys


def shipping_fee(region: str, weight: int, express: bool, member: bool, fragile: bool) -> int:
    if region == "US":
        if weight > 50:
            fee = 40
        elif weight > 20:
            fee = 25
        elif weight > 5:
            fee = 12
        else:
            fee = 6
    elif region == "EU":
        if weight > 50:
            fee = 55
        elif weight > 20:
            fee = 35
        else:
            fee = 15
    elif region == "APAC":
        fee = 60 if weight > 20 else 22
    else:
        fee = 80
    if express and not member:
        fee *= 2
    elif express and member:
        fee += 10
    elif member and weight < 5:
        fee = 0
    if fragile:
        if express or weight > 20:
            fee += 15
        else:
            fee += 5
    if region not in ("US", "EU", "APAC") and weight > 70:
        fee += 30
    return fee
