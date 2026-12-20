from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import ItemInstance, ItemTemplate, User
from app.schemas import DeleteAccountRequest, LoginRequest, LoginResponse
from app.services.steam import (
    fetch_profile_from_xml,
    fetch_steam_inventory,
)

router = APIRouter(tags=["auth"])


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


@router.post("/login/", response_model=LoginResponse)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    profile = await fetch_profile_from_xml(payload.steam_url)
    steam_id = profile.get("steam_id") or ""
    if not steam_id:
        raise HTTPException(
            status_code=400,
            detail="Не удалось получить steam_id из профиля",
        )

    display_name = profile.get("name") or f"Player_{steam_id[-6:]}"
    avatar_url = profile.get("avatar_url") or ""

    # ищем существующего пользователя по ссылке на профиль
    result = await db.execute(
        select(User).where(User.steam_account_url == payload.steam_url)
    )
    user = result.scalar_one_or_none()

    if user is None:
        # новый пользователь — создаём и импортируем инвентарь
        user = User(
            name=display_name,
            balance=Decimal("100.00"),
            steam_account_url=payload.steam_url,
            avatar_url=avatar_url,
        )
        db.add(user)
        await db.flush()

        items = await fetch_steam_inventory(steam_id)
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
    else:
        # существующий — обновляем профиль, инвентарь не трогаем
        user.name = display_name
        user.avatar_url = avatar_url
        user.steam_account_url = payload.steam_url

    await db.commit()
    await db.refresh(user)

    return LoginResponse(
        user_id=user.id,
        name=user.name,
        balance=user.balance,
        avatar_url=user.avatar_url,
    )


@router.delete("/delete-account/")
async def delete_account(
    payload: DeleteAccountRequest, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(User).where(User.id == payload.user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    await db.execute(
        delete(ItemInstance).where(ItemInstance.user_id == user.id)
    )
    await db.delete(user)
    await db.commit()

    return {"status": "deleted", "user_id": payload.user_id}