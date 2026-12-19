import asyncio

from fastapi import APIRouter
from pydantic import BaseModel

from app.services.nikita.bot import get_bot_response

router = APIRouter(prefix="/nikita", tags=["nikita"])


class NikitaRequest(BaseModel):
    message: str


class NikitaResponse(BaseModel):
    reply: str


@router.post("/", response_model=NikitaResponse)
async def nikita_chat(payload: NikitaRequest):
    # get_bot_response синхронный и тяжёлый — уводим в поток
    reply = await asyncio.to_thread(get_bot_response, payload.message)
    return NikitaResponse(reply=reply)