"""Import website content + enquiries exported from Emergent into the VPS database.

Run on the VPS (from /deploy):
    docker compose exec backend python import_data.py
"""
import asyncio
import json
import os
from pathlib import Path

from motor.motor_asyncio import AsyncIOMotorClient

DATA = Path(__file__).parent / "seed_data"


async def main():
    db = AsyncIOMotorClient(os.environ["MONGO_URL"])[os.environ["DB_NAME"]]
    content = json.loads((DATA / "content.json").read_text(encoding="utf-8"))
    for doc in content:
        await db.content.update_one({"slug": doc["slug"]}, {"$set": doc}, upsert=True)
    enq_file = DATA / "enquiries.json"
    enquiries = json.loads(enq_file.read_text(encoding="utf-8")) if enq_file.exists() else []
    added = 0
    for e in enquiries:
        key = {"email": e["email"], "created_at": e["created_at"]}
        res = await db.enquiries.update_one(key, {"$setOnInsert": e}, upsert=True)
        added += 1 if res.upserted_id else 0
    print(f"content pages: {len(content)}, enquiries added: {added}")


asyncio.run(main())
