import re
from typing import Any

import httpx

STEAM_INVENTORY_URL = "https://steamcommunity.com/inventory/{steam_id}/730/2"
STEAM_XML_URL = "https://steamcommunity.com/id/{vanity}/?xml=1"
STEAM_SUMMARIES_URL = "https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/"

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}

DEFAULT_INVENTORY: list[dict[str, Any]] = [
    {
        "skin_name": "P250 | Sand Dune",
        "item_type": "Pistol",
        "rarity": "Consumer Grade",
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
        "rarity": "Industrial Grade",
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

    if url.isdigit():
        return "steam_id", url

    raise ValueError("Не удалось распознать ссылку на Steam-профиль")


async def resolve_steam_id(kind: str, value: str) -> str:
    if kind == "steam_id":
        return value

    async with httpx.AsyncClient(
        timeout=10, headers=HEADERS, follow_redirects=True
    ) as client:
        resp = await client.get(STEAM_XML_URL.format(vanity=value))
        resp.raise_for_status()
        m = re.search(r"<steamID64>(\d+)</steamID64>", resp.text)
        if not m:
            raise ValueError("Не удалось получить steam_id из vanity URL")
        return m.group(1)


async def fetch_profile_from_xml(steam_url: str) -> dict:
    """
    Забирает XML-профиль Steam по ссылке (/id/... или /profiles/...).
    Возвращает:
      {
        "steam_id": "76561198...",
        "name": "Ku_Tun",
        "avatar_url": "https://avatars...",
      }
    или пустой dict при ошибке.
    """
    try:
        async with httpx.AsyncClient(
            timeout=10, headers=HEADERS, follow_redirects=True
        ) as client:
            resp = await client.get(steam_url.rstrip("/") + "/?xml=1")
            if resp.status_code != 200:
                print(f"[xml] status={resp.status_code}")
                return {}
            text = resp.text

            steam_id = ""
            m = re.search(r"<steamID64>\s*(\d+)\s*</steamID64>", text)
            if m:
                steam_id = m.group(1)

            name = ""
            m = re.search(
                r"<steamID>\s*(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?\s*</steamID>",
                text,
                re.DOTALL,
            )
            if m:
                name = m.group(1).strip()

            avatar_url = ""
            m = re.search(
                r"<avatarIcon>\s*(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?\s*</avatarIcon>",
                text,
                re.DOTALL,
            )
            if m:
                avatar_url = m.group(1).strip()

            return {
                "steam_id": steam_id,
                "name": name,
                "avatar_url": avatar_url,
            }
    except Exception as e:
        print(f"[xml] exception: {e!r}")
        return {}


def _tag_value(desc: dict, category: str) -> str | None:
    for t in desc.get("tags") or []:
        if t.get("category") == category:
            return t.get("localized_tag_name")
    return None


def _asset_key(d: dict) -> tuple[str, str]:
    return (
        str(d.get("classid", "")),
        str(d.get("instanceid", "0") or "0"),
    )


def normalize_skin_name(name: str) -> str:
    exterior_suffixes = (
        " (Factory New)",
        " (Minimal Wear)",
        " (Field-Tested)",
        " (Well-Worn)",
        " (Battle-Scarred)",
    )
    for suf in exterior_suffixes:
        if name.endswith(suf):
            name = name[: -len(suf)].strip()
            break

    changed = True
    while changed:
        changed = False
        for pref in ("Souvenir ", "StatTrak™ ", "★ "):
            if name.startswith(pref):
                name = name[len(pref):].strip()
                changed = True
    return name


async def fetch_steam_inventory(steam_id: str) -> list[dict[str, Any]]:
    url = STEAM_INVENTORY_URL.format(steam_id=steam_id)
    try:
        async with httpx.AsyncClient(
            timeout=10, headers=HEADERS, follow_redirects=True
        ) as client:
            resp = await client.get(url, params={"l": "english", "count": 500})
            print(f"[steam] status={resp.status_code}")
            if resp.status_code != 200:
                print(f"[steam] non-200: {resp.text[:200]}")
                return list(DEFAULT_INVENTORY)
            data = resp.json()
    except Exception as e:
        print(f"[steam] exception: {e!r}")
        return list(DEFAULT_INVENTORY)

    assets = data.get("assets") or []
    descriptions = data.get("descriptions") or []
    props_by_asset = {
        str(p.get("assetid")): {
            pp.get("name"): pp for pp in (p.get("asset_properties") or [])
        }
        for p in (data.get("asset_properties") or [])
    }

    print(f"[steam] assets={len(assets)}, descriptions={len(descriptions)}")
    if not assets or not descriptions:
        return list(DEFAULT_INVENTORY)

    desc_by_key = {_asset_key(d): d for d in descriptions}

    from app.services.prices import price_for_rarity

    result: list[dict[str, Any]] = []
    for asset in assets:
        desc = desc_by_key.get(_asset_key(asset))
        if not desc:
            continue

        asset_id = str(asset.get("assetid"))
        props = props_by_asset.get(asset_id, {})

        raw_name = desc.get("market_hash_name") or desc.get("name") or "Unknown"
        skin_name = normalize_skin_name(raw_name)

        item_type = _tag_value(desc, "Weapon") or desc.get("type") or "Unknown"
        rarity = _tag_value(desc, "Rarity") or "Unknown"
        exterior = _tag_value(desc, "Exterior") or "Unknown"
        collection = _tag_value(desc, "ItemSet")

        wear_prop = props.get("Wear Rating")
        skin_float = 0.0
        if wear_prop and "float_value" in wear_prop:
            try:
                skin_float = float(wear_prop["float_value"])
            except Exception:
                pass

        metadata = {
            "skin_float": skin_float,
            "skin_float_name": exterior,
            "price": float(price_for_rarity(rarity)),
            "is_souvenir": "Souvenir" in raw_name,
            "collection_name": collection,
        }

        result.append(
            {
                "skin_name": skin_name,
                "item_type": item_type,
                "rarity": rarity,
                "metadata": metadata,
            }
        )

    print(f"[steam] parsed={len(result)}")
    return result or list(DEFAULT_INVENTORY)