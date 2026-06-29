#order_total = 15000

#if order_total >= 50000:
#    approval = "Director approval required"
#elif order_total >= 10000:
#    approval = "Manager approval required"
#elif order_total >= 1000:
#    approval = "Supervisor approval required"
#else:
#    approval = "Auto-approved"

#print(f"Order total : ${order_total:,}")
#print(f"Status      : {approval}")

years_of_service = float(input("Enter years of service: "))

if years_of_service < 1:
    leave_days = 8
elif years_of_service <= 3:
    leave_days = 12
else:
    leave_days = 16

print(f"Years of Service : {years_of_service}")
print(f"Annual Leave     : {leave_days} days")