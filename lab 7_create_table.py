#lab 7
import sqlite3

connection = sqlite3.connect("enterprise.db")
cursor = connection.cursor()

#create suppliers and products tables
#cursor.execute("""
#    CREATE TABLE IF NOT EXISTS suppliers (
#        supplier_id INTEGER PRIMARY KEY,
#        name TEXT NOT NULL,
#        contact_email TEXT
#    )
#""")

#cursor.execute("""
#    CREATE TABLE IF NOT EXISTS products (
#        product_id INTEGER PRIMARY KEY,
#        name TEXT NOT NULL,
#       stock_qty INTEGER NOT NULL,
#        supplier_id INTEGER,
#        FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id)
#    )
#""")

#Add data to suppliers table
#cursor.execute(
#    "INSERT INTO suppliers (name, contact_email) VALUES (?, ?)",
#    ("Global Parts Ltd", "sales@globalparts.com")
#)

#cursor.execute(
#    "INSERT INTO suppliers (name, contact_email) VALUES (?, ?)",
#    ("Northwind Supplies", "info@northwind.com")
#)

#Add data to product table
#cursor.execute(
#    "INSERT INTO products (name, unit_price, stock_qty, supplier_id) VALUES (?, ?, ?, ?)",
#    ("Industrial Pump", 1299.00, 47, 1)
#)
#cursor.execute(
#    "INSERT INTO products (name, unit_price, stock_qty, supplier_id) VALUES (?, ?, ?, ?)",
#    ("Steel Bracket", 8.50, 500, 1)
#)
#cursor.execute(
#    "INSERT INTO products (name, unit_price, stock_qty, supplier_id) VALUES (?, ?, ?, ?)",
#    ("Hydraulic Valve", 245.00, 120, 2)
#)

#Add more data to product table (self try)
#cursor.execute(
#    "INSERT INTO products (name, unit_price, stock_qty, supplier_id) VALUES (?, ?, ?, ?)",
#    ("Electric Motor", 550.00, 35, 2)
#)

#cursor.execute("SELECT * FROM products")

#for row in cursor.fetchall():
#    print(row)
    
#cursor.execute(
#    "SELECT name, unit_price FROM products WHERE unit_price > ? ORDER BY unit_price DESC",
#    (100,)
#)

#for row in cursor.fetchall():
#    print(row)

#cursor.execute(
#    "UPDATE products SET stock_qty = ? WHERE product_id = ?",
#    (40, 1)
#)

#select products with stock quantity less than 50 (self try)
#cursor.execute(
#    "SELECT * FROM products WHERE stock_qty < ?",
#    (50,)
#)

#for row in cursor.fetchall():
#    print(row)
    
#cursor.execute("SELECT name, unit_price, supplier_id FROM products")

#for row in cursor.fetchall():
#    print(row)

#cursor.execute("""
#    SELECT products.name, products.unit_price, suppliers.name
#    FROM products
#    JOIN suppliers ON products.supplier_id = suppliers.supplier_id
#""")

#for row in cursor.fetchall():
#    print(row)
    
#cursor.execute("DELETE FROM products WHERE product_id = ?", (8,))

#cursor.execute("DELETE FROM suppliers WHERE supplier_id = ?", (7,))

#cursor.execute("""
#    CREATE VIEW IF NOT EXISTS product_supplier_view AS
#    SELECT products.name AS product_name,
#           products.unit_price,
#           suppliers.name AS supplier_name
#    FROM products
#    JOIN suppliers ON products.supplier_id = suppliers.supplier_id
#""")

#connection.commit()

#sqlalchemy ORM implementation
from typing import Optional
from sqlalchemy import ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Supplier(Base):
    __tablename__ = "suppliers"

    supplier_id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    contact_email: Mapped[Optional[str]]


class Product(Base):
    __tablename__ = "products"

    product_id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    unit_price: Mapped[float]
    stock_qty: Mapped[int]
    supplier_id: Mapped[int]
    
from sqlalchemy import create_engine

engine = create_engine("sqlite:///enterprise_orm.db")
Base.metadata.create_all(engine)