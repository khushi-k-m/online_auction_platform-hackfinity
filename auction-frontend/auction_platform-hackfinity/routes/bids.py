from fastapi import APIRouter
from database import conn, cursor
from datetime import datetime
from models import Bid

router = APIRouter()

@router.post("/bid")
def place_bid(bid: Bid):

    # 🔹 Get item from SQLite
    cursor.execute("SELECT * FROM items WHERE id = ?", (bid.item_id,))
    item = cursor.fetchone()

    if not item:
        return {"error": "Item not found"}

    # item structure (based on your table)
    # id, name, description, starting_price, current_price, end_time

    current_price = item[4]
    end_time = item[5]

    # 🔹 Convert time
    current_time = datetime.utcnow()
    end_time = datetime.fromisoformat(end_time)

    # 🔹 Check auction end
    if current_time >= end_time:
        return {"error": "Auction ended ⏱️"}

    # 🔹 Check bid amount
    if bid.amount <= current_price:
        return {"error": "Bid must be higher 💰"}

    # 🔹 Insert bid
    cursor.execute("""
        INSERT INTO bids (item_id, user_id, amount)
        VALUES (?, ?, ?)
    """, (bid.item_id, bid.user_id, bid.amount))

    # 🔹 Update item price
    cursor.execute("""
        UPDATE items
        SET current_price = ?
        WHERE id = ?
    """, (bid.amount, bid.item_id))

    conn.commit()

    return {"message": "Bid placed successfully 🚀"}