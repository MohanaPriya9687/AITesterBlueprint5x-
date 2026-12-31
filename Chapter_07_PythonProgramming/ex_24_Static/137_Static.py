global_var = 10

class AITB:
    courseName = "AITB5x"  # Class variable shared by the students

    def __init__(self, name):  # name is a parameter
        l = 10  # Local variable
        self.name = name  # Instance variable for this student

    def display(self):
        print("Hi,", self.name, "you are in ", AITB.courseName)

    @staticmethod
    def course_label():
        return f"Course: {AITB.courseName}"


s1 = AITB("Priya")
s2 = AITB("Lucky")

s1.display()
s2.display()
print(AITB.course_label())