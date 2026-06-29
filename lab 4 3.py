#5. validation functions
#def validate_code(code):
#    if not code.startswith("P"):
#        raise ValueError(f"Code must start with 'P': '{code}'")

#def validate_price(price):
#    if price <= 0:
#        raise ValueError(f"Price must be positive. Got: {price}")

#def validate_stock(stock):
#    if stock < 0:
#        raise ValueError(f"Stock cannot be negative. Got: {stock}")
    
#6. validation pipelines
def validate_product(product):
    validate_code(product["code"])
    validate_price(product["price"])
    validate_stock(product["stock"])


test_records = [
    {"code": "P001", "name": "Industrial Pump",  "price": 1299.00, "stock":  47},
    {"code": "P002", "name": "Control Valve",    "price": -349.99, "stock": 120},
    {"code": "X999", "name": "Unknown Part",     "price":   99.00, "stock":   5},
    {"code": "P004", "name": "Pressure Gauge",   "price":   89.50, "stock": -10},
]

valid_products = []

for record in test_records:
    try:
        validate_product(record)
        valid_products.append(record)
        print(f"PASS  {record['code']}")
    except ValueError as e:
        print(f"FAIL  {record['code']}: {e}")

print(f"{len(valid_products)} of {len(test_records)} records passed")