#part3 defining class & object

#class Employee:
#    def __init__(self, name, employee_id, base_salary):
#        self.name = name
#        self.employee_id = employee_id
#        self.base_salary = base_salary


#employee_one = Employee("Aisha Rahman", 1042, 4200.00)
#employee_two = Employee("Daniel Lee", 2078, 3600.00)

#print(employee_one.name)
#print(employee_one.base_salary)
#print(employee_two.name)
#print(employee_two.base_salary)

#self try

class Student:
    def __init__(self, name, student_id, gpa):
        self.name = name
        self.student_id = student_id
        self.gpa = gpa

student_one = Student("John Doe", 12345, 3.75)
student_two = Student("Jane Smith", 67890, 3.91)

print(student_one.name)
print(student_one.gpa)
print(student_two.name)
print(student_two.gpa)