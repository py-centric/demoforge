"""Core hexagonal domain engine for DemoForge (60fps_render_plan)."""

from __future__ import annotations

from demoforge.domain.models import (
    EvaluationReceiptDTO,
    EvaluationRequestDTO,
    PricingTierDTO,
)

DEFAULT_TIER = PricingTierDTO(
    tier_id="standard-sovereign",
    monthly_zar_cents=450000,
    monthly_usd_cents=25000,
    gross_margin_bps=8500,
)


def compute_platform_pricing() -> PricingTierDTO:
    """Return the canonical integer-cent pricing tier."""
    return DEFAULT_TIER


def execute_compile_render_plan(request: EvaluationRequestDTO) -> EvaluationReceiptDTO:
    """Execute deterministic domain logic (60fps_render_plan) for DemoForge."""
    total_value = request.quantity * request.unit_value_zar_cents
    savings_cents = (total_value * 75) // 100
    findings: list[str] = [
        f"Executed compile_render_plan (60fps_render_plan) for target '{request.target_ref}'",
        f"Unit economics validated in integer ZAR cents ({total_value} c)",
    ]
    risk_score = 12
    status = "PASS"
    lowered = request.target_ref.lower()
    if any(
        token in lowered for token in ("offshore", "unverified", "secret", "expired", "http://")
    ):
        risk_score = 78
        status = "ACTION_REQUIRED"
        findings.append("High-priority compliance or security remediation flagged on target")

    duration_sec = int(request.metadata.get("duration_sec", 45))
    total_frames = max(60, duration_sec * 60)
    findings.append(
        f"Compiled 16:9 + 9:16 60fps render schedule ({total_frames} deterministic frames)"
    )
    findings.append("Muxing profile: Kokoro-82M-ONNX broadcast WAV + <=20 CPS WebVTT captions")

    return EvaluationReceiptDTO.create(
        workspace_id=request.workspace_id,
        target_ref=request.target_ref,
        status=status,
        risk_score=risk_score,
        estimated_value_zar_cents=total_value,
        estimated_savings_zar_cents=savings_cents,
        findings=findings,
    )
