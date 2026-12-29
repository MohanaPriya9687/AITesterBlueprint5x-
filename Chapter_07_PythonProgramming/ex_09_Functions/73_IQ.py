def sum_three(a=1, b=1, c=1):
    return a + b + c

result1 = sum_three()
print("Sum with default values:", result1)

result2 = sum_three(5, 10, 15)
print("Sum with provided values:", result2)

result3 = sum_three(5, 10)
print("Sum with two provided values:", result3)

result4 =sum_three(a=23, b=12, c=34)
print("Sum with keyword arguments:", result4)

result5 = sum_three(b=20, c=30)
print("Sum with keyword arguments (b and c):", result5)
