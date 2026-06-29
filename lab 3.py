#part1
#list and indexing
#products = ["Industrial Pump", "Flow Valve", "Pressure Gauge", "Filter Unit", "Compressor"]

#print(products[0])
#print(products[-1])
#print(products[1:4])
#print(len(products))

#common list method 
#products = ["Industrial Pump", "Flow Valve", "Pressure Gauge"]

#products.append("Compressor")
#products.insert(1, "Filter Unit")
#products.remove("Pressure Gauge")
#last = products.pop()

#print(products)
#print(f"Popped: {last}")
#print(f"Count: {len(products)}")

#Excercise
#5 order list
#purchase_orders = ["PO-1001", "PO-1002", "PO-1003", "PO-1004", "PO-1005"]

# Insert a new order at index 2
#purchase_orders.insert(2, "PO-1006")

# Remove the last item using pop()
#purchase_orders.pop()

# Print the final list and count
#print(f"Purchase Orders: {purchase_orders}")
#print(f"Remaining Count: {len(purchase_orders)}")

#part2
#dictionary basics
#employee = {
#    "id": 1042,
#    "name": "Alice Chen",
#    "department": "Finance",
#    "salary": 75000.00,
#    "active": True,
#}

#print(employee["name"])
#print(employee.get("department"))
#print(employee.get("phone", "Not on record"))
#print("id" in employee)

#part4
#filtering with list comprehensions
#employees = [
#    {"id": 1042, "name": "Alice Chen",  "department": "Finance", "salary": 75000},
#    {"id": 1043, "name": "Bob Malik",   "department": "IT",      "salary": 82000},
#    {"id": 1044, "name": "Carol Yap",   "department": "Finance", "salary": 69000},
#    {"id": 1045, "name": "Dana Lee",    "department": "HR",      "salary": 71000},
#]

#finance      = [e for e in employees if e["department"] == "Finance"]
#high_earners = [e for e in employees if e["salary"] >= 75000]
#names        = [e["name"] for e in employees]

#print(f"Finance: {[e['name'] for e in finance]}")
#print(f"High earners: {[e['name'] for e in high_earners]}")
#print(f"All names: {names}")

#exercise
employees = [
    {"id": 1042, "name": "Alice Chen",  "department": "Finance", "salary": 75000},
    {"id": 1043, "name": "Bob Malik",   "department": "IT",      "salary": 82000},
    {"id": 1044, "name": "Carol Yap",   "department": "Finance", "salary": 69000},
    {"id": 1045, "name": "Dana Lee",    "department": "HR",      "salary": 71000},
]

# Filter employees with salary above 75,000
filtered_employees = [e for e in employees if e["salary"] > 75000]

# Sort alphabetically by employee name
filtered_employees.sort(key=lambda e: e["name"])

# Print name and salary of each filtered employee using f-string formatting
for employee in filtered_employees:
    print(f"{employee['name']} - ${employee['salary']:,.2f}")