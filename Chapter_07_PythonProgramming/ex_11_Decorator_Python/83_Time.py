import time

def time_decor(func):
    def wrapper():
        start_time = time.time()
        func()
        end_time = time.time()
        print("Total time is ", end_time-start_time)
    return wrapper

def print_logs(func):
    def wrapper():
        print("start the logs")
        func()
        print("End the logs")
    return wrapper

@print_logs
@time_decor
def test_ui_1():

    print("Add a function, time taken by this function 1")
    time.sleep(2)

def test_ui_2():
    print("Add a function, time taken by this function 2")
    time.sleep(5)

#with decor
test_ui_1()

print("-----------")

#without decor
test_ui_2()