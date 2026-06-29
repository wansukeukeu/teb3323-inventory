#def format_employee(name, department, salary):
#   """Return a formatted one-line employee record."""
#    return f"{name:<20} {department:<15} ${salary:>10,.2f}"


#print(format_employee("Alice Chen", "Finance", 75000))
#print(format_employee("Bob Tan", "HR", 62000))

def get_approval_level(total):
    if total < 5000:
        return "Auto"
    elif total < 20000:
        return "Supervisor"
    else:
        return "Director"

print(f"Total: 3000, Approval: {get_approval_level(3000)}")
print(f"Total: 10000, Approval: {get_approval_level(10000)}")
print(f"Total: 25000, Approval: {get_approval_level(25000)}")