class GrandFather:

       def oldHome(self):
        print("Hi Home")

class father(GrandFather):

        def bhk2(self):
            print("father")

class son(father):

        def bhk3(self):
            print("3BHK")

s = son()
s.oldHome()
s.bhk2()
s.bhk3()



    