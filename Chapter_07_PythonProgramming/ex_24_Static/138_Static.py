class ExcelReader:

    @staticmethod
    def readExcel():
        print("Reading Excel")

class MYSQLDBConnection:

    @staticmethod
    def readMySQLFile():
        print("Reading from MYSQL")

class TC1:
    def run(self):
        ExcelReader.readExcel()
        MYSQLDBConnection.readMySQLFile()
        print("End of the TC1")

class TC2:

    def runTC(self):
        ExcelReader.readExcel()
        MYSQLDBConnection.readMySQLFile()
        print("Hi")

t1 = TC1()
t2 = TC2()
t1.run()
t2.runTC()

