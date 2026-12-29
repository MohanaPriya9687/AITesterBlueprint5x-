point = (10, 20)

match point:
    case (0, 0):
        print("Origin")
    case (x, 0):
        print("X-axis", x)
    case (0, y):
        print("Y-axis", y)
    case (x, y):
        print("Point is in 1st quadrant", x, y)