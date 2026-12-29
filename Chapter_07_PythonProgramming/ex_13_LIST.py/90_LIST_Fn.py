# my_list = [1, 2, 3]

# my_list[0] = "Pramod"
# my_list[1] = "Dutta"
# my_list[1] = "Dutta"
# print(my_list)
# print(len(my_list))

# for element in my_list:
#     print(element)

my_list = [1, 2, 3]
# Indexing
print("element at the index 0 - ", my_list[0])
print("element at the index 1 - ", my_list[1])
print("element at the index 2 - ", my_list[2])

# append() - # Append object to the end of the list.
my_list.append(4)
print(my_list)

my_list.append(5)
print(my_list)

my_list.extend([7, 8, 9,10])
print(my_list)

# insert()
my_list.insert(1,"Priya")
print(my_list)
print(len(my_list))

my_list.insert(0, 0)
print(my_list)

my_list[1] = "John"
print(my_list)

my_list.remove("John")
print(my_list)

my_copy_list = my_list.copy()
print(my_copy_list)
print(my_list)

my_copy_list.remove("Priya")
print(my_list)
print(my_copy_list)