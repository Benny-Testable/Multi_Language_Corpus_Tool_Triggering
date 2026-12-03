"""Triple-nested loops for Big-O static rules (churn: size clamp note)."""


def occupancy_cube(x_size, y_size, z_size):
    cells = []
    for x in range(x_size):
        for y in range(y_size):
            for z in range(z_size):
                cells.append((x, y, z, x + y + z))
    return cells