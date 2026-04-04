from pydantic import BaseModel

class Bid(BaseModel):
    item_id: int
    user_id: int
    amount: float