from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import Column, Integer, String, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from transformers import T5ForConditionalGeneration, T5Tokenizer

# ---------------- Database Setup ---------------- #
DATABASE_URL = "sqlite:///./users.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

# User model
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    password = Column(String)
    xp = Column(Integer, default=0)

Base.metadata.create_all(bind=engine)

# ---------------- FastAPI Setup ---------------- #
app = FastAPI()

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- Pydantic Schemas ---------------- #
class UserSignup(BaseModel):
    username: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class TextRequest(BaseModel):
    username: str
    text: str

# ---------------- Load T5 Model ---------------- #
model_name = "t5-small"
tokenizer = T5Tokenizer.from_pretrained(model_name)
model = T5ForConditionalGeneration.from_pretrained(model_name)

# ---------------- Auth Endpoints ---------------- #
@app.post("/signup")
def signup(user: UserSignup):
    db = SessionLocal()
    existing_user = db.query(User).filter(User.username == user.username).first()
    if existing_user:
        db.close()
        raise HTTPException(status_code=400, detail="Username already exists")
    new_user = User(username=user.username, password=user.password)
    db.add(new_user)
    db.commit()
    db.close()
    return {"message": "User created successfully"}

@app.post("/login")
def login(user: UserLogin):
    db = SessionLocal()
    db_user = db.query(User).filter(User.username == user.username).first()
    db.close()
    if not db_user or db_user.password != user.password:
        raise HTTPException(status_code=400, detail="Invalid username or password")
    return {"message": "Login successful"}

# ---------------- Summarize Endpoint ---------------- #
@app.post("/summarize")
def summarize(request: TextRequest):
    db = SessionLocal()
    db_user = db.query(User).filter(User.username == request.username).first()

    # If user doesn't exist, create automatically
    if not db_user:
        db_user = User(username=request.username, password="")
        db.add(db_user)
        db.commit()
        db.refresh(db_user)

    # If text is empty, just update XP and return empty summary
    if not request.text.strip():
        db_user.xp += 5
        db.commit()
        xp = db_user.xp
        db.close()
        return {"summary": "", "xp": xp}

    # T5 summarization
    input_text = "summarize: " + request.text
    inputs = tokenizer.encode(
        input_text, return_tensors="pt", max_length=512, truncation=True
    )
    outputs = model.generate(
        inputs,
        max_length=150,
        min_length=30,
        length_penalty=2.0,
        num_beams=4,
        early_stopping=True,
    )
    summary = tokenizer.decode(outputs[0], skip_special_tokens=True)

    # Add XP
    db_user.xp += 5
    db.commit()
    xp = db_user.xp
    db.close()

    return {"summary": summary, "xp": xp}

# ---------------- Leaderboard Endpoint ---------------- #
@app.get("/leaderboard")
def leaderboard():
    db = SessionLocal()
    users = db.query(User).order_by(User.xp.desc()).all()
    db.close()
    return {"leaderboard": [{"username": u.username, "xp": u.xp} for u in users]}

@app.get("/stats/{username}")
def stats(username: str):
    db = SessionLocal()
    user = db.query(User).filter(User.username == username).first()
    if not user:
        db.close()
        raise HTTPException(status_code=404, detail="User not found")
    
    # Example stats structure
    stats_data = {
        "username": user.username,
        "xp": user.xp,
        "level": calculate_level(user.xp),
        "time_spent_seconds": user.time_spent if hasattr(user, 'time_spent') else 0, 
        "articles_read": user.articles_read if hasattr(user, 'articles_read') else 0
    }
    db.close()
    return stats_data

# Helper function for level calculation
def calculate_level(xp):
    if xp < 10: return 1
    if xp < 30: return 2
    if xp < 60: return 3
    if xp < 100: return 4
    return 5
