import random
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import User
from app.schemas import CreditRequest, CreditResponse
from app.services.promos import get_promo_bonus

router = APIRouter(tags=["credit"])

# Сумма, при которой шанс падает до минимума
MAX_AMOUNT = 100_000

# Базовая формула: чем меньше просишь, тем выше шанс.
# 1000 и меньше — 0.9, 10000 — 0.5, 100000 — 0.1 (условно).
def _base_chance(amount: int) -> float:
    ratio = min(1.0, amount / MAX_AMOUNT)
    return max(0.05, 0.95 - ratio * 0.9)



@router.post("/get-money-from-credite/", response_model=CreditResponse)
async def get_credit(payload: CreditRequest, db: AsyncSession = Depends(get_db)):
    user_result = await db.execute(
        select(User).where(User.id == payload.user_id)
    )
    user = user_result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Складываем базовый шанс и бонус
    chance = _base_chance(payload.amount) + get_promo_bonus(payload.promo_code)
    chance = min(1.0, max(0.0, chance))

    # Если случайное число больше шанса, то отказ.
    if random.random() >= chance:
        return CreditResponse(result="denied", balance=user.balance)

    # Если одобрено увеличиваем баланс
    user.balance = Decimal(user.balance) + Decimal(payload.amount)
    await db.commit()
    await db.refresh(user)


    return CreditResponse(result="approved", balance=user.balance)