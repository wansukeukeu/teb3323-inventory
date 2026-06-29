#def safe_divide(a, b):
#    try:
#        return a / b
#    except ZeroDivisionError:
#        print("Cannot divide by zero")
#        return 0

#print(safe_divide(10, 2))
#print(safe_divide(10, 0))

#---------------------------------------------
#4. custom exceptions

class ProductError(Exception):
    pass

class InvalidCodeError(ProductError):
    pass

class NegativePriceError(ProductError):
    pass


def check_code(code):
    if not code.startswith("P"):
        raise InvalidCodeError(f"Code must start with 'P': '{code}'")

def check_price(price):
    if price < 0:
        raise NegativePriceError(f"Price cannot be negative: {price}")


try:
    check_code("X001")
except InvalidCodeError as e:
    print(f"Code error: {e}")

try:
    check_price(-50)
except NegativePriceError as e:
    print(f"Price error: {e}")