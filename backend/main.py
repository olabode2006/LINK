import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from openai import OpenAI

load_dotenv()

app = FastAPI()

# Lets your React app (running on port 5173) call this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = OpenAI()  # reads OPENAI_API_KEY from the environment
MODEL = os.getenv("OPENAI_MODEL", "gpt-5")

INSTRUCTIONS = """You are a patient, encouraging tutor helping a student practice.
You will be given text from a textbook chapter. Using ONLY that text:
1. Start with a short "Key ideas" section of 3 to 5 bullet points.
2. Then write the requested number of practice questions, mixing easy and harder ones.
3. After each question, give the answer and a short, plain-language explanation
   of why it is correct, as if explaining to a student who is struggling.
If the text is not educational content, say so briefly instead of inventing material.
Format your reply in Markdown."""


class PracticeRequest(BaseModel):
    chapter_text: str = Field(min_length=50, max_length=15000)
    num_questions: int = Field(default=5, ge=1, le=10)


@app.get("/")
def read_root():
    return {"message": "Link backend is running"}


@app.post("/practice")
def generate_practice(req: PracticeRequest):
    try:
        response = client.responses.create(
            model=MODEL,
            instructions=INSTRUCTIONS,
            input=f"Write {req.num_questions} practice questions.\n\nChapter text:\n{req.chapter_text}",
        )
    except Exception as e:
        print("OpenAI error:", e)
        raise HTTPException(status_code=502, detail="The AI request failed. Try again.")

    return {"result": response.output_text}