import asyncio
import json
from pathlib import Path

from huggingface_hub import hf_hub_download
from sqlalchemy import select

from app.database import Base, SessionLocal, engine
from app.models import ItemTemplate

REPO_ID = "While402/CounterStrike2Skins"
FILENAME = "output.jsonl"
LOCAL_PATH = Path("app/data/output.jsonl")

BATCH_SIZE = 500

EXTERIOR_SUFFIXES = (
    " (Factory New)",
    " (Minimal Wear)",
    " (Field-Tested)",
    " (Well-Worn)",
    " (Battle-Scarred)",
)
PREFIXES = ("Souvenir ", "StatTrak™ ", "★ ")


def normalize_skin_name(name: str) -> str:
    # 1) снять экстерьер в конце
    for suf in EXTERIOR_SUFFIXES:
        if name.endswith(suf):
            name = name[: -len(suf)].strip()
            break
    # 2) снять префиксы (может быть несколько, например "★ StatTrak™ ")
    changed = True
    while changed:
        changed = False
        for pref in PREFIXES:
            if name.startswith(pref):
                name = name[len(pref):].strip()
                changed = True
    return name


def download_dataset() -> Path:
    LOCAL_PATH.parent.mkdir(parents=True, exist_ok=True)
    if LOCAL_PATH.exists():
        print(f"Dataset already exists: {LOCAL_PATH}")
        return LOCAL_PATH

    print(f"Downloading {FILENAME} from {REPO_ID} ...")
    path = hf_hub_download(
        repo_id=REPO_ID,
        filename=FILENAME,
        repo_type="dataset",
        local_dir=str(LOCAL_PATH.parent),
    )
    downloaded = Path(path)
    if downloaded != LOCAL_PATH:
        downloaded.replace(LOCAL_PATH)
    print(f"Downloaded to {LOCAL_PATH}")
    return LOCAL_PATH


def read_jsonl(path: Path):
    with path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            yield json.loads(line)


async def create_tables():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("Tables created.")


async def seed_templates(path: Path):
    print("Seeding templates...")

    async with SessionLocal() as db:
        existing = await db.execute(
            select(ItemTemplate.skin_name, ItemTemplate.item_type)
        )
        existing_keys = set(existing.all())

        created = 0
        skipped_dup = 0
        skipped_bad = 0
        batch = []

        for row in read_jsonl(path):
            raw_name = row.get("name")
            item_type = row.get("weapon")
            rarity = row.get("rarity")
            image_id = row.get("imageid")

            if not raw_name or not item_type or not rarity or not image_id:
                skipped_bad += 1
                continue

            skin_name = normalize_skin_name(raw_name)
            if not skin_name:
                skipped_bad += 1
                continue

            key = (skin_name, item_type)
            if key in existing_keys:
                skipped_dup += 1
                continue

            existing_keys.add(key)
            batch.append(
                ItemTemplate(
                    skin_name=skin_name,
                    item_type=item_type,
                    rarity=rarity,
                    image_id=str(image_id),
                )
            )
            created += 1

            if len(batch) >= BATCH_SIZE:
                db.add_all(batch)
                await db.commit()
                batch.clear()
                print(f"  committed {created} rows...")

        if batch:
            db.add_all(batch)
            await db.commit()

    print(
        f"Done. Created: {created}, "
        f"skipped_duplicates: {skipped_dup}, "
        f"skipped_bad: {skipped_bad}"
    )


async def main():
    await create_tables()
    path = download_dataset()
    await seed_templates(path)
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())