import httpx
from fastapi import Body
from app.core.config import get_settings
import shutil
from pathlib import Path
from uuid import UUID, uuid4
from app.models import Observation

from fastapi.responses import FileResponse
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status, BackgroundTasks
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import get_settings
from app.db.session import get_db
from app.models import Case, Evidence, JobStatus, ProcessingJob, User
from app.schemas.evidence import EvidenceOut
from app.services.audit import log_audit
from app.services.storage import (
    classify_mime,
    ensure_storage_dirs,
    sanitize_filename,
    sha256_and_copy,
    validate_extension,
)

router = APIRouter(prefix="/api/cases", tags=["evidence"])


@router.post("/{case_id}/evidence", response_model=EvidenceOut, status_code=201)
def upload_evidence(
    case_id: UUID,
    background_tasks: BackgroundTasks,  # <-- ADD THIS
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    settings = get_settings()
    ensure_storage_dirs()

    if db.get(Case, case_id) is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Case not found")

    try:
        safe_name = sanitize_filename(file.filename or "")
        validate_extension(safe_name)
        classify_mime(file.content_type or "application/octet-stream")
    except ValueError as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(exc)) from exc

    evidence_id = uuid4()
    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    tmp_dir = Path(settings.storage_working) / "_incoming"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    tmp_path = tmp_dir / f"{evidence_id}__{safe_name}"

    try:
        sha256, size = sha256_and_copy(file.file, tmp_path, max_bytes=max_bytes)
    except ValueError as exc:
        tmp_path.unlink(missing_ok=True)
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, str(exc)) from exc
    finally:
        file.file.close()

    if size == 0:
        tmp_path.unlink(missing_ok=True)
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Empty file rejected")

    duplicate = db.scalar(
        select(Evidence).where(Evidence.case_id == case_id, Evidence.sha256 == sha256)
    )
    if duplicate is not None:
        tmp_path.unlink(missing_ok=True)
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            detail={
                "error": "Duplicate evidence",
                "existing_evidence_id": str(duplicate.id),
                "sha256": sha256,
            },
        )

    orig_dir = Path(settings.storage_originals) / str(evidence_id)
    work_dir = Path(settings.storage_working) / str(evidence_id)
    orig_dir.mkdir(parents=True, exist_ok=True)
    work_dir.mkdir(parents=True, exist_ok=True)
    orig_path = orig_dir / safe_name
    work_path = work_dir / safe_name
    shutil.move(str(tmp_path), str(orig_path))
    shutil.copy2(str(orig_path), str(work_path))

    record = Evidence(
        id=evidence_id,
        case_id=case_id,
        original_filename=safe_name,
        mime_type=file.content_type or "application/octet-stream",
        size_bytes=size,
        sha256=sha256,
        storage_path_original=str(orig_path),
        storage_path_working=str(work_path),
        uploaded_by=user.id,
        is_synthetic=False,
    )
    db.add(record)
    db.flush()  # force INSERT INTO evidence before the audit_log FK check
    log_audit(
        db, user_id=user.id, case_id=case_id, evidence_id=evidence_id,
        action="evidence.upload",
        meta={"filename": safe_name, "sha256": sha256, "size_bytes": size},
    )
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        orig_path.unlink(missing_ok=True)
        work_path.unlink(missing_ok=True)
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            detail={
                "error": "IntegrityError at commit",
                "actual": str(getattr(exc, "orig", exc)),
            },
        ) from exc

        db.refresh(record)

    # Create processing_jobs row + enqueue background job
    modality = classify_mime(record.mime_type)
    job = ProcessingJob(
        evidence_id=record.id,
        job_type=f"{modality}_analysis",
        status=JobStatus.QUEUED,
        params={"mime_type": record.mime_type},
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    # Automatically run the AI in the background on your local GPU!
    from app.workers.jobs import analyze_evidence
    background_tasks.add_task(analyze_evidence, str(job.id))

    return record


@router.get("/{case_id}/evidence", response_model=list[EvidenceOut])
def list_evidence(
    case_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if db.get(Case, case_id) is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Case not found")
    return list(
        db.scalars(
            select(Evidence).where(Evidence.case_id == case_id).order_by(Evidence.uploaded_at.desc())
        )
    )

@router.get("/{case_id}/evidence/{evidence_id}/download")
def download_evidence(
    case_id: UUID,
    evidence_id: UUID,
    db: Session = Depends(get_db),
):
    # Note: We skip auth here for simplicity in the local worker demo, 
    # but in production this should require a Bearer token.
    record = db.get(Evidence, evidence_id)
    if not record or record.case_id != case_id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Evidence not found")
    
    if not Path(record.storage_path_working).exists():
        raise HTTPException(status.HTTP_404_NOT_FOUND, "File missing from disk")
        
    return FileResponse(record.storage_path_working, filename=record.original_filename)

@router.get("/{case_id}/evidence/{evidence_id}/observations")
def get_observations(case_id: UUID, evidence_id: UUID, db: Session = Depends(get_db)):
    obs = db.query(Observation).filter(Observation.evidence_id == evidence_id).all()
    return obs

@router.post("/{case_id}/chat")
async def chat_with_evidence(
    case_id: UUID, 
    question: str = Body(..., embed=True),
    db: Session = Depends(get_db)
):
    # 1. Fetch observations
    from app.models import Observation
    obs = db.query(Observation).filter(Observation.case_id == case_id).all()
    
    if not obs:
        return {"answer": "There is no evidence processed for this case yet."}

    context = "Here is the forensic evidence collected:\n"
    for o in obs:
        if o.observation_type == "object_detection":
            context += f"- Detected {o.payload.get('label')} (Confidence: {o.payload.get('confidence')})\n"
        elif o.observation_type == "transcript":
            context += f"- Audio transcript: '{o.payload.get('text')}'\n"
            
    prompt = f"You are a forensic AI assistant. Answer the investigator's question using ONLY the provided evidence.\n\nEVIDENCE:\n{context}\n\nQUESTION: {question}\n\nANSWER:"

    # 2. Call Local Ollama
    try:
        async with httpx.AsyncClient() as client:
            res = await client.post(
                "http://localhost:11434/v1/chat/completions", # Local Ollama endpoint
                headers={"Authorization": "Bearer ollama"},
                json={
                    "model": "qwen3:4b-instruct", # Using your installed model
                    "messages": [{"role": "user", "content": prompt}],
                    "temperature": 0.1
                },
                timeout=120.0 # Give it time to load on the first run
            )
            
            if res.status_code != 200:
                return {"answer": f"Ollama Error ({res.status_code}): {res.text}"}
                
            data = res.json()
            return {"answer": data["choices"][0]["message"]["content"]}
            
    except Exception as e:
        return {"answer": f"Local LLM Error: {str(e)}. Is Ollama running?"}