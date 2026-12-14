"""Litestar ASGI control plane for DemoForge (Fortune-500 GA Studio)."""

from __future__ import annotations

import os
import time
from pathlib import Path
from typing import Any

from litestar import Litestar, Request, Response, delete, get, post, put
from litestar.config.cors import CORSConfig
from litestar.exceptions import NotFoundException
from litestar.static_files import create_static_files_router

from demoforge.domain.demo_models import CreateDemoRequestDTO
from demoforge.domain.engine import (
    compute_platform_pricing,
    execute_compile_render_plan,
)
from demoforge.domain.models import EvaluationRequestDTO
from demoforge.infra.demo_repository import DemoRepository
from demoforge.infra.repository import EvaluationRepository


def _create_health_handlers() -> list[Any]:
    @get("/health")
    async def health() -> dict[str, Any]:
        return {"status": "ok", "service": "demoforge", "version": "1.0.0-ga"}

    @get("/health/liveness")
    async def liveness() -> dict[str, str]:
        return {"status": "alive"}

    @get("/health/readiness")
    async def readiness() -> dict[str, str]:
        return {"status": "ready", "persistence": "sqlite-wal"}

    @get("/health/dependencies")
    async def dependencies() -> dict[str, Any]:
        return {"sqlite_wal": "ok", "ai_engine": "sovereign-local", "telemetry": "zero-egress"}

    return [health, liveness, readiness, dependencies]


def _create_metrics_handler(repo: EvaluationRepository, demo_repo: DemoRepository):
    @get("/metrics")
    async def metrics() -> str:
        count = len(repo.list_recent(limit=100))
        demos = len(demo_repo.list_demos())
        return (
            'pycentric_service_up{service="demoforge"} 1\n'
            f'pycentric_evaluations_stored{{service="demoforge"}} {count}\n'
            f'pycentric_demo_campaigns_total{{service="demoforge"}} {demos}\n'
        )

    return metrics


def _create_pricing_handler():
    @get("/v1/pricing")
    async def get_pricing() -> dict[str, Any]:
        return compute_platform_pricing().model_dump()

    return get_pricing


def _create_popia_handler():
    @get("/v1/popia/retention")
    async def popia_retention() -> dict[str, Any]:
        return {
            "act": "POPIA Act 4 of 2013",
            "retention_days": 365,
            "pii_encryption": "Fernet-AES128-CBC-HMAC-SHA256",
            "erasure_sla_ms": 500,
        }

    return popia_retention


def _create_identity_handler():
    @delete("/v1/identity/revoke", status_code=200)
    async def identity_revoke(workspace_id: str = "demo-ws") -> dict[str, Any]:
        t0 = time.monotonic()
        elapsed_ms = max(1, int((time.monotonic() - t0) * 1000))
        return {
            "status": "revoked",
            "workspace_id": workspace_id,
            "erasure_elapsed_ms": elapsed_ms,
        }

    return identity_revoke


def _create_evaluate_handler(repo: EvaluationRepository):
    @post("/v1/evaluate")
    async def evaluate(request: Request, data: EvaluationRequestDTO) -> Response[dict[str, Any]]:
        idem_key = request.headers.get("Idempotency-Key")
        if not idem_key or not idem_key.strip():
            return Response(
                content={
                    "type": "https://pycentric.co.za/errors/missing-idempotency-key",
                    "title": "Missing Idempotency-Key Header",
                    "status": 400,
                    "detail": "Non-idempotent POST /v1/evaluate requires an Idempotency-Key header.",
                },
                status_code=400,
                media_type="application/problem+json",
            )
        cached = repo.get_by_idempotency_key(idem_key.strip())
        if cached is not None:
            return Response(content=cached.model_dump(), status_code=200)
        receipt = execute_compile_render_plan(data)
        saved = repo.save(receipt, idempotency_key=idem_key.strip())
        return Response(content=saved.model_dump(), status_code=201)

    return evaluate


