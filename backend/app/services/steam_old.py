
import re
from typing import Any

import httpx

STEAM_INVENTORY_URL = "https://steamcommunity.com/inventory/{steam_id}/730/2"
STEAM_XML_URL = "https://steamcommunity.com/id/{vanity}/?xml=1"

# Дефолтный инвентарь, если Steam недоступен / инвентарь закрыт
DEFAULT_INVENTORY: list[dict[str, Any]] = [
    {
        "skin_name": "P250 | Sand Dune",
        "item_type": "Pistol",
        "rarity": "Consumer",
        "metadata": {
            "skin_float": 0.42,
            "skin_float_name": "Field-Tested",
            "price": 0.50,
            "is_souvenir": False,
            "collection_name": "Dust 2",
        },
    },
    {
        "skin_name": "MP9 | Storm",
        "item_type": "SMG",
        "rarity": "Industrial",
        "metadata": {
            "skin_float": 0.31,
            "skin_float_name": "Field-Tested",
            "price": 1.20,
            "is_souvenir": False,
            "collection_name": "Dust 2",
        },
    },
    {
        "skin_name": "AK-47 | Redline",
        "item_type": "Rifle",
        "rarity": "Classified",
        "metadata": {
            "skin_float": 0.15,
            "skin_float_name": "Minimal Wear",
            "price": 25.00,
            "is_souvenir": False,
            "collection_name": "Operation Phoenix",
        },
    },
]


# Для разных ссылок разные вещи возвращаем
def parse_steam_url(url: str) -> tuple[str, str]:
    """
    Возвращает (kind, value):
      - ("steam_id", "76561198...") для /profiles/
      - ("vanity", "username") для /id/
    """
    url = url.strip()

    m = re.search(r"/profiles/(\d+)", url)
    if m:
        return "steam_id", m.group(1)

    m = re.search(r"/id/([^/?#]+)", url)
    if m:
        return "vanity", m.group(1)

    # Если ввели просто цифры — считаем steam_id
    if url.isdigit():
        return "steam_id", url

    raise ValueError("Не удалось распознать ссылку на Steam-профиль")


# Если у нас ссылка была по нику то вытаскиваем числовой ID 
async def resolve_steam_id(kind: str, value: str) -> str:
    if kind == "steam_id":
        return value

    # vanity -> steam_id через XML-профиль
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(STEAM_XML_URL.format(vanity=value))
        resp.raise_for_status()
        m = re.search(r"<steamID64>(\d+)</steamID64>", resp.text)
        if not m:
            raise ValueError("Не удалось получить steam_id из vanity URL")
        return m.group(1)


# Получаем список предметов из инвентаря CS2 
async def fetch_steam_inventory(steam_id: str) -> list[dict[str, Any]]:
    """
    Возвращает список предметов в формате, пригодном для создания ItemInstance:
    [{"skin_name", "item_type", "rarity", "metadata": {...}}, ...]
    При ошибке / закрытом инвентаре возвращает DEFAULT_INVENTORY.
    """
    url = STEAM_INVENTORY_URL.format(steam_id=steam_id)
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(url, params={"l": "english", "count": 500})
            if resp.status_code != 200:
                return list(DEFAULT_INVENTORY)
            data = resp.json()
    except Exception:
        return list(DEFAULT_INVENTORY)

    # 2 масива: 1 - конкретные экземпляры 2 - описания типов
    assets = data.get("assets") or []
    descriptions = data.get("descriptions") or []
    if not assets or not descriptions:
        return list(DEFAULT_INVENTORY)

    # Соединяем 2 массива в словарь
    desc_by_key = {
        (d.get("classid"), d.get("instanceid")): d for d in descriptions
    }

    # Тут уже сопоставляем с нашими типами
    result: list[dict[str, Any]] = []
    for asset in assets:
        key = (asset.get("classid"), asset.get("instanceid"))
        desc = desc_by_key.get(key)
        if not desc:
            continue

        skin_name = desc.get("market_hash_name") or desc.get("name") or "Unknown"
        item_type = desc.get("type") or "Unknown"
        rarity = desc.get("rarity") or "Unknown"

        # В реальном Steam-инвентаре float/price нет — здесь заглушка.
        # Позже можно подтягивать из датасета/CSFloat, но для лабы хватит.
        metadata = {
            "skin_float": 0.10,
            "skin_float_name": "Minimal Wear",
            "price": 5.00,
            "is_souvenir": "Souvenir" in (desc.get("name") or ""),
            "collection_name": desc.get("collection") or None,
        }

        result.append(
            {
                "skin_name": skin_name,
                "item_type": item_type,
                "rarity": rarity,
                "metadata": metadata,
            }
        )

    return result or list(DEFAULT_INVENTORY)