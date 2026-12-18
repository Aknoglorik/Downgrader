from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import ItemInstance, User
from app.schemas import (
    InventoryOut,
    ItemInstanceOut,
    ItemMetadata,
    SellRequest,
    SellResponse,
)

router = APIRouter(prefix="/inventory", tags=["inventory"])


def _to_out(instance: ItemInstance) -> ItemInstanceOut:
    t = instance.template
    md = instance.metadata_json or {}
    return ItemInstanceOut(
        id=instance.id,
        template_id=instance.template_id,
        skin_name=t.skin_name,
        item_type=t.item_type,
        rarity=t.rarity,
        metadata=ItemMetadata(
            skin_float=md.get("skin_float", 0.0),
            skin_float_name=md.get("skin_float_name", "Unknown"),
            price=Decimal(str(md.get("price", 0))),
            is_souvenir=md.get("is_souvenir", False),
            collection_name=md.get("collection_name"),
        ),
    )


@router.get("/{user_id}", response_model=InventoryOut)
async def get_inventory(user_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ItemInstance).where(ItemInstance.user_id == user_id)
    )
    instances = result.scalars().all()
    return InventoryOut(skins=[_to_out(i) for i in instances])


@router.post("/sell/", response_model=SellResponse)
async def sell_skins(payload: SellRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ItemInstance).where(ItemInstance.id.in_(payload.skin_ids))
    )
    instances = result.scalars().all()

    if not instances:
        raise HTTPException(status_code=404, detail="Skins not found")

    user_ids = {i.user_id for i in instances}
    if len(user_ids) != 1:
        raise HTTPException(status_code=400, detail="Skins belong to different users")

    user_id = instances[0].user_id
    user_result = await db.execute(select(User).where(User.id == user_id))
    user = user_result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    sold_out = [_to_out(i) for i in instances]
    total = sum(
        Decimal(str((i.metadata_json or {}).get("price", 0))) for i in instances
    )
    user.balance = Decimal(user.balance) + total

    await db.execute(
        delete(ItemInstance).where(ItemInstance.id.in_(payload.skin_ids))
    )
    await db.commit()
    await db.refresh(user)

    return SellResponse(balance=user.balance, sold=sold_out)