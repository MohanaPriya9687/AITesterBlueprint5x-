def before_after_ui_test(func):
    def wrapper():
        print("Before the UI test")
        func()
        print("After the UI test")
    return wrapper

@before_after_ui_test
def test_ui():
    print("==>>>> This is my UI test Execution")

test_ui()