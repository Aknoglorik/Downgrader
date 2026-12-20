import json
import sqlite3
from decimal import Decimal
from pathlib import Path

SRC_PATH = Path("app/data/cases_raw.json")   # исходный словарь
DST_PATH = Path("app/data/cases.json")
DB_PATH = Path("down_grader.db")

RARITY_PRICES = {
    "Consumer": Decimal("0.50"),
    "Industrial": Decimal("1.00"),
    "Mil-Spec": Decimal("2.50"),
    "Restricted": Decimal("7.00"),
    "Classified": Decimal("20.00"),
    "Covert": Decimal("60.00"),
    "Extraordinary": Decimal("150.00"),
    "Base": Decimal("0.10"),
    "High": Decimal("1.50"),
    "Remarkable": Decimal("5.00"),
    "Exotic": Decimal("15.00"),
}
DEFAULT_PRICE = Decimal("1.00")

# Веса для расчёта шансов по редкости (чем реже — тем меньше вес)
RARITY_WEIGHTS = {
    "Consumer": 100.0,
    "Industrial": 50.0,
    "Mil-Spec": 25.0,
    "Restricted": 10.0,
    "Classified": 4.0,
    "Covert": 1.0,
    "Extraordinary": 0.5,
    "Base": 100.0,
    "High": 50.0,
    "Remarkable": 25.0,
    "Exotic": 10.0,
}
DEFAULT_WEIGHT = 10.0


def norm_rarity(r: str | None) -> str:
    if not r:
        return ""
    return r.replace(" Grade", "").strip()


def price_for(r: str | None) -> Decimal:
    return RARITY_PRICES.get(norm_rarity(r), DEFAULT_PRICE)


def weight_for(r: str | None) -> float:
    return RARITY_WEIGHTS.get(norm_rarity(r), DEFAULT_WEIGHT)


def main():
    raw = json.loads(SRC_PATH.read_text(encoding="utf-8"))

    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("SELECT id, skin_name, item_type, rarity, image_id FROM item_template")
    templates = {row[0]: row[1:] for row in cur.fetchall()}
    conn.close()

    result = []

    for key, case in raw.items():
        name = case["name"]
        price = Decimal(str(case["price"]))
        item_ids = case["items"]  # не уникализируем — дубликаты сохраняются

        # собираем предметы и веса (с учётом дубликатов)
        prepared = []
        for tid in item_ids:
            if tid not in templates:
                print(f"[warn] template id {tid} not found (case {key})")
                continue
            skin_name, item_type, rarity, image_id = templates[tid]
            w = weight_for(rarity)
            prepared.append({
                "skin_name": skin_name,
                "item_type": item_type,
                "rarity": rarity,
                "price": str(price_for(rarity)),
                "image_id": str(image_id or ""),
                "weight": w,
            })

        total_weight = sum(p["weight"] for p in prepared)
        if total_weight <= 0:
            print(f"[warn] case {key} has no valid items")
            continue

        # считаем шансы
        items_out = []
        running = 0.0
        for idx, p in enumerate(prepared):
            if idx == len(prepared) - 1:
                # последний — остаток, чтобы сумма была ровно 1.0
                chance = round(1.0 - running, 6)
            else:
                chance = round(p["weight"] / total_weight, 6)
                running += chance

            items_out.append({
                "skin_name": p["skin_name"],
                "item_type": p["item_type"],
                "rarity": p["rarity"],
                "price": p["price"],
                "chance": chance,
                "image_id": p["image_id"],
            })

        result.append({
            "key": key,
            "name": name,
            "price": str(price),
            "items": items_out,
        })

    DST_PATH.parent.mkdir(parents=True, exist_ok=True)
    DST_PATH.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {len(result)} cases to {DST_PATH}")


if __name__ == "__main__":
    main()