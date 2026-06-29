invoice_amounts = [1200, 450, 8900, 320, 5500]

for amount in invoice_amounts:
    if amount < 500:
        continue

    print(f"Invoice Amount: ${amount:,.2f}")