from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class EvidenceOut(BaseModel):
    id: UUID
    case_id: UUID
    original_filename: str
    mime_type: str
    size_bytes: int
    sha256: str
    uploaded_by: UUID
    uploaded_at: datetime
    is_synthetic: bool

    model_config = {"from_attributes": True}