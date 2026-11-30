import asyncio
from contextlib import suppress
from pathlib import Path
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import logging
from html import escape
from datetime import datetime, timezone, timedelta
from typing import Annotated, Optional, List

from bson import ObjectId
from fastapi import FastAPI, APIRouter, Depends, HTTPException, Request, Response, BackgroundTasks, Query
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel
from pydantic import BaseModel, Field, EmailStr, ConfigDict, BeforeValidator, AliasChoices

from auth import verify_password, create_access_token, make_current_user, seed_admin
from email_service import send_email

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]
OWNER_EMAIL = os.environ["OWNER_EMAIL"]

INDEXES: dict[str, list[IndexModel]] = {
    "enquiries": [IndexModel([("created_at", DESCENDING)], name="created_desc")],
    "users": [IndexModel([("email", ASCENDING)], name="email", unique=True)],
    "login_attempts": [IndexModel([("identifier", ASCENDING)], name="identifier")],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


# ---------- Models ----------
PyObjectId = Annotated[str, BeforeValidator(lambda v: str(v) if isinstance(v, ObjectId) else v)]


class BaseDocument(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    id: Optional[PyObjectId] = Field(default=None, validation_alias=AliasChoices("_id", "id"))

    @classmethod
    def from_mongo(cls, doc: dict):
        return cls.model_validate(doc)

    def to_mongo(self) -> dict:
        data = self.model_dump(exclude_none=True)
        data.pop("id", None)
        return data


class EnquiryIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    phone: str = Field(min_length=5, max_length=30)
    subject: str = Field(default="", max_length=200)
    message: str = Field(default="", max_length=4000)
    source: str = Field(default="website", max_length=60)


class Enquiry(BaseDocument):
    name: str
    email: str
    phone: str
    subject: str = ""
    message: str = ""
    source: str = "website"
    status: str = "new"
    email_status: str = "pending"
    created_at: str


class EnquiryStatus(BaseModel):
    status: str = Field(pattern="^(new|contacted|closed)$")


class LoginIn(BaseModel):
    email: EmailStr
    password: str


app = FastAPI()
api_router = APIRouter(prefix="/api")
get_current_user = make_current_user(db)


@api_router.get("/")
async def root():
    return {"message": "KM Foundation API"}


# ---------- Enquiries ----------
def _enquiry_email_html(e: Enquiry) -> str:
    rows = [("Name", e.name), ("Email", e.email), ("Phone", e.phone),
            ("Subject", e.subject or "-"), ("Form", e.source), ("Message", e.message or "-")]
    trs = "".join(
        f'<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#666;width:120px">{k}</td>'
        f'<td style="padding:8px 12px;border-bottom:1px solid #eee;color:#111">{escape(v)}</td></tr>'
        for k, v in rows)
    return (
        '<table role="presentation" width="100%" style="font-family:Arial,sans-serif"><tr><td style="padding:24px">'
        '<h2 style="margin:0 0 6px;color:#E31E24">New website enquiry</h2>'
        '<p style="margin:0 0 16px;color:#444">A visitor submitted the enquiry form on the KM Foundation website.</p>'
        f'<table role="presentation" width="100%" style="border-collapse:collapse;font-size:14px">{trs}</table>'
        '<p style="font-size:12px;color:#888;margin-top:20px">Sent by KM Foundation website.</p>'
        '</td></tr></table>')


async def _notify_owner(enquiry: Enquiry):
    try:
        await send_email(to=OWNER_EMAIL, subject=f"New enquiry from {enquiry.name}", html=_enquiry_email_html(enquiry))
        status = "sent"
    except Exception as exc:
        logger.error("Owner notification failed: %s", exc)
        status = "failed"
    await db.enquiries.update_one({"_id": ObjectId(enquiry.id)}, {"$set": {"email_status": status}})


@api_router.post("/enquiries", status_code=201)
async def create_enquiry(payload: EnquiryIn, background: BackgroundTasks):
    enquiry = Enquiry(**payload.model_dump(), created_at=datetime.now(timezone.utc).isoformat())
    res = await db.enquiries.insert_one(enquiry.to_mongo())
    enquiry.id = str(res.inserted_id)
    background.add_task(_notify_owner, enquiry)
    return {"id": enquiry.id, "message": "Thank you! Our team will contact you shortly."}


@api_router.get("/admin/enquiries", response_model=List[Enquiry])
async def list_enquiries(limit: int = Query(200, ge=1, le=500), user=Depends(get_current_user)):
    docs = await db.enquiries.find({}).sort("created_at", -1).limit(limit).to_list(limit)
    return [Enquiry.from_mongo(d) for d in docs]


@api_router.patch("/admin/enquiries/{enquiry_id}", response_model=Enquiry)
async def update_enquiry(enquiry_id: str, body: EnquiryStatus, user=Depends(get_current_user)):
    if not ObjectId.is_valid(enquiry_id):
        raise HTTPException(status_code=404, detail="Enquiry not found")
    doc = await db.enquiries.find_one_and_update(
        {"_id": ObjectId(enquiry_id)}, {"$set": {"status": body.status}}, return_document=True)
    if not doc:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    return Enquiry.from_mongo(doc)


# ---------- Auth ----------
@api_router.post("/auth/login")
async def login(body: LoginIn, request: Request, response: Response):
    email = body.email.lower()
    identifier = f"{request.client.host if request.client else 'x'}:{email}"
    attempt = await db.login_attempts.find_one({"identifier": identifier})
    now = datetime.now(timezone.utc)
    if attempt and attempt.get("count", 0) >= 5:
        locked_until = datetime.fromisoformat(attempt["last"]) + timedelta(minutes=15)
        if now < locked_until:
            raise HTTPException(status_code=429, detail="Too many attempts. Try again in 15 minutes.")
        await db.login_attempts.delete_one({"identifier": identifier})
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        await db.login_attempts.update_one(
            {"identifier": identifier}, {"$inc": {"count": 1}, "$set": {"last": now.isoformat()}}, upsert=True)
        raise HTTPException(status_code=401, detail="Invalid email or password")
    await db.login_attempts.delete_one({"identifier": identifier})
    token = create_access_token(str(user["_id"]), email)
    response.set_cookie(key="access_token", value=token, httponly=True, secure=True, samesite="none",
                        max_age=60 * 60 * 12, path="/")
    return {"token": token, "user": {"id": str(user["_id"]), "email": email, "name": user.get("name", ""),
                                     "role": user.get("role", "")}}


@api_router.get("/auth/me")
async def me(user=Depends(get_current_user)):
    return user


@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    await seed_admin(db)


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
