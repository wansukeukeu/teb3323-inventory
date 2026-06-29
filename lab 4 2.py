#raising exception & custom exception tiy p2
class BudgetExceedError(ValueError):
    pass

def approve_purchase(amount, budget):
    if amount > budget:
        raise BudgetExceedError(
            f"Amount {amount} exceeds the budget of {budget}."
        )      
try:
    approve_purchase(150, 100)
except BudgetExceedError as error:
    print(error)