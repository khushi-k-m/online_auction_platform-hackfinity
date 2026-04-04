from pydantic import BaseModel

class Bid(BaseModel):
    item_id: int
    user_id: int
    amount: float

class RegisterModel(BaseModel):
    name: str
    email: str
    password: str
    confirm_password: str
    role: str  # 'admin' or 'user'

class LoginModel(BaseModel):
    email: str
    password: str
    role: str  # 'admin' or 'user'
