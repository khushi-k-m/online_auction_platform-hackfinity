from fastapi import APIRouter
from database import conn, cursor

router = APIRouter()

@router.post("/users")
def create_user(name: str, email: str):

    cursor.execute(
        "INSERT INTO users (name, email) VALUES (?, ?)",
        (name, email)
    )

    conn.commit()

    return {"message": "User created"}