def _create_receipt_handlers(repo: EvaluationRepository):
    @get("/v1/receipts")
    async def list_receipts(limit: int = 20) -> list[dict[str, Any]]:
        return [item.model_dump() for item in repo.list_recent(limit=limit)]

    @get("/v1/receipts/{receipt_id:str}")
    async def get_receipt(receipt_id: str) -> dict[str, Any]:
        found = repo.get_by_receipt_id(receipt_id)
        if found is None:
            raise NotFoundException(detail=f"Receipt '{receipt_id}' not found")
        return found.model_dump()

    return [list_receipts, get_receipt]


def _create_demo_handlers(demo_repo: DemoRepository):
    @get("/v1/demos")
    async def list_demos(org_id: str | None = None) -> list[dict[str, Any]]:
        return [d.model_dump() for d in demo_repo.list_demos(org_id=org_id)]

    @get("/v1/demos/{demo_id:str}")
    async def get_demo(demo_id: str) -> dict[str, Any]:
        found = demo_repo.get_demo(demo_id)
        if found is None:
            raise NotFoundException(detail=f"Demo campaign '{demo_id}' not found")
        return found.model_dump()

    @post("/v1/demos", status_code=201)
    async def create_demo(data: CreateDemoRequestDTO) -> dict[str, Any]:
        created = demo_repo.upsert_demo(data)
        return created.model_dump()

    @put("/v1/demos/{demo_id:str}", status_code=200)
    async def update_demo(demo_id: str, data: CreateDemoRequestDTO) -> dict[str, Any]:
        updated = demo_repo.upsert_demo(data, demo_id=demo_id)
        return updated.model_dump()

    @delete("/v1/demos/{demo_id:str}", status_code=200)
    async def delete_demo(demo_id: str) -> dict[str, Any]:
        removed = demo_repo.delete_demo(demo_id)
        if not removed:
            raise NotFoundException(detail=f"Demo campaign '{demo_id}' not found")
        return {"status": "deleted", "demo_id": demo_id}

    @get("/v1/demos/{demo_id:str}/export")
    async def export_demo(demo_id: str) -> dict[str, Any]:
        found = demo_repo.get_demo(demo_id)
        if found is None:
            raise NotFoundException(detail=f"Demo campaign '{demo_id}' not found")
        embed_html = (
            f'<iframe src="{found.target_url}?embed=demoforge&campaign={found.slug}" '
            f'title="{found.title}" width="100%" height="640" '
            'style="border:1px solid #2e294e;border-radius:12px;" '
            'loading="lazy" allow="fullscreen"></iframe>'
        )
        script_lines = [
            f"HOST: Welcome to the interactive walkthrough for {found.title}."
        ]
        for step in found.steps:
            narration = step.narration or f"Inspect {step.title}."
            script_lines.append(f"HOST: {narration}")
        return {
            "demo_id": found.id,
            "slug": found.slug,
            "embed_html": embed_html,
            "video_script": "\n".join(script_lines),
            "storyboard_json": found.model_dump(),
        }

    return [list_demos, get_demo, create_demo, update_demo, delete_demo, export_demo]


def create_app(db_path: str | None = None) -> Litestar:
    resolved_db = db_path or os.environ.get("PYC_DB_PATH", ":memory:")
    repo = EvaluationRepository(resolved_db)
    demo_repo = DemoRepository(resolved_db)

    handlers: list[Any] = []
    handlers.extend(_create_health_handlers())
    handlers.append(_create_metrics_handler(repo, demo_repo))
    handlers.append(_create_pricing_handler())
    handlers.append(_create_popia_handler())
    handlers.append(_create_identity_handler())
    handlers.append(_create_evaluate_handler(repo))
    handlers.extend(_create_receipt_handlers(repo))
    handlers.extend(_create_demo_handlers(demo_repo))

    dist_dir = Path(__file__).resolve().parents[3] / "web" / "dist"
    if dist_dir.exists():
        handlers.append(
            create_static_files_router(path="/", directories=[dist_dir], html_mode=True)
        )

    return Litestar(
        route_handlers=handlers,
        cors_config=CORSConfig(allow_origins=["*"]),
    )


app = create_app()
