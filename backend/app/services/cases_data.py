from decimal import Decimal

# chance — доля (сумма по кейсу должна быть 1.0)
CASES: dict[str, dict] = {
    "starter": {
        "name": "Starter Case",
        "price": Decimal("10.00"),
        "items": [
            {
                "skin_name": "P250 | Sand Dune",
                "item_type": "Pistol",
                "rarity": "Consumer",
                "price": Decimal("0.50"),
                "chance": 0.60,
            },
            {
                "skin_name": "MP9 | Storm",
                "item_type": "SMG",
                "rarity": "Industrial",
                "price": Decimal("1.20"),
                "chance": 0.30,
            },
            {
                "skin_name": "AK-47 | Redline",
                "item_type": "Rifle",
                "rarity": "Classified",
                "price": Decimal("25.00"),
                "chance": 0.10,
            },
        ],
    },
    "premium": {
        "name": "Premium Case",
        "price": Decimal("50.00"),
        "items": [
            {
                "skin_name": "Glock-18 | Water Elemental",
                "item_type": "Pistol",
                "rarity": "Restricted",
                "price": Decimal("8.00"),
                "chance": 0.50,
            },
            {
                "skin_name": "M4A4 | Asiimov",
                "item_type": "Rifle",
                "rarity": "Covert",
                "price": Decimal("60.00"),
                "chance": 0.35,
            },
            {
                "skin_name": "AWP | Dragon Lore",
                "item_type": "Sniper Rifle",
                "rarity": "Covert",
                "price": Decimal("1500.00"),
                "chance": 0.15,
            },
        ],
    },
}


def get_all_cases() -> list[dict]:
    return list(CASES.values())


def get_case(name: str) -> dict | None:
    return CASES.get(name)