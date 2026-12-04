from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models import Case, CaseStatus, User
from app.schemas.case import CaseCreate, CaseOut
from app.services.audit import log_audit

router = APIRouter(prefix="/api/cases", tags=["cases"])


@router.post("", response_model=CaseOut, status_code=201)
def create_case(
    payload: CaseCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if db.scalar(select(Case).where(Case.case_number == payload.case_number)):
        raise HTTPException(status.HTTP_409_CONFLICT, "Case number already exists")
    case = Case(
        case_number=payload.case_number,
        title=payload.title,
        description=payload.description,
        status=payload.status,
        priority=payload.priority,
        created_by=user.id,
    )
    db.add(case)
    db.flush()
    log_audit(
        db, user_id=user.id, action="case.create", case_id=case.id,
        meta={"case_number": case.case_number, "title": case.title},
    )
    db.commit()
    db.refresh(case)
    return case


@router.get("", response_model=list[CaseOut])
def list_cases(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
    status_filter: CaseStatus | None = None,
    limit: int = 50,
    offset: int = 0,
):
    stmt = select(Case).order_by(Case.created_at.desc()).limit(limit).offset(offset)
    if status_filter is not None:
        stmt = stmt.where(Case.status == status_filter)
    return list(db.scalars(stmt))


@router.get("/{case_id}", response_model=CaseOut)
def get_case(
    case_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    case = db.get(Case, case_id)
    if case is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Case not found")
    return case