from uuid import UUID

from sqlalchemy.orm import Session

from app.models import AuditLog


def log_audit(
    db: Session,
    *,
    user_id: UUID | None,
    action: str,
    case_id: UUID | None = None,
    evidence_id: UUID | None = None,
    meta: dict | None = None,
) -> AuditLog:
    """Append an audit entry to the current transaction. Never update/delete."""
    entry = AuditLog(
        user_id=user_id,
        case_id=case_id,
        evidence_id=evidence_id,
        action=action,
        meta=meta or {},
    )
    db.add(entry)
    return entry