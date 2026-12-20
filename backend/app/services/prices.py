from decimal import Decimal

# Ключи — нормализованные названия редкостей (без " Grade").
# Значения — цена в "долларах" (Decimal).
RARITY_PRICES: dict[str, Decimal] = {
    "Consumer": Decimal("0.50"),
    "Industrial": Decimal("1.00"),
    "Mil-Spec": Decimal("2.50"),
    "Restricted": Decimal("7.00"),
    "Classified": Decimal("20.00"),
    "Covert": Decimal("60.00"),
    "Extraordinary": Decimal("150.00"),
    "Base": Decimal("0.10"),      # граффити / базовые
    "High": Decimal("1.50"),      # музыка / высокие
    "Remarkable": Decimal("5.00"),
    "Exotic": Decimal("15.00"),
}

DEFAULT_PRICE = Decimal("1.00")


def _normalize_rarity(rarity: str | None) -> str:
    if not rarity:
        return ""
    # В Steam: "Consumer Grade", "Mil-Spec Grade", "High Grade" и т.д.
    # В датасете: "Covert", "Classified", "Restricted", "Consumer Grade" и т.п.
    return rarity.replace(" Grade", "").strip()


def price_for_rarity(rarity: str | None) -> Decimal:
    key = _normalize_rarity(rarity)
    return RARITY_PRICES.get(key, DEFAULT_PRICE)