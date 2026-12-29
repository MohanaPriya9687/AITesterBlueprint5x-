a= 10

class person:

    b = 11 # Class variable, shared until an instance sets its own b

    def print_info(self):
        l = 10 #local variable
        print(self.b)
        print(a)
        print(l)

    def talk(self):
        print(self.b)
        #print(l)

info = person()
info.talk()
info.print_info()

