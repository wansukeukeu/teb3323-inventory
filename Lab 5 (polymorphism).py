#part6 polymorphism & abstract class

from abc import ABC, abstractmethod

class Employee(ABC):
    def __init__(self, name, employee_id, base_salary):
        self.name = name
        self.employee_id = employee_id
        self.base_salary = base_salary

    @abstractmethod
    def calculate_pay(self):
        pass

    def __str__(self):
        
        return f"{self.name} (ID: {self.employee_id}) — ${self.calculate_pay():,.2f}"

class SalariedEmployee(Employee):
    def __init__(self, name, employee_id, base_salary, bonus):
        super().__init__(name, employee_id, base_salary)
        self.bonus = bonus

    def calculate_pay(self):
        return self.base_salary + self.bonus


class HourlyEmployee(Employee):
    def __init__(self, name, employee_id, hourly_rate, hours_worked):
        super().__init__(name, employee_id, base_salary=0)
        self.hourly_rate = hourly_rate
        self.hours_worked = hours_worked

    def calculate_pay(self):
        return self.hourly_rate * self.hours_worked

hourly_employee = HourlyEmployee("John Doe", 54321, 20.00, 40)
    
employees = [
    SalariedEmployee("Aisha Rahman", 1042, 4200.00, 500.00),
    HourlyEmployee("Daniel Lee", 2078, 22.50, 160),
]

for employee in employees:
    print(f"{employee.name}: ${employee.calculate_pay():,.2f}")