class Mobile_Phone:
    model = "CF120"

    # default constructor
    def __init__(self):
        print("I will be called, when thr object is created")

    def talk(self):
        print("Talk")

iphone = Mobile_Phone()
iphone.talk()