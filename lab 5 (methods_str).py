#part4 str & proporties

class Employee:
    def __init__(self, name, employee_id, base_salary):
        self.name = name
        self.employee_id = employee_id
        self.base_salary = base_salary

    def calculate_pay(self):
        return self.base_salary

    def __str__(self):
        return f"{self.name} (ID: {self.employee_id}) — ${self.calculate_pay():,.2f}"


employee_one = Employee("Aisha Rahman", 1042, 4200.00)

print(employee_one)
print(f"Pay this month: ${employee_one.calculate_pay():,.2f}")

#self try

class Student:
    def __init__(self, name, student_id, gpa):
        self.name = name
        self.student_id = student_id
        self.gpa = gpa

    def __str__(self):
        return f"{self.name} (ID: {self.student_id}) — GPA: {self.gpa:.2f}"

student_one = Student("John Doe", 12345, 3.75)
student_two = Student("Jane Smith", 67890, 3.91)

print(student_one)
print(student_two)
print(f"{student_one.name}'s GPA: {student_one.gpa:.2f}")
print(f"{student_two.name}'s GPA: {student_two.gpa:.2f}")