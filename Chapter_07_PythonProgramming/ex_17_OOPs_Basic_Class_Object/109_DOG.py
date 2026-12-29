class Dog: 
    #Attribute
    name=None
    breed = None
    height = None
    weight = None

    #Behavior
    def bark(self):
        print("Barking")
        # print(name)
        print(self.name)

    def talk(self):
        print("Walking")
        
print("Outside ?")
chow = Dog()
