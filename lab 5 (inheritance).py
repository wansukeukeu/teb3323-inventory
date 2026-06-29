#part5 inheritance

class Employee:
    def __init__(self, name, employee_id, base_salary):
        self.name = name
        self.employee_id = employee_id
        self.base_salary = base_salary

    def calculate_pay(self):
        return self.base_salary

    def __str__(self):
        return f"{self.name} (ID: {self.employee_id}) — ${self.calculate_pay():,.2f}"

class SalariedEmployee(Employee):
    def __init__(self, name, employee_id, base_salary, bonus):
        super().__init__(name, employee_id, base_salary)
        self.bonus = bonus

    def calculate_pay(self):
        return self.base_salary + self.bonus


manager = SalariedEmployee("Aisha Rahman", 1042, 4200.00, 500.00)

print(manager)
print(f"Pay this month: ${manager.calculate_pay():,.2f}")

#self try

class Bird:
    def __init__(self, name):
        self.name = name
        self.can_fly = True

class Penguin(Bird):
    def __init__(self, name):
        super().__init__(name)
        self.can_fly = False

bird = Bird("Eagle")
penguin = Penguin("Pingu")

print("-------------")
print(bird.can_fly)
print(penguin.can_fly)

