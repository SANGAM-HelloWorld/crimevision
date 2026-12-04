from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.models import CasePriority, CaseStatus


class CaseCreate(BaseModel):
    case_number: str = Field(min_length=1, max_length=64)
    title: str = Field(min_length=1, max_length=255)
    description: str | None = None
    priority: CasePriority = CasePriority.MEDIUM
    status: CaseStatus = CaseStatus.OPEN


class CaseUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None
    priority: CasePriority | None = None
    status: CaseStatus | None = None


class CaseOut(BaseModel):
    id: UUID
    case_number: str
    title: str
    description: str | None
    status: CaseStatus
    priority: CasePriority
    created_by: UUID
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}