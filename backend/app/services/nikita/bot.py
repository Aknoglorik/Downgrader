import json
import logging
from pathlib import Path
from typing import Any

import torch
import torch.nn.functional as F
from transformers import pipeline

logger = logging.getLogger("nikita")
logger.setLevel(logging.INFO)

MODEL_ID = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
THRESHOLD = 0.55
TASK = "feature-extraction"

BASE_DIR = Path(__file__).resolve().parent  # app/services/nikita
KB_PATH = BASE_DIR / "base.json"
CACHE_DIR = BASE_DIR / "models_cache"

_extractor: Any = None
_kb_answers: list[str] = []
_kb_vectors: torch.Tensor | None = None


def _load_extractor():
    global _extractor
    if _extractor is not None:
        return _extractor

    local_path = CACHE_DIR / MODEL_ID.replace("/", "--")
    has_local = local_path.is_dir() and any(
        f.suffix in (".bin", ".safetensors") for f in local_path.iterdir()
    )

    if has_local:
        _extractor = pipeline(
            TASK, model=str(local_path), return_tensors="pt",
            truncation=True, padding=True, local_files_only=True,
        )
    else:
        _extractor = pipeline(
            TASK, model=MODEL_ID, return_tensors="pt",
            truncation=True, padding=True,
        )
    return _extractor


def _embed(text: str) -> torch.Tensor:
    ext = _load_extractor()
    out = ext(text)
    return out.mean(dim=1).squeeze(0)


def _load_kb():
    global _kb_answers, _kb_vectors
    if _kb_vectors is not None:
        return

    if not KB_PATH.exists():
        logger.error("base.json not found: %s", KB_PATH)
        _kb_answers = []
        _kb_vectors = torch.empty(0)
        return

    data = json.loads(KB_PATH.read_text(encoding="utf-8"))
    _kb_answers = [item["answer"] for item in data]
    if not data:
        _kb_vectors = torch.empty(0)
        return

    vectors = []
    for item in data:
        vectors.append(_embed(item["query"]))
    _kb_vectors = torch.stack(vectors)


def get_bot_response(user_input: str) -> str:
    _load_kb()
    if _kb_vectors is None or _kb_vectors.numel() == 0:
        return "База знаний пуста или не загружена."

    user_vec = _embed(user_input)
    scores = F.cosine_similarity(user_vec.unsqueeze(0), _kb_vectors, dim=1)
    best_idx = int(torch.argmax(scores))
    best_score = float(scores[best_idx])

    if best_score >= THRESHOLD:
        logger.info("query=%r score=%.4f status=FOUND", user_input, best_score)
        return _kb_answers[best_idx]
    else:
        logger.info("query=%r score=%.4f status=LOW", user_input, best_score)
        return (
            "К сожалению, я не нашел точного ответа в базе знаний. "
            f"Ваш запрос с формулировкой '{user_input}' передан живому оператору."
        )
    