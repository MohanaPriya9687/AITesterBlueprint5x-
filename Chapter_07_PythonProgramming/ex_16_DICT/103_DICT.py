my_dict = {
    "name" : "Mohana",
    "Age" : 34,
    "role" : "SDET",
    "exp" : 6
}

print(my_dict)
print(my_dict["Age"])
print(my_dict["role"])

my_dict["role"] = "AI Tester"
print(my_dict)

del my_dict["Age"]
print(my_dict)

for key,value in my_dict.items():
    print(key,value)

print("age" in my_dict)
print("role" in my_dict)