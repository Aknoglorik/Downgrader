import json
from decimal import Decimal
from pathlib import Path
from typing import Any

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "cases.json"


def _load_cases() -> list[dict[str, Any]]:
    if not DATA_PATH.exists():
        return []
    raw = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    # приводим price к Decimal для удобства (Pydantic потом тоже приведёт)
    for case in raw:
        case["price"] = Decimal(str(case["price"]))
        for item in case.get("items", []):
            item["price"] = Decimal(str(item["price"]))
    return raw


_CASES: list[dict[str, Any]] = _load_cases()
_CASES_BY_KEY: dict[str, dict[str, Any]] = {c["key"]: c for c in _CASES}


def get_all_cases() -> list[dict[str, Any]]:
    return list(_CASES)


def get_case(key: str) -> dict[str, Any] | None:
    return _CASES_BY_KEY.get(key)