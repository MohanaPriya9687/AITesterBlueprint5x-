class Dog:
    name = None
    breed  = None
    height = None
    Weight = None

#PC - Parameter constructor
    def __init__(self, nameGiven, breedGiven):
        print("PC")
        self.name = nameGiven
        self.breed = breedGiven

    def bark(self):
        print("Barking! - >" , self.name)

    def talk(self):
        print("talking")

chow = Dog("Chow", "mastiff")
chow.bark()

chow = Dog("rancho", "desi")
chow.bark()
    