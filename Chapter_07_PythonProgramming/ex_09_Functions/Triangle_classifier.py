# a, b , c = int(input("Enter the first side of the triangle: ")),
# int(input("Enter the second side of the triangle: ")), 
# int(input("Enter the third side of the triangle: "))

a, b, c = map(int,input("Enter three triangle: ").split())

if a == b == c:
    print("The triangle is equilateral.")
elif a == b or b == c or a == c:
    print("The triangle is isosceles.")
else:
    print("The triangle is scalene.")