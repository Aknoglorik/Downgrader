from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import ItemInstance, ItemTemplate, User
from app.schemas import LoginRequest, LoginResponse
from app.services.steam import (
    fetch_steam_inventory,
    parse_steam_url,
    resolve_steam_id,
)

router = APIRouter(prefix="/login", tags=["auth"])

# Если нет темплейта то создаем
async def _get_or_create_template(
    db: AsyncSession,
    skin_name: str,
    item_type: str,
    rarity: str,
    image_id: str = "",
) -> ItemTemplate:
    stmt = select(ItemTemplate).where(
        ItemTemplate.skin_name == skin_name,
        ItemTemplate.item_type == item_type,
    )
    result = await db.execute(stmt)
    template = result.scalar_one_or_none()
    if template:
        return template

    template = ItemTemplate(
        skin_name=skin_name,
        item_type=item_type,
        rarity=rarity,
        image_id=image_id,
    )
    db.add(template)
    await db.flush()
    return template


@router.post("/", response_model=LoginResponse)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    try:
        kind, value = parse_steam_url(payload.steam_url)
        steam_id = await resolve_steam_id(kind, value)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Один пользователь: берём первого, если есть
    result = await db.execute(select(User).limit(1))
    user = result.scalar_one_or_none()

    # Если пользователя нет, то делаем бомжа со 100 рублями
    if user is None:
        user = User(
            name=f"Player_{steam_id[-6:]}",
            balance=Decimal("100.00"),
            steam_account_url=payload.steam_url,
        )
        db.add(user)
        await db.flush()
    else:
        # Сброс прогресса: удаляем все инстансы пользователя
        await db.execute(
            delete(ItemInstance).where(ItemInstance.user_id == user.id)
        )
        user.steam_account_url = payload.steam_url
        user.name = f"Player_{steam_id[-6:]}"
        user.balance = Decimal("100.00")

    # Получаем список словарей {skin_name, item_type, rarity, metadata}
    items = await fetch_steam_inventory(steam_id)

    # В этом цикле создаем инстансы
    for item in items:
        template = await _get_or_create_template(
            db=db,
            skin_name=item["skin_name"],
            item_type=item["item_type"],
            rarity=item["rarity"],
        )
        instance = ItemInstance(
            template_id=template.id,
            user_id=user.id,
            metadata_json=item["metadata"],
        )
        db.add(instance)

    await db.commit()
    await db.refresh(user)

    return LoginResponse(
        user_id=user.id,
        name=user.name,
        balance=user.balance,
    )