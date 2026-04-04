from fastapi import APIRouter
from database import conn, cursor
from models import RegisterModel, LoginModel
import hashlib, secrets, re

router = APIRouter()

def hash_pw(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def make_token() -> str:
    return secrets.token_hex(32)

# ── Register ──────────────────────────────────────────────────
@router.post("/register")
def register(data: RegisterModel):
    # Validate email format
    if not re.match(r"^[\w\.-]+@[\w\.-]+\.\w+$", data.email):
        return {"error": "Invalid email format"}

    # Validate password match
    if data.password != data.confirm_password:
        return {"error": "Passwords do not match"}

    if len(data.password) < 6:
        return {"error": "Password must be at least 6 characters"}

    # Validate role
    if data.role not in ("admin", "user"):
        return {"error": "Role must be 'admin' or 'user'"}

    # Check duplicate email
    cursor.execute("SELECT id FROM users WHERE email = ?", (data.email,))
    if cursor.fetchone():
        return {"error": "Email already registered"}

    hashed = hash_pw(data.password)
    cursor.execute(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        (data.name.strip(), data.email.lower(), hashed, data.role)
    )
    conn.commit()

    cursor.execute("SELECT id, name, email, role FROM users WHERE email = ?", (data.email,))
    user = cursor.fetchone()
    token = make_token()

    return {
        "message": "Registration successful",
        "token": token,
        "user": {"id": user[0], "name": user[1], "email": user[2], "role": user[3]}
    }

# ── Login ─────────────────────────────────────────────────────
@router.post("/login")
def login(data: LoginModel):
    if data.role not in ("admin", "user"):
        return {"error": "Role must be 'admin' or 'user'"}

    cursor.execute(
        "SELECT id, name, email, password, role FROM users WHERE email = ?",
        (data.email.lower(),)
    )
    user = cursor.fetchone()

    if not user:
        return {"error": "Invalid credentials"}

    if user[3] != hash_pw(data.password):
        return {"error": "Invalid credentials"}

    # Role mismatch
    if user[4] != data.role:
        return {"error": f"This account is not registered as {data.role}"}

    token = make_token()

    return {
        "message": "Login successful",
        "token": token,
        "user": {"id": user[0], "name": user[1], "email": user[2], "role": user[4]}
    }

# ── Get all users (admin use) ─────────────────────────────────
@router.get("/users")
def get_users():
    cursor.execute("SELECT id, name, email, role FROM users")
    rows = cursor.fetchall()
    return [{"id": r[0], "name": r[1], "email": r[2], "role": r[3]} for r in rows]
