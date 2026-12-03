import os
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from bson import ObjectId
from fastapi import HTTPException, Request

JWT_ALGORITHM = "HS256"
ACCESS_MINUTES = 60 * 12


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=ACCESS_MINUTES),
        "type": "access",
    }
    return jwt.encode(payload, os.environ["JWT_SECRET"], algorithm=JWT_ALGORITHM)


def make_current_user(db):
    async def get_current_user(request: Request) -> dict:
        token = request.cookies.get("access_token")
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
        if not token:
            raise HTTPException(status_code=401, detail="Not authenticated")
        try:
            payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=[JWT_ALGORITHM])
        except jwt.ExpiredSignatureError:
            raise HTTPException(status_code=401, detail="Session expired, please log in again")
        except jwt.InvalidTokenError:
            raise HTTPException(status_code=401, detail="Invalid token")
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])}, {"password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return {"id": str(user["_id"]), "email": user["email"], "name": user.get("name", ""), "role": user.get("role", "")}

    return get_current_user


async def seed_admin(db):
    from pymongo.errors import DuplicateKeyError

    email = os.environ["ADMIN_EMAIL"].lower()
    admin_document = {
        "email": email,
        "password_hash": hash_password(os.environ["ADMIN_PASSWORD"]),
        "name": "Admin",
        "role": "admin",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    try:
        await db.users.update_one(
            {"email": email},
            {"$setOnInsert": admin_document},
            upsert=True,
        )
    except DuplicateKeyError:
        # Another worker may have inserted the same email concurrently.
        if await db.users.find_one({"email": email}, {"_id": 1}) is None:
            raise
