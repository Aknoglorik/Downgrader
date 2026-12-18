# Промокоды: ключ — код (в верхнем регистре), значение — бонус к шансу одобрения кредита (доля)
PROMO_CODES: dict[str, float] = {
    "DOWNGRADER": 0.15,
    "CASINO": 0.10,
    "FREEMONEY": 0.20,
    "SIGMA": 0.05,
    "CS2LOVER": 0.12,
}


def get_promo_bonus(code: str | None) -> float:
    if not code:
        return 0.0
    return PROMO_CODES.get(code.strip().upper(), 0.0)