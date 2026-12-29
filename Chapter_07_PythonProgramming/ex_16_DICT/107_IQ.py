# Frequency of Characters in a String
# Write a program to count the frequency
# of each character in a given string.

string = "automation"

# Expected counts for each character in order of first appearance
# {'a': 2, 'u': 1, 't': 2, 'o': 2, 'm': 1, 'i': 1, 'n': 1}
count_char = {}
for char in string:
    count_char[char] = count_char.get(char,0)+1

print(count_char)
