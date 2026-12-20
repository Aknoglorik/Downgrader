import random
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import ItemInstance, ItemTemplate, User
from app.schemas import (
    CaseOut,
    CaseShort,
    CasesListOut,
    ItemInstanceOut,
    ItemMetadata,
    OpenCaseRequest,
    OpenCaseResponse,
)
from app.routers.auth import _get_or_create_template
from app.routers.inventory import _to_out
from app.services.cases_data import get_all_cases, get_case
from app.services.prices import price_for_rarity

router = APIRouter(tags=["cases"])


# Список кейсов
@router.get("/cases/", response_model=CasesListOut)
async def list_cases():
    cases = [
        CaseShort(key=c["key"], name=c["name"], price=c["price"])
        for c in get_all_cases()
    ]
    return CasesListOut(list=cases)


# Возвращаем словарь кейса
@router.get("/case/{name}", response_model=CaseOut)
async def get_case_by_name(name: str):
    case = get_case(name)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    return case

"""
проверить кейс → проверить баланс → списать → 
N раз выбрать предмет по весам → создать инстансы → 
вернуть список.
"""
# Открываем кейс (cases_data.py)
@router.post("/open-case/", response_model=OpenCaseResponse)
async def open_case(payload: OpenCaseRequest, db: AsyncSession = Depends(get_db)):
    case = get_case(payload.case_type)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")

    # Один пользователь — берём первого
    user_result = await db.execute(
    select(User).where(User.id == payload.user_id)
    )
    user = user_result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Хватает ли монеток на кейсик
    total_cost = case["price"] * payload.how_many
    if Decimal(user.balance) < total_cost:
        raise HTTPException(status_code=400, detail="Not enough money")

    user.balance = Decimal(user.balance) - total_cost

    # А вот тут начинается магия лудомании
    # Создаем список предметов и вероятностей
    items = case["items"]
    chances = [i["chance"] for i in items]

    created: list[ItemInstanceOut] = []    # Если запустили несколько круток то и возвращяем списком
    for _ in range(payload.how_many):
        chosen = random.choices(items, weights=chances, k=1)[0] 

        # Находим/создаем темплейт
        template = await _get_or_create_template(
            db=db,
            skin_name=chosen["skin_name"],
            item_type=chosen["item_type"],
            rarity=chosen["rarity"],
            image_id=chosen.get("image_id", ""),
        )

        # Создаем инстанс из выпавшего предмета
        instance = ItemInstance(
            template_id=template.id,
            user_id=user.id,
            metadata_json={
                "skin_float": 0.10,
                "skin_float_name": "Minimal Wear",
                "price": float(price_for_rarity(chosen["rarity"])),
                "is_souvenir": False,
                "collection_name": None,
            },
        )
        db.add(instance)
        await db.flush()
        created.append(_to_out(instance))

    await db.commit()
    return OpenCaseResponse(skins=created)