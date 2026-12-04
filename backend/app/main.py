from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth as auth_api
from app.api import cases as cases_api
from app.api import evidence as evidence_api
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(
    title="CrimeVision AI",
    version="0.1.0",
    description="Multimodal Forensic Analysis Platform",
)

import os

_origins_raw = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173"
)
_origins = [o.strip() for o in _origins_raw.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_api.router)
app.include_router(cases_api.router)
app.include_router(evidence_api.router)


@app.get("/health")
def health():
    return {"status": "ok", "environment": settings.environment}