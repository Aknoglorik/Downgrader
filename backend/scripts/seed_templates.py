import asyncio
import json
from pathlib import Path

from sqlalchemy import select

from app.database import SessionLocal, engine, Base
from app.models import ItemTemplate

DATASET_PATH = Path("app/data/skins.json")


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    if not DATASET_PATH.exists():
        print(f"Dataset not found: {DATASET_PATH}")
        return

    data = json.loads(DATASET_PATH.read_text(encoding="utf-8"))

    async with SessionLocal() as db:
        created = 0
        for row in data:
            skin_name = row["skin_name"]
            item_type = row["item_type"]
            rarity = row["rarity"]

            stmt = select(ItemTemplate).where(
                ItemTemplate.skin_name == skin_name,
                ItemTemplate.item_type == item_type,
            )
            result = await db.execute(stmt)
            if result.scalar_one_or_none():
                continue

            db.add(
                ItemTemplate(
                    skin_name=skin_name,
                    item_type=item_type,
                    rarity=rarity,
                )
            )
            created += 1

        await db.commit()
        print(f"Seeded templates: {created}")


if __name__ == "__main__":
    asyncio.run(seed())