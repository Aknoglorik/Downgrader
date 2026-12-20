import random
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import ItemInstance, ItemTemplate, User
from app.routers.auth import _get_or_create_template
from app.routers.inventory import _to_out
from app.schemas import DowngradeRequest, DowngradeResponse

router = APIRouter(tags=["downgrade"])

HOUSE_EDGE = Decimal("0.9")


def _coefficient(chance_percent: int) -> Decimal:
    return (Decimal(100) / Decimal(chance_percent)) * HOUSE_EDGE


@router.post("/open-downgrade/", response_model=DowngradeResponse)
async def open_downgrade(
    payload: DowngradeRequest, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(ItemInstance).where(ItemInstance.id.in_(payload.skin_ids))
    )
    instances = result.scalars().all()
    if not instances:
        raise HTTPException(status_code=404, detail="Skins not found")

    user_result = await db.execute(
        select(User).where(User.id == payload.user_id)
    )
    user = user_result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    total_value = sum(
        Decimal(str((i.metadata_json or {}).get("price", 0))) for i in instances
    )

    # ставки сгорают в любом случае
    await db.execute(
        delete(ItemInstance).where(ItemInstance.id.in_(payload.skin_ids))
    )

    win = random.random() < (payload.chance / 100.0)

    if not win:
        await db.commit()
        return DowngradeResponse(result="lose", skin=None)

    k = _coefficient(payload.chance)
    payout = total_value * k

    # случайный шаблон
    t_result = await db.execute(
        select(ItemTemplate).order_by(func.random()).limit(1)
    )
    template = t_result.scalar_one_or_none()
    if not template:
        template = await _get_or_create_template(
            db=db,
            skin_name="P250 | Sand Dune",
            item_type="Pistol",
            rarity="Consumer Grade",
            image_id="",
        )

    new_instance = ItemInstance(
        template_id=template.id,
        user_id=user.id,
        metadata_json={
            "skin_float": 0.10,
            "skin_float_name": "Minimal Wear",
            "price": float(payout),
            "is_souvenir": False,
            "collection_name": None,
        },
    )
    db.add(new_instance)
    await db.flush()
    await db.commit()

    return DowngradeResponse(result="win", skin=_to_out(new_instance))