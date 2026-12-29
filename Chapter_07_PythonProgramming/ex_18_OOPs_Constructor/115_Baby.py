class baby:
    name = None

    def __init__(self,nameGiven):
        self.name = nameGiven

    def printName(self):
        print(self.name)

b= baby("gugu")
b2 = baby("sema")
b.printName()
b2.printName()
        