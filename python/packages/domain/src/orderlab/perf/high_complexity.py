"""One function with many branches (cyclomatic hotspot)."""


def shipping_class(weight, zone, express, fragile, tier):
    if weight <= 0 or weight > 1000:
        return "invalid"
    if zone == "local":
        if express:
            return "L-X" if weight < 5 else "L-XH"
        return "L" if weight < 5 else "LH"
    elif zone == "national":
        if express and fragile:
            return "N-XF"
        elif express:
            return "N-X"
        elif fragile:
            return "N-F"
        return "N"
    elif zone == "eu":
        if tier == "gold":
            return "E-G"
        elif tier == "silver":
            return "E-S"
        elif weight > 20:
            return "E-H"
        return "E"
    elif zone == "apac":
        if tier == "gold" or express:
            return "A-P"
        elif weight > 30 and fragile:
            return "A-HF"
        return "A"
    return "unknown"
