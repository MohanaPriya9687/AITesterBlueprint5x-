class APIBase:
    def api_auth(self):
        print("Authentication API")

class DBBase:
    def db_connect(self):
        print("connecting to DB")

class TestHybrid(APIBase,DBBase):
    def run(self):
        self.api_auth()
        self.db_connect()
        print("Test case Running...")

tc1 = TestHybrid()
tc1.run()