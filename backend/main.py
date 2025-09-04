from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import os
import base64
import json
from datetime import datetime
from dotenv import load_dotenv
import re

# Load environment variables
load_dotenv()

app = FastAPI(
    title="EchoVerse API",
    description="AI-powered text rewriting and speech synthesis",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class HealthResponse(BaseModel):
    status: str
    message: str

class TextRewriteRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=3000)
    style: Optional[str] = Field(default="professional")

class TextRewriteResponse(BaseModel):
    original_text: str
    rewritten_text: str
    style: str
    timestamp: datetime

class TTSRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=3000)
    voice: Optional[str] = Field(default="en-US-Wavenet-D")
    language: Optional[str] = Field(default="en-US")

class TTSResponse(BaseModel):
    audio_base64: str
    duration: float
    file_size: int
    voice_used: str
    text_length: int
    timestamp: datetime

# Simple text rewriter (mock implementation)
def rewrite_text(text: str, style: str = "professional") -> str:
    """Mock text rewriter using simple transformations"""
    if style == "professional":
        # Make text more professional
        text = text.replace("don't", "do not")
        text = text.replace("can't", "cannot")
        text = text.replace("won't", "will not")
        text = text.replace("I think", "I believe")
        text = text.replace("pretty good", "excellent")
        text = text.replace("really", "significantly")
        
    elif style == "casual":
        # Make text more casual
        text = text.replace("do not", "don't")
        text = text.replace("cannot", "can't")
        text = text.replace("will not", "won't")
        text = text.replace("I believe", "I think")
        
    elif style == "creative":
        # Add creative elements
        text = re.sub(r'\b(amazing|great|good)\b', 'extraordinary', text, flags=re.IGNORECASE)
        text = re.sub(r'\b(said)\b', 'expressed', text, flags=re.IGNORECASE)
        
    return f"✨ Enhanced: {text}"

# Mock TTS function (generates fake base64 audio)
def generate_mock_audio(text: str, voice: str) -> tuple:
    """Generate mock audio response"""
    # Create a small mock audio data (base64 encoded silence)
    mock_audio_data = "UklGRigAAABXQVZFZm10IAAAAAEAAQBFAQAAigEAAAEACABkYXRhBAAAAAAAAA=="
    
    # Calculate approximate duration (150 words per minute average)
    word_count = len(text.split())
    duration = (word_count / 150) * 60  # Convert to seconds
    duration = max(1.0, duration)  # Minimum 1 second
    
    file_size = len(mock_audio_data)
    
    return mock_audio_data, duration, file_size

# API Routes
@app.get("/", response_model=HealthResponse)
async def root():
    return {"status": "ok", "message": "EchoVerse API is running"}

@app.get("/health", response_model=HealthResponse)
async def health_check():
    return {"status": "ok", "message": "API is healthy"}

@app.post("/api/rewrite", response_model=TextRewriteResponse)
async def rewrite_text_endpoint(request: TextRewriteRequest):
    try:
        rewritten = rewrite_text(request.text, request.style)
        return TextRewriteResponse(
            original_text=request.text,
            rewritten_text=rewritten,
            style=request.style,
            timestamp=datetime.now()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/tts", response_model=TTSResponse)
async def text_to_speech(request: TTSRequest):
    try:
        # In production, this would call Google TTS
        # For now, using mock implementation
        audio_base64, duration, file_size = generate_mock_audio(request.text, request.voice)
        
        return TTSResponse(
            audio_base64=audio_base64,
            duration=duration,
            file_size=file_size,
            voice_used=request.voice,
            text_length=len(request.text),
            timestamp=datetime.now()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
