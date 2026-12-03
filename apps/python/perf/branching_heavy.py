"""High branching complexity for McCabe / cognitive tooling."""


def classify_lane(weight, region, tier, promo, hazmat, express, zone):
    score = 0
    if weight < 0:
        return "invalid"
    if hazmat:
        if region == "US":
            if zone > 5:
                score = 90
            elif zone > 2:
                score = 70
            else:
                score = 50
        elif region == "EU":
            score = 65
        else:
            score = 80
    elif express:
        if tier == "gold":
            score = 30
        elif tier == "silver":
            score = 40
        else:
            score = 55
    else:
        if promo:
            score = 10
        else:
            score = 5
    if weight > 100 and express:
        score += 20
    if weight > 50 and not hazmat and region == "APAC":
        score += 15
    return score  # churn marker for git-history tooling