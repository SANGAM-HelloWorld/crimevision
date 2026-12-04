import os
import cv2
import torch
import httpx
import tempfile
from pathlib import Path
from datetime import datetime, timezone
from uuid import UUID
from transformers import RTDetrForObjectDetection, RTDetrImageProcessor
from app.db.session import SessionLocal
from app.models import JobStatus, ProcessingJob, Observation, Evidence
from app.core.config import get_settings

device = "cuda" if torch.cuda.is_available() else "cpu"
processor = None
model = None
CLOUD_API_URL = os.getenv("CLOUD_API_URL", "http://localhost:8000")

def get_model():
    global processor, model
    if model is None:
        processor = RTDetrImageProcessor.from_pretrained("PekingU/rtdetr_r18vd_coco_o365")
        model = RTDetrForObjectDetection.from_pretrained("PekingU/rtdetr_r18vd_coco_o365").to(device)
    return processor, model

def analyze_evidence(processing_job_id: str) -> dict:
    with SessionLocal() as db:
        job = db.get(ProcessingJob, UUID(processing_job_id))
        if job is None:
            return {"error": "job not found"}

        job.status = JobStatus.RUNNING
        job.started_at = datetime.now(timezone.utc)
        db.commit()

        local_path = None
        is_temp = False

        try:
            evidence = db.get(Evidence, job.evidence_id)
            if not evidence:
                raise Exception("Evidence not found")

            mime = evidence.mime_type
            results = []

            # 1. BULLETPROOF FILE CHECK (Look in local storage directory)
            settings = get_settings()
            expected_path = Path(settings.storage_working) / str(evidence.id) / evidence.original_filename
            
            if expected_path.exists():
                local_path = str(expected_path)
                print(f"✅ Found local file: {local_path}")
            elif os.path.exists(evidence.storage_path_working):
                local_path = evidence.storage_path_working
                print(f"✅ Found local file (stored path): {local_path}")
            else:
                # If it's truly not on the laptop, download it
                download_url = f"{CLOUD_API_URL}/api/cases/{evidence.case_id}/evidence/{evidence.id}/download"
                print(f"Downloading from: {download_url}")
                
                tmp = tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(evidence.original_filename)[1])
                local_path = tmp.name
                is_temp = True
                
                with httpx.Client(follow_redirects=True) as client:
                    response = client.get(download_url, timeout=60.0)
                    response.raise_for_status()
                    tmp.write(response.content)
                tmp.close()

            # 2. RUN AI MODELS
            if "video" in mime or "image" in mime:
                p, m = get_model()
                
                if "video" in mime:
                    cap = cv2.VideoCapture(local_path)
                    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
                    fps = cap.get(cv2.CAP_PROP_FPS) or 30
                    sample_indices = [int(total_frames * (i/5)) for i in range(5)] if total_frames > 0 else [0]
                    
                    for idx in sample_indices:
                        cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
                        ret, frame = cap.read()
                        if not ret: continue
                        
                        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                        inputs = p(images=rgb, return_tensors="pt").to(device)
                        with torch.no_grad():
                            outputs = m(**inputs)
                        
                        target_sizes = torch.tensor([rgb.shape[:2]]).to(device)
                        res = p.post_process_object_detection(outputs, target_sizes=target_sizes, threshold=0.5)[0]
                        
                        for score, label, box in zip(res["scores"], res["labels"], res["boxes"]):
                            results.append({
                                "type": "object_detection",
                                "label": m.config.id2label[label.item()],
                                "confidence": round(score.item(), 2),
                                "timestamp": round(idx / fps, 2)
                            })
                    cap.release()
                else: # Image
                    rgb = cv2.cvtColor(cv2.imread(local_path), cv2.COLOR_BGR2RGB)
                    inputs = p(images=rgb, return_tensors="pt").to(device)
                    with torch.no_grad():
                        outputs = m(**inputs)
                    target_sizes = torch.tensor([rgb.shape[:2]]).to(device)
                    res = p.post_process_object_detection(outputs, target_sizes=target_sizes, threshold=0.5)[0]
                    for score, label in zip(res["scores"], res["labels"]):
                        results.append({
                            "type": "object_detection",
                            "label": m.config.id2label[label.item()],
                            "confidence": round(score.item(), 2),
                            "timestamp": 0.0
                        })

            if "audio" in mime or "video" in mime:
                from faster_whisper import WhisperModel
                whisper = WhisperModel("base", device="cuda" if torch.cuda.is_available() else "cpu", compute_type="float16")
                segments, info = whisper.transcribe(local_path, beam_size=5)
                for segment in segments:
                    results.append({
                        "type": "transcript",
                        "label": "speech",
                        "text": segment.text.strip(),
                        "timestamp": round(segment.start, 2)
                    })

            # 3. SAVE OBSERVATIONS TO DATABASE
            for r in results:
                obs = Observation(
                    case_id=evidence.case_id,
                    evidence_id=evidence.id,
                    modality="video" if "video" in mime else ("image" if "image" in mime else "audio"),
                    observation_type=r["type"],
                    extraction_method="RT-DETR" if r["type"] == "object_detection" else "Whisper",
                    confidence=r.get("confidence", 1.0),
                    timestamp_start_utc=datetime.now(timezone.utc),
                    payload=r
                )
                db.add(obs)

            job.status = JobStatus.COMPLETED
            job.finished_at = datetime.now(timezone.utc)
            job.result = {"message": f"Analyzed {len(results)} items successfully."}
            db.commit()
            print(f"✅ AI PROCESSING COMPLETE! Found {len(results)} objects.")
            return {"status": "completed", "items_found": len(results)}

        except Exception as exc:
            job.status = JobStatus.FAILED
            job.error_message = str(exc)
            job.finished_at = datetime.now(timezone.utc)
            db.commit()
            print(f"❌ Job Failed: {exc}")
            return {"status": "failed", "error": str(exc)}  # <-- Return instead of raise!
        finally:
            if is_temp and os.path.exists(local_path):
                os.remove(local_path)