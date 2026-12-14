"""GA unit, SQLite WAL persistence, RFC 7807 Idempotency-Key, POPIA, CLI, and MCP tests."""

from __future__ import annotations

import json
from pathlib import Path

import pytest
from litestar.testing import TestClient
from typer.testing import CliRunner

from demoforge.api.app import create_app
from demoforge.cli.main import app as cli_app
from demoforge.domain.engine import (
    compute_platform_pricing,
    execute_compile_render_plan,
)
from demoforge.domain.models import EvaluationRequestDTO
from demoforge.infra.repository import EvaluationRepository
from demoforge.mcp.server import invoke_mcp_tool, list_mcp_tools


def test_pricing_uses_integer_zar_cents() -> None:
    tier = compute_platform_pricing()
    assert isinstance(tier.monthly_zar_cents, int)
    assert tier.monthly_zar_cents == 450000
    assert tier.monthly_usd_cents == 25000


def test_domain_pass_and_action_required_paths() -> None:
    ok_req = EvaluationRequestDTO(
        workspace_id="ws-01",
        target_ref="https://app.pycentric.co.za",
        quantity=2,
    )
    ok_res = execute_compile_render_plan(ok_req)
    assert ok_res.status == "PASS"
    assert ok_res.estimated_value_zar_cents == 2 * 450000
    assert len(ok_res.sha256_receipt) == 64

    risk_req = EvaluationRequestDTO(
        workspace_id="ws-01",
        target_ref="http://offshore-unverified-secret.example",
        quantity=1,
    )
    risk_res = execute_compile_render_plan(risk_req)
    assert risk_res.status == "ACTION_REQUIRED"
    assert risk_res.risk_score >= 70


def test_blank_target_ref_rejected() -> None:
    with pytest.raises(ValueError):
        EvaluationRequestDTO(workspace_id="ws-01", target_ref="   ")


def test_sqlite_wal_repository_and_idempotency(tmp_path: Path) -> None:
    repo = EvaluationRepository(tmp_path / "ga.sqlite3")
    req = EvaluationRequestDTO(workspace_id="ws-db", target_ref="https://client.co.za", quantity=1)
    receipt = execute_compile_render_plan(req)
    saved1 = repo.save(receipt, idempotency_key="idem-001")
    saved2 = repo.save(receipt, idempotency_key="idem-001")
    assert saved1.sha256_receipt == saved2.sha256_receipt
    assert len(repo.list_recent(limit=10)) == 1
    assert repo.get_by_receipt_id(saved1.sha256_receipt) is not None
    assert repo.get_by_receipt_id("nonexistent") is None
    repo.close()


def test_litestar_api_rfc7807_popia_and_persistence(tmp_path: Path) -> None:
    with TestClient(app=create_app(str(tmp_path / "api.sqlite3"))) as client:
        assert client.get("/health").status_code == 200
        assert client.get("/health/liveness").json()["status"] == "alive"
        assert client.get("/health/readiness").json()["persistence"] == "sqlite-wal"
        assert client.get("/health/dependencies").json()["sqlite_wal"] == "ok"
        assert "pycentric_service_up" in client.get("/metrics").text
        assert client.get("/v1/pricing").json()["monthly_zar_cents"] == 450000

        # POPIA retention and <500ms erasure
        assert client.get("/v1/popia/retention").json()["erasure_sla_ms"] == 500
        revoke = client.delete("/v1/identity/revoke?workspace_id=ws-api")
        assert revoke.status_code == 200
        assert revoke.json()["erasure_elapsed_ms"] < 500

        # Missing Idempotency-Key returns RFC 7807 400
        payload = {"workspace_id": "ws-api", "target_ref": "https://client.co.za", "quantity": 3}
        bad = client.post("/v1/evaluate", json=payload)
        assert bad.status_code == 400
        assert bad.headers["content-type"].startswith("application/problem+json")

        # Valid Idempotency-Key creates (201) and replays (200)
        headers = {"Idempotency-Key": "req-ga-01"}
        r1 = client.post("/v1/evaluate", json=payload, headers=headers)
        r2 = client.post("/v1/evaluate", json=payload, headers=headers)
        assert r1.status_code == 201
        assert r2.status_code == 200
        assert r1.json()["sha256_receipt"] == r2.json()["sha256_receipt"]

        receipts = client.get("/v1/receipts").json()
        assert len(receipts) == 1
        rid = receipts[0]["sha256_receipt"]
        assert client.get(f"/v1/receipts/{rid}").status_code == 200
        assert client.get("/v1/receipts/does-not-exist").status_code == 404


