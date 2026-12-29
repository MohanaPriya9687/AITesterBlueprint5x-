class Calc:
    a = None
    b = None

    def __init__(self):
        print("DC")

    def sum(self, a, b):
        return a + b
    
    def sub(self, a, b):
        return a - b
    
    def mul(self, a, b):
        return a * b

    def div(self, a, b):
        return a/b

    def evl(self):
        a = int(input("Enter the num1: "))
        b = int(input("Enter the num2: "))
        print("Sum", self.sum(a,b))
        print("Subraction: ", self.sub(a, b))
        print("Mulitiply: ", self.mul(a, b))
        print("Division: ", self.div(a, b))



total = Calc()
total.evl()
        