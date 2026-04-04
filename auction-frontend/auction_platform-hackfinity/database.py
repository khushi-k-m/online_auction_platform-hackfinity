import sqlite3

conn = sqlite3.connect("auction.db", check_same_thread=False)
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS users (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    name     TEXT    NOT NULL,
    email    TEXT    NOT NULL UNIQUE,
    password TEXT    NOT NULL DEFAULT '',
    role     TEXT    NOT NULL DEFAULT 'user'
)
""")

# Migration: add missing columns if upgrading from old schema
existing_cols = [r[1] for r in cursor.execute("PRAGMA table_info(users)").fetchall()]
if 'password' not in existing_cols:
    cursor.execute("ALTER TABLE users ADD COLUMN password TEXT NOT NULL DEFAULT ''")
if 'role' not in existing_cols:
    cursor.execute("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'")

cursor.execute("""
CREATE TABLE IF NOT EXISTS items (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT,
    description    TEXT,
    starting_price REAL,
    current_price  REAL,
    end_time       TEXT
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS bids (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id  INTEGER,
    user_id  INTEGER,
    amount   REAL
)
""")

# Seed items
cursor.execute("SELECT COUNT(*) FROM items")
if cursor.fetchone()[0] == 0:
    cursor.executemany("""
    INSERT INTO items (name, description, starting_price, current_price, end_time)
    VALUES (?, ?, ?, ?, ?)
    """, [
        ('Antique Clock',      'Vintage wall clock',    4000,  4000,  '2026-04-05T16:00:00'),
        ('Old Coin Collection','Rare coins',             3000,  3000,  '2026-04-05T17:00:00'),
        ('Vintage Camera',     'Old camera',             6000,  6000,  '2026-04-05T18:00:00'),
        ('Royal Painting',     'Ancient royal art',      8000,  8000,  '2026-04-05T19:00:00'),
        ('Antique Vase',       'Rare old vase',          5000,  5000,  '2026-04-05T20:00:00'),
        ('Old Sword',          'Historic weapon',        9000,  9000,  '2026-04-05T21:00:00'),
        ('Vintage Radio',      'Old music radio',        3500,  3500,  '2026-04-05T22:00:00'),
        ('Ancient Sculpture',  'Stone sculpture',        7000,  7000,  '2026-04-05T23:00:00'),
        ('Rare Book',          'Ancient manuscript',     4500,  4500,  '2026-04-06T00:00:00'),
        ('Classic Watch',      'Luxury vintage watch',  10000, 10000, '2026-04-06T01:00:00'),
    ])

# Seed default admin — always ensure correct password
import hashlib
hashed_admin = hashlib.sha256("admin123".encode()).hexdigest()
cursor.execute("SELECT id FROM users WHERE email = 'admin@bidvault.com'")
existing_admin = cursor.fetchone()
if existing_admin:
    cursor.execute("UPDATE users SET password = ?, role = 'admin' WHERE email = 'admin@bidvault.com'", (hashed_admin,))
else:
    cursor.execute(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        ("Admin", "admin@bidvault.com", hashed_admin, "admin")
    )

conn.commit()