def test_typer_cli_stdout_json() -> None:
    runner = CliRunner()
    res_doc = runner.invoke(cli_app, ["doctor"])
    assert res_doc.exit_code == 0
    assert json.loads(res_doc.stdout)["service"] == "demoforge"

    res_price = runner.invoke(cli_app, ["pricing"])
    assert res_price.exit_code == 0
    assert json.loads(res_price.stdout)["monthly_zar_cents"] == 450000

    res_eval = runner.invoke(
        cli_app,
        ["evaluate", "--workspace-id", "ws-cli", "--target-ref", "https://demo.co.za"],
    )
    assert res_eval.exit_code == 0
    assert json.loads(res_eval.stdout)["status"] == "PASS"


def test_mcp_tool_surface() -> None:
    tools = list_mcp_tools()
    assert len(tools) == 2
    pricing = invoke_mcp_tool("demoforge_get_pricing", {})
    assert pricing["monthly_zar_cents"] == 450000
    receipt = invoke_mcp_tool(
        "demoforge_compile_render_plan",
        {"workspace_id": "ws-mcp", "target_ref": "https://mcp.co.za"},
    )
    assert receipt["status"] == "PASS"
    with pytest.raises(ValueError):
        invoke_mcp_tool("unknown_tool", {})


def test_demo_campaigns_crud_and_export(tmp_path: Path) -> None:
    with TestClient(app=create_app(str(tmp_path / "demos.sqlite3"))) as client:
        seeded = client.get("/v1/demos")
        assert seeded.status_code == 200
        items = seeded.json()
        assert len(items) == 3

        filtered = client.get("/v1/demos?org_id=meridian-cloud")
        assert filtered.status_code == 200
        assert len(filtered.json()) == 1
        demo_id = filtered.json()[0]["id"]

        detail = client.get(f"/v1/demos/{demo_id}")
        assert detail.status_code == 200
        assert len(detail.json()["steps"]) == 5

        exported = client.get(f"/v1/demos/{demo_id}/export")
        assert exported.status_code == 200
        assert "<iframe" in exported.json()["embed_html"]
        assert "HOST:" in exported.json()["video_script"]

        created = client.post(
            "/v1/demos",
            json={
                "org_id": "meridian-cloud",
                "org_name": "Meridian Cloud Corp",
                "title": "Enterprise SSO Onboarding Tour",
                "status": "DRAFT",
                "target_url": "https://sso.meridiancloud.co.za",
                "steps": [],
            },
        )
        assert created.status_code == 201
        new_id = created.json()["id"]

        updated = client.put(
            f"/v1/demos/{new_id}",
            json={
                "org_id": "meridian-cloud",
                "org_name": "Meridian Cloud Corp",
                "title": "Enterprise SSO Onboarding Tour v2",
                "status": "PUBLISHED",
                "target_url": "https://sso.meridiancloud.co.za",
                "steps": [],
            },
        )
        assert updated.status_code == 200
        assert updated.json()["status"] == "PUBLISHED"

        deleted = client.delete(f"/v1/demos/{new_id}")
        assert deleted.status_code == 200
        assert client.get(f"/v1/demos/{new_id}").status_code == 404

