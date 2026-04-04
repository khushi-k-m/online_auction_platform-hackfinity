from fastapi import APIRouter
from database import conn, cursor

router = APIRouter()

# 🔥 Get all auction items
@router.get("/all-items")
def all_items():
    cursor.execute("SELECT * FROM items")
    items = cursor.fetchall()

    result = []

    for item in items:
        result.append({
            "id": item[0],
            "name": item[1],
            "description": item[2],
            "starting_price": item[3],
            "current_price": item[4],
            "end_time": item[5]
        })

    return result
# 🔥 Add new antique item
@router.post("/items")
def add_item(name: str, description: str, starting_price: float, end_time: str):

    cursor.execute(
        "INSERT INTO items (name, description, starting_price, current_price, end_time) VALUES (?, ?, ?, ?, ?)",
        (name, description, starting_price, starting_price, end_time)
    )

    

    conn.commit()

    

    return {"message": "Item added successfully"}