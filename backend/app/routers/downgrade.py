import random
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import ItemInstance, User
from app.routers.auth import _get_or_create_template
from app.schemas import DowngradeRequest, DowngradeResponse
from app.services.prices import price_for_rarity

router = APIRouter(tags=["downgrade"])

# Простая логика: чем дороже ставка, тем выше шанс победы.
# Заглушка, потом можно усложнить.
# Базовый шанс победы
WIN_CHANCE_BASE = 0.5

"""
найти ставки → посчитать сумму → шанс от суммы → 
удалить ставки → если проигрыш, вернуть lose; 
если победа, создать новый инстанс и вернуть win + ID.
(пока случайный шаблон, цена = половина ставки)
"""
# Берем инстансы по ID из ставки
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

    user_result = await db.execute(select(User).limit(1))
    user = user_result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    total_value = sum(
        Decimal(str((i.metadata_json or {}).get("price", 0))) for i in instances
    )

    # Считаем суммарную стоимость ставки
    # Чем больше ставишь — тем выше шанс (но не выше 0.9)
    # 100$ - 0,6
    # 100$ - 0,9
    # 100$ - 0,9
    # Зависит от WIN_CHANCE_BASE
    win_chance = min(0.9, WIN_CHANCE_BASE + float(total_value) / 1000.0)
    win = random.random() < win_chance

    # Удаляем поставленные инстансы
    await db.execute(
        delete(ItemInstance).where(ItemInstance.id.in_(payload.skin_ids))
    )

    # При поражении коммитим удаление, возвращаем lose, null 
    if not win:
        await db.commit()
        return DowngradeResponse(result="lose", skin_instance_id=None)

    # При победе создаём новый инстанс (например, случайный из шаблонов)
    # t_result = await db.execute(select(ItemInstance).limit(1))
    # Заглушка: берём случайный шаблон из уже существующих, если есть
    # (в идеале — из датасета/кейсов). Пока просто создаём дефолтный.
    from app.models import ItemTemplate

    # Нужно придумать по какой схеме выйгрыш
    # Пока что берем рандомный или создаем P250 
    t_result = await db.execute(select(ItemTemplate).limit(1))
    template = t_result.scalar_one_or_none()
    if not template:
        template = await _get_or_create_template(
            db=db,
            skin_name="P250 | Sand Dune",
            item_type="Pistol",
            rarity="Consumer",
        )

    # Создаем инстанс с ценой половины ставки (шиза, но это временно)
    new_instance = ItemInstance(
        template_id=template.id,
        user_id=user.id,
        metadata_json={
            "skin_float": 0.10,
            "skin_float_name": "Minimal Wear",
            "price": float(price_for_rarity(template.rarity)),
            "is_souvenir": False,
            "collection_name": None,
    },
)
    db.add(new_instance)
    await db.flush()
    await db.commit()

    return DowngradeResponse(result="win", skin_instance_id=new_instance.id)