import csv
import os

FILE_NAME = "inventory.csv"

inventory = []

#creating a new inventory file if it doesn't exist
def create_inventory():
    try:
        with open(FILE_NAME, mode='w', newline='') as file:
            writer = csv.writer(file)
            writer.writerow(["product_id", "product_name", "unit_price", "stock_quantity"])
            print(f"New inventory file created successfully: {FILE_NAME}")
            
        load_inventory()
        
    except Exception as e:
        print(f"Error creating inventory file: {e}")
        exit()
        
#loading the inventory from the CSV file
def load_inventory():
    global inventory
    inventory = []
    
    try:
        with open(FILE_NAME, mode='r') as file:
            reader = csv.DictReader(file)
            for row in reader:
                row['unit_price'] = float(row['unit_price'])
                row['stock_quantity'] = int(row['stock_quantity'])
                inventory.append(row)
                
    except FileNotFoundError:
        print(f"Inventory file not found: {FILE_NAME}. Need to create a new one.")
        choice = input("Do you want to create a new inventory file? (y/n): ")
        if choice.lower() == 'y':
            create_inventory()
        else:
            print("Exiting the program.")
            exit()
            
#saving the inventory to the available CSV file
def save_inventory():
    try:
        with open(FILE_NAME, mode='w', newline='') as file:
            
            writer = csv.DictWriter(file, fieldnames=["product_id", "product_name", "unit_price", "stock_quantity"])
            writer.writeheader()
            
            for item in inventory:
                writer.writerow(item)
                
    except Exception as e:
        print(f"Error saving inventory file: {e}")
        exit()
        
#system startup function to check if the inventory file exists and load or create it accordingly       
def startup():
    if os.path.exists(FILE_NAME):
        choice = input(f"Inventory file exists: {FILE_NAME}. \n(1) Load existing inventory \nor \n(2) Create new inventory? \n(1/2): ")
        
        if choice == '1':
            load_inventory()
            
        elif choice == '2':
            create_inventory()
            load_inventory()
            
        else: 
            print("Invalid choice. Exiting the program.")
            startup()
            
    else:
        print(f"Inventory file does not exist: {FILE_NAME}. Creating a new inventory file.")
        create_inventory()
        
#adding a new product to the inventory file and checking valid data and input
def add_product():
    product_id = input("Enter product ID: ")
    
    for product in inventory:
        if product['product_id'] == product_id:
            print("Product ID already exists. Please enter a unique ID.")
            return
    
    product_name = input("Enter product name: ")
    
    try: 
        unit_price = float(input("Enter unit price: "))
        stock_quantity = int(input("Enter stock quantity: "))
        
        if unit_price < 0 or stock_quantity < 0:
            print("Unit price and stock quantity must be a non-negative.")
            return
        
    except ValueError:
        print("Invalid input for unit price. Please enter a valid number.")
        return
    
    product = {
        "product_id": product_id,
        "product_name": product_name,
        "unit_price": unit_price,
        "stock_quantity": stock_quantity
    }
    inventory.append(product)
    print("Product added successfully in the inventory.\n")

#viewing the products in the inventory file
def view_products():
    if not inventory:
        print("No products in the inventory.\n")
        return
    
    print("\n----Products in Inventory----")
    
    for product in inventory:
        print(f"ID: {product['product_id']}, Name: {product['product_name']}, Price: {product['unit_price']}, Stock: {product['stock_quantity']}")
        print("-----------------------------")
        
#searching for specific product by using ID or name
def search_product():
    keyword = input("Enter product ID or name to search: ")
    
    found = False
    
    for product in inventory:
        if product['product_id'].lower() == keyword.lower() or product['product_name'].lower() == keyword.lower():
            print(f"ID: {product['product_id']}, Name: {product['product_name']}, Price: {product['unit_price']}, Stock: {product['stock_quantity']}")
            found = True
    
    if not found:
        print("Product not found in the inventory.\n")

#adjusting the stock quantity of a specific product by using ID
def adjust_stock(): 
    product_id = input("Enter product ID to adjust stock: ")
    
    for product in inventory:
        if product['product_id'].lower() == product_id.lower():
            try:
                adjustment = int(input("Enter stock adjustment (positive to increase, negative to decrease): "))
                new_stock = product['stock_quantity'] + adjustment
                
                if new_stock < 0:
                    print("Stock quantity cannot be negative. Adjustment not applied.")
                    return
                
                product['stock_quantity'] = new_stock
                print(f"Stock adjusted successfully. New stock quantity: {new_stock}\n")
                return
            
            except ValueError:
                print("Invalid input for stock adjustment. Please enter a valid integer.")
                return
    else:
        print("Product ID not found in the inventory.\n")
            
#main menu function of system with options display
def main_menu():
    while True:
        print("\n----Inventory Management System----")
        print("1. Add Product")
        print("2. View Products")
        print("3. Search Product")
        print("4. Adjust Stock")
        print("5. Save and Exit")
        print("-----------------------------------\n")
        
        choice = input("Enter your choice (1-5): ")
        
        if choice == '1':
            add_product()
            
        elif choice == '2':
            view_products()
            
        elif choice == '3':
            search_product()
            
        elif choice == '4':
            adjust_stock()
            
        elif choice == '5':
            save_inventory()
            print("Inventory saved successfully. Exiting the program.")
            break
            
        else:
            print("Invalid choice. Please enter a number between 1 and 5.")
            
startup()
main_menu()            