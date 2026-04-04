from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import items, bids, users

app = FastAPI()

# 🔥 CORS (VERY IMPORTANT for frontend connection)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # allow all (for hackathon)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 🔹 Include routes
app.include_router(items.router)
app.include_router(bids.router)
app.include_router(users.router)

# 🔹 Home route
@app.get("/")
def home():
    return {"message": "Auction Backend Running 🚀"}