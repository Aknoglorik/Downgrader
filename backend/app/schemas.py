from datetime import date
from decimal import Decimal
from typing import Literal, Optional

from pydantic import BaseModel, Field


# ---------- Общие ----------

class ItemMetadata(BaseModel):
    skin_float: float
    skin_float_name: str
    price: Decimal
    is_souvenir: bool = False
    collection_name: Optional[str] = None


class ItemInstanceOut(BaseModel):
    id: int
    template_id: int
    skin_name: str
    item_type: str
    rarity: str
    image_id: str = ""
    metadata: ItemMetadata

    class Config:
        from_attributes = True


# ---------- Auth / User ----------

class LoginRequest(BaseModel):
    steam_url: str = Field(..., min_length=1)


class LoginResponse(BaseModel):
    user_id: int
    name: str
    balance: Decimal
    avatar_url: str = ""


class UserOut(BaseModel):
    id: int
    name: str
    balance: Decimal
    steam_account_url: str
    registration_date: date
    avatar_url: str = ""

    class Config:
        from_attributes = True


class DeleteAccountRequest(BaseModel):
    user_id: int


# ---------- Inventory ----------

class InventoryOut(BaseModel):
    skins: list[ItemInstanceOut]


class SellRequest(BaseModel):
    skin_ids: list[int] = Field(..., min_length=1)


class SellResponse(BaseModel):
    balance: Decimal
    sold: list[ItemInstanceOut]


# ---------- Cases ----------

class CaseItem(BaseModel):
    skin_name: str
    item_type: str
    rarity: str
    price: Decimal
    chance: float
    image_id: str = ""


class CaseOut(BaseModel):
    key: str
    name: str
    price: Decimal
    items: list[CaseItem]


class CaseShort(BaseModel):
    key: str
    name: str
    price: Decimal


class CasesListOut(BaseModel):
    list: list[CaseShort]


class OpenCaseRequest(BaseModel):
    user_id: int
    how_many: int = Field(..., ge=1, le=10)
    case_type: str


class OpenCaseResponse(BaseModel):
    skins: list[ItemInstanceOut]


# ---------- Downgrade ----------

class DowngradeRequest(BaseModel):
    user_id: int
    skin_ids: list[int] = Field(..., min_length=1)
    chance: Literal[1, 5, 10, 20, 50, 75, 90]


class DowngradeResponse(BaseModel):
    result: Literal["win", "lose"]
    skin: Optional[ItemInstanceOut] = None


# ---------- Credit ----------

class CreditRequest(BaseModel):
    user_id: int
    amount: int = Field(..., gt=0)
    promo_code: Optional[str] = None


class CreditResponse(BaseModel):
    result: Literal["approved", "denied"]
    balance: Decimal