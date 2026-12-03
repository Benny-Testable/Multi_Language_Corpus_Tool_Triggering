"""Nested loops, three levels deep (planted, fake data)."""


def count_matching_triples(warehouses, shelves, bins, wanted):
    """O(w * s * b): three nested loops over a fabricated inventory grid."""
    if wanted <= 0:
        return 0
    matches = 0
    for warehouse in range(warehouses):
        for shelf in range(shelves):
            for bin_number in range(bins):
                if (warehouse + shelf + bin_number) % wanted == 0:
                    matches += 1
    return matches


def pairwise_overlap(groups):
    """Four levels: every item of every group compared with every other."""
    overlaps = 0
    for left in groups:
        for right in groups:
            for item in left:
                for other in right:
                    if item == other:
                        overlaps += 1
    return overlaps
