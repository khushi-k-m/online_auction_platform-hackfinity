from fastapi import APIRouter
from database import conn, cursor
from datetime import datetime

router = APIRouter()

@router.get("/all-items")
def all_items():
    cursor.execute("SELECT * FROM items")
    items = cursor.fetchall()
    return [{"id": r[0], "name": r[1], "description": r[2],
             "starting_price": r[3], "current_price": r[4], "end_time": r[5]}
            for r in items]

@router.post("/items")
def add_item(name: str, description: str, starting_price: float, end_time: str):
    cursor.execute(
        "INSERT INTO items (name, description, starting_price, current_price, end_time) VALUES (?, ?, ?, ?, ?)",
        (name, description, starting_price, starting_price, end_time)
    )
    conn.commit()
    return {"message": "Item added successfully"}

@router.get("/dashboard-stats")
def dashboard_stats():
    now = datetime.utcnow().isoformat()

    # ── stats cards ──────────────────────────────────────────
    cursor.execute("SELECT COUNT(*) FROM items WHERE end_time > ?", (now,))
    active_auctions = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM bids")
    total_bids = cursor.fetchone()[0]

    cursor.execute("SELECT COALESCE(SUM(amount), 0) FROM bids")
    total_revenue = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM users WHERE role = 'user'")
    total_users = cursor.fetchone()[0]

    # ── top auctions (by bid count) ──────────────────────────
    cursor.execute("""
        SELECT i.name, i.current_price, i.end_time,
               COUNT(b.id) as bid_count
        FROM items i
        LEFT JOIN bids b ON b.item_id = i.id
        GROUP BY i.id
        ORDER BY bid_count DESC
        LIMIT 5
    """)
    top_auctions = [
        {
            "name": r[0],
            "price": r[1],
            "status": "Live" if r[2] > now else "Ended",
            "bids": r[3]
        }
        for r in cursor.fetchall()
    ]

    # ── category distribution ────────────────────────────────
    # items table has no category col — derive from name keywords
    cursor.execute("SELECT name, current_price FROM items")
    all_items_rows = cursor.fetchall()

    cat_map: dict[str, int] = {}
    for row in all_items_rows:
        name = row[0].lower()
        if any(k in name for k in ['clock', 'watch']):
            cat = 'Timepieces'
        elif any(k in name for k in ['painting', 'sculpture']):
            cat = 'Art'
        elif any(k in name for k in ['coin', 'camera', 'radio', 'book']):
            cat = 'Collectibles'
        elif 'sword' in name:
            cat = 'Weapons'
        else:
            cat = 'Others'
        cat_map[cat] = cat_map.get(cat, 0) + 1

    total_items = len(all_items_rows) or 1
    colors = {'Timepieces': '#6366f1', 'Art': '#8b5cf6',
              'Collectibles': '#06b6d4', 'Weapons': '#10b981', 'Others': '#f59e0b'}
    category_data = [
        {"name": k, "value": round(v / total_items * 100), "color": colors.get(k, '#94a3b8')}
        for k, v in cat_map.items()
    ]

    # ── bid activity per item (area + bar charts) ────────────
    cursor.execute("""
        SELECT i.name, COUNT(b.id) as bid_count,
               COALESCE(SUM(b.amount), 0) as total_amount
        FROM items i
        LEFT JOIN bids b ON b.item_id = i.id
        GROUP BY i.id
        ORDER BY i.id
    """)
    bid_activity = [
        {"time": r[0][:12], "bids": r[1], "amount": r[2]}
        for r in cursor.fetchall()
    ]

    return {
        "stats": {
            "active_auctions": active_auctions,
            "total_bids": total_bids,
            "total_revenue": total_revenue,
            "total_users": total_users,
        },
        "top_auctions": top_auctions,
        "category_data": category_data,
        "bid_activity": bid_activity,
    }
