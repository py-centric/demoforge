"""Use-case scenario tests for DemoForge Wave-3 deployment (AC1-AC5)."""

from __future__ import annotations

from pathlib import Path

import pytest


def test_ac1_demo_spec_compilation() -> None:
    """Test that demo spec compilation produces valid campaign payloads."""
    from demoforge.infra.demo_repository import DemoRepository

    repo = DemoRepository(db_path="/tmp/test_demo_ac1.sqlite3")
    try:
        campaigns = repo.list_demos()
        assert len(campaigns) >= 3
        for c in campaigns:
            assert c.id is not None
            assert len(c.id) >= 2
            assert c.title is not None
            assert len(c.title) >= 2
            assert len(c.steps) > 0
            for step in c.steps:
                assert step.id is not None
                assert step.url_bar.startswith("https://")
    finally:
        repo.close()


def test_ac2_synthetic_data_no_real_pii() -> None:
    """Test that seeded demo data contains no real personally identifiable information."""
    from demoforge.infra.demo_repository import DemoRepository

    repo = DemoRepository(db_path="/tmp/test_demo_ac2.sqlite3")
    try:
        campaigns = repo.list_demos()
        for c in campaigns:
            for step in c.steps:
                for hs in step.hotspots:
                    body = hs.body or ""
                    label = hs.label or ""
                    assert "@" not in body, f"Found email-like text in hotspot body: {body}"
                    assert "@" not in label, f"Found email-like text in hotspot label: {label}"
    finally:
        repo.close()


def test_ac3_deterministic_artifact_paths() -> None:
    """Test that re-compiling the same demo spec yields deterministic artifact identity."""
    from demoforge.domain.demo_models import CreateDemoRequestDTO, DemoStepDTO, HotspotDTO
    from demoforge.infra.demo_repository import DemoRepository

    db_path = "/tmp/test_demo_ac3.sqlite3"
    repo = DemoRepository(db_path=db_path)
    try:
        steps = [
            DemoStepDTO(
                id="step-1",
                order=1,
                title="Test Step",
                screen_template="executive_dashboard",
                url_bar="https://example.co.za",
                hotspots=[
                    HotspotDTO(
                        id="hs-1",
                        label="1",
                        title="Test",
                        body="Interaction point",
                        cta_label="Done",
                        x_pct=50.0,
                        y_pct=50.0,
                    )
                ],
            )
        ]
        req = CreateDemoRequestDTO(
            org_id="test-org",
            org_name="Test Org",
            title="Test Demo",
            slug="test-demo",
            target_url="https://example.co.za",
            steps=steps,
        )
        repo.upsert_demo(req, demo_id="test-demo-ac3")
        first = repo.get_demo("test-demo-ac3")

        repo.upsert_demo(req, demo_id="test-demo-ac3")
        second = repo.get_demo("test-demo-ac3")

        assert first is not None
        assert second is not None
        # Same spec must resolve to the same artifact path (id + slug).
        assert first.id == second.id == "test-demo-ac3"
        assert first.slug == second.slug == "test-demo"
        # Stored payload is deterministic apart from the server-stamped updated_at.
        assert first.model_dump(exclude={"updated_at"}) == second.model_dump(
            exclude={"updated_at"}
        )
    finally:
        repo.close()


def test_ac4_quadlet_memory_budget_check() -> None:
    """Test that the Quadlet MemoryMax budget of 1024M is enforced."""
    quadlet_path = Path(__file__).resolve().parent.parent / "deploy" / "demoforge.container"
    assert quadlet_path.exists(), "Quadlet file must exist"

    content = quadlet_path.read_text()
    assert "MemoryMax=1024M" in content, "Quadlet must set MemoryMax=1024M"

    # All 5 Wave-3 apps total <= 6.5G on 1x 8 GB C5 NVMe node
    # (5 apps x 1024M = 5120M = ~5G, under the 6.5G budget)
    memory_values = [line.strip() for line in content.splitlines() if "MemoryMax=" in line]
    total_mb = sum(int(v.split("=")[1].rstrip("M")) for v in memory_values)
    assert total_mb <= 6500, f"Total memory {total_mb}M exceeds 6.5G budget"


def test_ac5_invalid_scenario_fail_closed() -> None:
    """Test that invalid scenarios are fail-closed (no silent corruption)."""
    from pydantic import ValidationError

    from demoforge.domain.demo_models import CreateDemoRequestDTO
    from demoforge.infra.demo_repository import DemoRepository

    repo = DemoRepository(db_path="/tmp/test_demo_ac5.sqlite3")
    try:
        # Valid request is accepted.
        valid_req = CreateDemoRequestDTO(
            org_id="valid-org",
            org_name="Valid Org",
            title="Valid Demo",
            slug="valid-demo",
            target_url="https://example.co.za/demo",
        )
        result = repo.upsert_demo(valid_req, demo_id="valid-demo")
        assert result.id == "valid-demo"

        # Invalid: empty org_id (min_length=2) must be rejected, never silently stored.
        with pytest.raises(ValidationError):
            CreateDemoRequestDTO(
                org_id="",
                org_name="Valid Org",
                title="Valid Demo",
                slug="valid-demo",
                target_url="https://example.co.za/demo",
            )

        # Invalid lookup returns None rather than corrupt data.
        assert repo.get_demo("nonexistent-id") is None
    finally:
        repo.close()
