"""Domain DTOs for DemoForge Interactive Product Demo Storyboards."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Literal

from pydantic import BaseModel, Field


class HotspotDTO(BaseModel):
    """Interactive click-through hotspot anchored to a storyboard step."""

    id: str = Field(..., min_length=1, max_length=64)
    label: str = Field(..., min_length=1, max_length=32)
    title: str = Field(..., min_length=1, max_length=120)
    body: str = Field(..., min_length=1, max_length=400)
    cta_label: str = Field(default="Next Step", min_length=1, max_length=48)
    x_pct: float = Field(..., ge=5.0, le=95.0)
    y_pct: float = Field(..., ge=5.0, le=95.0)
    placement: Literal["top", "bottom", "left", "right"] = "bottom"
    pulse: bool = True


class DemoStepDTO(BaseModel):
    """Single interactive screen step inside a product demo storyboard."""

    id: str = Field(..., min_length=1, max_length=64)
    order: int = Field(..., ge=1, le=100)
    title: str = Field(..., min_length=1, max_length=120)
    screen_template: Literal[
        "executive_dashboard",
        "api_provisioning",
        "rbac_matrix",
        "audit_export",
        "deployment_gate",
    ] = "executive_dashboard"
    url_bar: str = Field(..., min_length=1, max_length=256)
    duration_sec: int = Field(default=12, ge=3, le=180)
    narration: str = Field(default="", max_length=800)
    hotspots: list[HotspotDTO] = Field(default_factory=list)


class DemoCampaignDTO(BaseModel):
    """Multi-tenant enterprise interactive demo campaign with ZAR-cent attribution."""

    id: str = Field(..., min_length=2, max_length=64)
    org_id: str = Field(..., min_length=2, max_length=64)
    org_name: str = Field(..., min_length=2, max_length=120)
    title: str = Field(..., min_length=2, max_length=160)
    slug: str = Field(..., min_length=2, max_length=96)
    status: Literal["PUBLISHED", "DRAFT", "ARCHIVED"] = "PUBLISHED"
    owner_role: str = Field(default="Solutions Engineer", max_length=64)
    target_url: str = Field(..., min_length=1, max_length=512)
    updated_at: str = Field(default_factory=lambda: datetime.now(UTC).isoformat())
    views: int = Field(default=0, ge=0)
    completions: int = Field(default=0, ge=0)
    avg_duration_sec: int = Field(default=68, ge=0)
    pipeline_zar_cents: int = Field(default=0, ge=0)
    steps: list[DemoStepDTO] = Field(default_factory=list)


class CreateDemoRequestDTO(BaseModel):
    """Payload for creating or updating an interactive demo campaign."""

    id: str | None = Field(default=None, max_length=64)
    org_id: str = Field(..., min_length=2, max_length=64)
    org_name: str = Field(..., min_length=2, max_length=120)
    title: str = Field(..., min_length=2, max_length=160)
    slug: str | None = Field(default=None, max_length=96)
    status: Literal["PUBLISHED", "DRAFT", "ARCHIVED"] = "DRAFT"
    owner_role: str = Field(default="Solutions Engineer", max_length=64)
    target_url: str = Field(..., min_length=1, max_length=512)
    steps: list[DemoStepDTO] = Field(default_factory=list)
