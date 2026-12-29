def mul_arg(*mohana_lists):

    for i in mohana_lists:
        print(i)
        
mul_arg(1,2,3,4,5,6,7,8,9,10)
mul_arg("mohana","QA","Admin","DevOps")
mul_arg("Hi")

def make_pizza(*toppings):
    print(toppings)

mohana = make_pizza("tomato", "capsicum")
yoga = make_pizza("cheese","corn","paneer","capsicm")
vinay = make_pizza("tomato")