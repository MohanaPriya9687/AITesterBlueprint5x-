class BaseTest:
    
    driver = "Chrome"
    def setup(self):
        print("Base test setupis ready")


class LoginTest(BaseTest):

    def run(self):
        self.setup()
        print("Running TestCases...")

t = LoginTest()
t.run()


