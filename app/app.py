# app/app.py
from __future__ import annotations

import json
import os
import sys
from pathlib import Path
from typing import List, Dict

import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# NLTK
import nltk

# Make sure we can import your training utilities (Mood_tracker/train.py)
BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.append(str(PROJECT_ROOT))

try:
    # expects Mood_tracker/train.py with relu, softmax, encode_sentence
    import Mood_tracker.train as t
except Exception as e:
    t = None
    TRAIN_IMPORT_ERROR = e
else:
    TRAIN_IMPORT_ERROR = None

print("Backend starting...")

app = FastAPI(title="PeriodCare Mood API")

# CORS (dev-friendly; tighten in production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # set explicit domains in prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------
# Models
# ---------------------------

class MoodIn(BaseModel):
    text: str

class MoodScore(BaseModel):
    label: str
    score: float

class MoodOut(BaseModel):
    mood: str
    Analytics_of_Prediction: List[MoodScore]


# ---------------------------
# Weights loading (robust)
# ---------------------------

ERROR_THRESHOLD = 0.10

def _find_weights_path() -> Path | None:
    # 1) Env override
    env_path = os.getenv("WEIGHTS_PATH")
    if env_path and Path(env_path).is_file():
        return Path(env_path)

    # 2) Same dir as this file
    p1 = BASE_DIR / "weights.json"
    if p1.is_file():
        return p1

    # 3) Project root
    p2 = PROJECT_ROOT / "weights.json"
    if p2.is_file():
        return p2

    # 4) Current working dir
    p3 = Path.cwd() / "weights.json"
    if p3.is_file():
        return p3

    return None


def _load_weights():
    path = _find_weights_path()
    if not path:
        raise FileNotFoundError(
            "weights.json not found. Place it next to app.py or set WEIGHTS_PATH env."
        )
    with path.open("r", encoding="utf-8") as f:
        weights = json.load(f)

    W1 = np.asarray(weights["weight1"])
    W2 = np.asarray(weights["weight2"])
    b1 = np.asarray(weights["bias1"])
    b2 = np.asarray(weights["bias2"])
    all_words = weights["words"]
    classes = weights["classes"]
    return W1, W2, b1, b2, all_words, classes


try:
    W1, W2, B1, B2, ALL_WORDS, CLASSES = _load_weights()
    MODEL_ERROR: Exception | None = None
except Exception as e:
    W1 = W2 = B1 = B2 = ALL_WORDS = CLASSES = None
    MODEL_ERROR = e


# ---------------------------
# Text cleaning
# ---------------------------

def clean_sentence(text: str) -> List[str]:
    line = (text or "").strip().lower()
    # strip @mentions
    line = " ".join(token for token in line.split() if not token.startswith("@"))
    # remove punctuation and digits (fixed escape)
    punct_table = str.maketrans("", "", ".*%$^0123456789#!][?&/)/(+-<>")
    result = line.translate(punct_table)
    # tokenize
    try:
        tokens = nltk.word_tokenize(result)
    except Exception:
        # fallback if punkt missing
        tokens = result.split()
    return tokens


# ---------------------------
# Inference helpers
# ---------------------------

def verify(sentence: str) -> np.ndarray:
    if TRAIN_IMPORT_ERROR:
        raise RuntimeError(f"Could not import Mood_tracker.train: {TRAIN_IMPORT_ERROR}")
    if any(v is None for v in (W1, W2, B1, B2, ALL_WORDS, CLASSES)):
        raise RuntimeError(f"Model weights not loaded: {MODEL_ERROR}")

    bag = [0] * len(ALL_WORDS)
    cleaned = clean_sentence(sentence)
    x = t.encode_sentence(ALL_WORDS, cleaned, bag)  # list[int]
    x = np.array(x, dtype=float).reshape(-1, 1)

    # forward pass
    l0 = x
    l1 = t.relu(np.dot(W1, l0) + B1)
    l2 = t.softmax(np.dot(W2, l1) + B2)  # expected shape (num_classes, 1)
    return l2


def classify(sentence: str) -> List[MoodScore]:
    scores = verify(sentence)
    flat = np.array(scores, dtype=float).reshape(-1)  # 1D float array
    indexed = [(i, float(s)) for i, s in enumerate(flat) if float(s) > ERROR_THRESHOLD]
    indexed.sort(key=lambda x: x[1], reverse=True)
    return [MoodScore(label=CLASSES[i], score=score) for i, score in indexed]


# ---------------------------
# Routes
# ---------------------------

@app.get("/", tags=["health"])
def root():
    return {"message": "Mood API is alive. POST /mood with {'text': 'your message'}"}

@app.get("/healthz", tags=["health"])
def healthz():
    ok = (TRAIN_IMPORT_ERROR is None) and (MODEL_ERROR is None)
    return {
        "ok": ok,
        "train_import_error": str(TRAIN_IMPORT_ERROR) if TRAIN_IMPORT_ERROR else None,
        "model_error": str(MODEL_ERROR) if MODEL_ERROR else None,
    }

@app.post("/mood", response_model=MoodOut, tags=["inference"])
def mood_endpoint(payload: MoodIn):
    if not payload.text or not payload.text.strip():
        raise HTTPException(status_code=400, detail="Please provide a non-empty 'text'.")

    try:
        analytics = classify(payload.text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference failed: {e}")

    # You can compute a top label if you want; for now echo input and return scores
    return {
        "mood": payload.text,
        "Analytics_of_Prediction": [a.dict() for a in analytics],
    }


print("Backend loaded.")
