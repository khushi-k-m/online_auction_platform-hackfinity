import sqlite3

# 🔹 Connect to DB
conn = sqlite3.connect("auction.db", check_same_thread=False)
cursor = conn.cursor()

# 🔹 Create tables
cursor.execute("""
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    description TEXT,
    starting_price REAL,
    current_price REAL,
    end_time TEXT
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS bids (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER,
    user_id INTEGER,
    amount REAL
)
""")

# 🔹 INSERT SAMPLE DATA (only if empty)
cursor.execute("SELECT COUNT(*) FROM items")
count = cursor.fetchone()[0]

if count == 0:
    cursor.executemany("""
    INSERT INTO items (name, description, starting_price, current_price, end_time)
    VALUES (?, ?, ?, ?, ?)
    """, [
        ('Antique Clock', 'Vintage wall clock', 4000, 4000, '2026-04-05T16:00:00'),
        ('Old Coin Collection', 'Rare coins', 3000, 3000, '2026-04-05T17:00:00'),
        ('Vintage Camera', 'Old camera', 6000, 6000, '2026-04-05T18:00:00'),
        ('Royal Painting', 'Ancient royal art', 8000, 8000, '2026-04-05T19:00:00'),
        ('Antique Vase', 'Rare old vase', 5000, 5000, '2026-04-05T20:00:00'),
        ('Old Sword', 'Historic weapon', 9000, 9000, '2026-04-05T21:00:00'),
        ('Vintage Radio', 'Old music radio', 3500, 3500, '2026-04-05T22:00:00'),
        ('Ancient Sculpture', 'Stone sculpture', 7000, 7000, '2026-04-05T23:00:00'),
        ('Rare Book', 'Ancient manuscript', 4500, 4500, '2026-04-06T00:00:00'),
        ('Classic Watch', 'Luxury vintage watch', 10000, 10000, '2026-04-06T01:00:00')
    ])

# 🔹 Save changes
conn.commit()