"""Create an initial admin user. Idempotent: safe to re-run."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from passlib.context import CryptContext
from sqlalchemy import select

from app.db.session import SessionLocal
from app.models import User, UserRole

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

import os

ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@crimevision.ai")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "ChangeMe123!")
ADMIN_NAME = os.getenv("ADMIN_NAME", "System Administrator")


def main() -> None:
    with SessionLocal() as db:
        existing = db.scalar(select(User).where(User.email == ADMIN_EMAIL))
        if existing is not None:
            print(f"Admin already exists: {ADMIN_EMAIL}")
            return
        admin = User(
            email=ADMIN_EMAIL,
            hashed_password=pwd_context.hash(ADMIN_PASSWORD),
            full_name=ADMIN_NAME,
            role=UserRole.ADMIN,
            is_active=True,
        )
        db.add(admin)
        db.commit()
        print(f"Admin created: {ADMIN_EMAIL} / {ADMIN_PASSWORD}")


if __name__ == "__main__":
    main()