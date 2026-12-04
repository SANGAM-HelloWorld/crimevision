# CrimeVision AI — Multimodal Forensic Analysis Platform

**Tagline:** Turning Digital Evidence into Investigative Intelligence.

A student research prototype for GenAI-assisted digital forensics. Uploads images, video, audio, and documents; runs modality-specific analysis; correlates observations into a confidence-weighted timeline; and answers investigator questions through an evidence-grounded RAG assistant. Every answer cites its source and distinguishes extracted observations from model interpretations.

Built as part of the **SmartBridge Skill Wallet — Generative AI with Google** program.

---

## Status

| Phase | Scope | State |
|---|---|---|
| 1 | Forensic spine: auth, cases, evidence upload, SHA-256, audit log | **Complete** |
| 2 | Modality pipelines (video / audio / image / document) | In progress |
| 3 | Cross-modal correlation + timeline | Planned |
| 4 | RAG investigation assistant | Planned |
| 5 | React dashboard + evidence graph | Planned |
| 6 | Testing, evaluation, report | Planned |

---

## What works today

- JWT authentication with three roles (`admin`, `investigator`, `reviewer`)
- Case creation and listing, per-case access isolation
- Evidence upload with **streaming SHA-256 hashing** — original file never touched
- Working copy created separately for analysis
- Duplicate uploads rejected at both the API layer and the database (`uq_evidence_case_sha256`)
- Append-only audit log (login, case.create, evidence.upload)
- Forensic integrity by design: originals immutable, working copies isolated, full provenance

---

## Architecture
React + Vite frontend (planned)
│
▼
FastAPI backend ─── PostgreSQL (metadata, hashes, audit log)
│ └─ Redis + RQ (background jobs — Phase 2)
│ └─ ChromaDB (vector search — Phase 3)
│
├── Image pipeline
├── Video pipeline (RT-DETR + ByteTrack — Phase 2)
├── Audio pipeline (Faster-Whisper — Phase 2)
├── Document pipeline
├── Correlation engine
└── RAG assistant

# Tech stack

- **Backend:** Python 3.11, FastAPI, SQLAlchemy, Alembic, Pydantic
- **Database:** PostgreSQL 16 (via Docker)
- **Cache / queue:** Redis 7, RQ
- **AI (planned):** RT-DETR, ByteTrack, Faster-Whisper, Pyannote, BLIP-2, sentence-transformers, ChromaDB
- **LLM:** provider-abstracted — Gemini free tier / Groq free tier / local Ollama 7B Q4

---

## Quick start (Windows 11)

### 1. Start infrastructure

```powershell
cd D:\crimevision
docker compose up -d
docker compose ps     # both postgres and redis must be remaining 
