"""SQLite WAL repository for DemoForge interactive demo campaigns."""

from __future__ import annotations

import json
import re
import sqlite3
from datetime import UTC, datetime
from pathlib import Path

from demoforge.domain.demo_models import (
    CreateDemoRequestDTO,
    DemoCampaignDTO,
    DemoStepDTO,
    HotspotDTO,
)


def _seed_campaigns() -> list[DemoCampaignDTO]:
    now = datetime.now(UTC).isoformat()
    return [
        DemoCampaignDTO(
            id="demo-meridian-zero-trust",
            org_id="meridian-cloud",
            org_name="Meridian Cloud Corp",
            title="Zero-Trust Cloud Control Plane Walkthrough",
            slug="meridian-zero-trust-control-plane",
            status="PUBLISHED",
            owner_role="Principal Solutions Engineer",
            target_url="https://console.meridiancloud.co.za/control-plane",
            updated_at=now,
            views=1482,
            completions=1126,
            avg_duration_sec=84,
            pipeline_zar_cents=485000000,
            steps=[
                DemoStepDTO(
                    id="step-1",
                    order=1,
                    title="Executive Risk Posture & Live SLA Telemetry",
                    screen_template="executive_dashboard",
                    url_bar="https://console.meridiancloud.co.za/overview",
                    duration_sec=14,
                    narration=(
                        "Welcome to Meridian Cloud Control Plane. Security leaders inspect "
                        "real-time cluster compliance, regional latency, and zero-trust posture "
                        "from a single unified command surface."
                    ),
                    hotspots=[
                        HotspotDTO(
                            id="hs-1a",
                            label="1",
                            title="Real-Time Compliance Score",
                            body=(
                                "Every regional workload is continuously verified against POPIA "
                                "and ISO 27001 controls with sub-second drift alerting."
                            ),
                            cta_label="Inspect API Keys",
                            x_pct=28.0,
                            y_pct=34.0,
                            placement="right",
                        ),
                        HotspotDTO(
                            id="hs-1b",
                            label="2",
                            title="Sovereign Region Pinning",
                            body=(
                                "Verify Johannesburg and Cape Town data residency guarantees "
                                "without cross-border telemetry egress."
                            ),
                            cta_label="Continue",
                            x_pct=72.0,
                            y_pct=58.0,
                            placement="left",
                        ),
                    ],
                ),
                DemoStepDTO(
                    id="step-2",
                    order=2,
                    title="Scoped API Key & mTLS Credential Provisioning",
                    screen_template="api_provisioning",
                    url_bar="https://console.meridiancloud.co.za/security/credentials",
                    duration_sec=15,
                    narration=(
                        "Next, platform engineers issue short-lived, least-privilege API keys "
                        "with automatic 24-hour rotation and hardware-backed mTLS certificates."
                    ),
                    hotspots=[
                        HotspotDTO(
                            id="hs-2a",
                            label="1",
                            title="Generate Scoped Token",
                            body=(
                                "Bind credentials to specific CIDR ranges, environment tags, "
                                "and idempotency policies in two clicks."
                            ),
                            cta_label="Review RBAC Matrix",
                            x_pct=66.0,
                            y_pct=32.0,
                            placement="bottom",
                        ),
                    ],
                ),
                DemoStepDTO(
                    id="step-3",
                    order=3,
                    title="Multi-Tenant RBAC & Approval Policy Matrix",
                    screen_template="rbac_matrix",
                    url_bar="https://console.meridiancloud.co.za/iam/policies",
                    duration_sec=14,
                    narration=(
                        "Role-based access policies enforce dual-control approvals for "
                        "production releases, billing changes, and customer data exports."
                    ),
                    hotspots=[
                        HotspotDTO(
                            id="hs-3a",
                            label="1",
                            title="Dual-Control Production Gate",
                            body=(
                                "Require explicit CISO or Lead SRE cryptographic sign-off "
                                "before mutating production routing rules."
                            ),
                            cta_label="Export Audit Trail",
                            x_pct=48.0,
                            y_pct=46.0,
                            placement="bottom",
                        ),
                    ],
                ),
                DemoStepDTO(
                    id="step-4",
                    order=4,
                    title="Tamper-Evident SHA-256 Audit Ledger Export",
                    screen_template="audit_export",
                    url_bar="https://console.meridiancloud.co.za/compliance/ledger",
                    duration_sec=13,
                    narration=(
                        "Auditors export cryptographically chained SHA-256 receipts ready for "
                        "board governance packs and regulatory inspection."
                    ),
                    hotspots=[
                        HotspotDTO(
                            id="hs-4a",
                            label="1",
                            title="Download Signed Evidence Pack",
                            body=(
                                "Export deterministic JSON and PDF audit bundles with zero "
                                "manual spreadsheet reconciliation."
                            ),
                            cta_label="Verify Deployment Gate",
                            x_pct=74.0,
                            y_pct=28.0,
                            placement="left",
                        ),
                    ],
                ),
                DemoStepDTO(
                    id="step-5",
                    order=5,
                    title="Production Release Readiness & Go-Live Sign-Off",
                    screen_template="deployment_gate",
                    url_bar="https://console.meridiancloud.co.za/releases/v4-2",
                    duration_sec=12,
                    narration=(
                        "Finally, automated pre-flight checks confirm zero regressions before "
                        "promoting the release across all enterprise tenants."
                    ),
                    hotspots=[
                        HotspotDTO(
                            id="hs-5a",
                            label="1",
                            title="Promote to Production",
                            body=(
                                "All 42 automated contract, latency, and security gates have "
                                "passed. Book a live architecture review with our team."
                            ),
                            cta_label="Book Enterprise Review",
                            x_pct=56.0,
                            y_pct=62.0,
                            placement="top",
                        ),
                    ],
                ),
            ],
        ),
        DemoCampaignDTO(
            id="demo-apex-treasury-settlement",
            org_id="apex-fintech",
            org_name="Apex FinTech Holdings",
            title="Real-Time ZAR Treasury & Instant EFT Settlement Tour",
            slug="apex-zar-treasury-settlement",
            status="PUBLISHED",
            owner_role="Enterprise Account Executive",
            target_url="https://treasury.apexfintech.co.za/settlements",
            updated_at=now,
            views=940,
            completions=694,
            avg_duration_sec=71,
            pipeline_zar_cents=312000000,
            steps=[
                DemoStepDTO(
                    id="apex-step-1",
                    order=1,
                    title="Intraday Liquidity & Integer-Cent Settlement Ledger",
                    screen_template="executive_dashboard",
                    url_bar="https://treasury.apexfintech.co.za/liquidity",
                    duration_sec=14,
                    narration=(
                        "Monitor real-time ZAR clearing balances in exact 64-bit integer cents "
                        "with zero floating-point rounding drift."
                    ),
                    hotspots=[
                        HotspotDTO(
                            id="apex-hs-1",
                            label="1",
                            title="Instant EFT Clearing Pool",
                            body=(
                                "Track incoming Ozow, Stitch, and PayShap rails with automated "
                                "reconciliation receipts."
                            ),
                            cta_label="Inspect Payout Rules",
                            x_pct=34.0,
                            y_pct=42.0,
                            placement="right",
                        ),
                    ],
                ),
                DemoStepDTO(
                    id="apex-step-2",
                    order=2,
                    title="Dual-Signature Disbursement Authorization",
                    screen_template="rbac_matrix",
                    url_bar="https://treasury.apexfintech.co.za/approvals",
                    duration_sec=13,
                    narration=(
                        "Enforce tiered treasury sign-off thresholds above R250,000 with "
                        "immutable Idempotency-Key replay protection."
                    ),
                    hotspots=[
                        HotspotDTO(
                            id="apex-hs-2",
                            label="1",
                            title="CFO Approval Threshold",
                            body=(
                                "High-value disbursements automatically route to dual hardware "
                                "key approval before bank rail submission."
                            ),
                            cta_label="Export SARB Report",
                            x_pct=58.0,
                            y_pct=48.0,
                            placement="bottom",
                        ),
                    ],
                ),
                DemoStepDTO(
                    id="apex-step-3",
                    order=3,
                    title="Automated Reconciliation & Audit Export",
                    screen_template="audit_export",
                    url_bar="https://treasury.apexfintech.co.za/reports/reconcile",
                    duration_sec=12,
                    narration=(
                        "Close daily treasury books in seconds with cryptographically signed "
                        "settlement ledgers."
                    ),
                    hotspots=[
                        HotspotDTO(
                            id="apex-hs-3",
                            label="1",
                            title="Export Daily Ledger",
                            body=(
                                "Download GAAP and IFRS compliant settlement exports in CSV, "
                                "JSON, or signed PDF."
                            ),
                            cta_label="Schedule Treasury Demo",
                            x_pct=70.0,
                            y_pct=32.0,
                            placement="left",
                        ),
                    ],
                ),
            ],
        ),
        DemoCampaignDTO(
            id="demo-sovereign-popia-portal",
            org_id="sovereign-gov",
            org_name="Sovereign GovTech Services",
            title="POPIA Citizen DSAR & Records Compliance Studio",
            slug="sovereign-popia-dsar-portal",
            status="DRAFT",
            owner_role="Information Officer",
            target_url="https://compliance.sovereigngov.co.za/dsar",
            updated_at=now,
            views=318,
            completions=241,
            avg_duration_sec=62,
            pipeline_zar_cents=175000000,
            steps=[
                DemoStepDTO(
                    id="gov-step-1",
                    order=1,
                    title="POPIA Section 19 Intake & Sub-500ms Erasure",
                    screen_template="audit_export",
                    url_bar="https://compliance.sovereigngov.co.za/dsar/queue",
                    duration_sec=14,
                    narration=(
                        "Process citizen data subject access and erasure requests with "
                        "cryptographic proof of completion under 500 milliseconds."
                    ),
                    hotspots=[
                        HotspotDTO(
                            id="gov-hs-1",
                            label="1",
                            title="Automated Erasure Verification",
                            body=(
                                "Revoke identity keys and generate a tamper-evident POPIA "
                                "compliance certificate automatically."
                            ),
                            cta_label="Review Governance Gate",
                            x_pct=42.0,
                            y_pct=44.0,
                            placement="right",
                        ),
                    ],
                ),
                DemoStepDTO(
                    id="gov-step-2",
                    order=2,
                    title="AGSA Clean-Audit Readiness Gate",
                    screen_template="deployment_gate",
                    url_bar="https://compliance.sovereigngov.co.za/audit-gate",
                    duration_sec=12,
                    narration=(
                        "Confirm all statutory retention policies and encryption keys meet "
                        "Auditor-General standards before release."
                    ),
                    hotspots=[
                        HotspotDTO(
                            id="gov-hs-2",
                            label="1",
                            title="Sign Clean-Audit Attestation",
                            body=(
                                "Lock the quarterly evidence package for departmental "
                                "accounting officer sign-off."
                            ),
                            cta_label="Complete Walkthrough",
                            x_pct=60.0,
                            y_pct=58.0,
                            placement="top",
                        ),
                    ],
                ),
            ],
        ),
    ]


class DemoRepository:
    """Thread-safe SQLite WAL repository storing interactive demo campaigns."""

    def __init__(self, db_path: str | Path = ":memory:") -> None:
        self._db_path = str(db_path)
        self._conn = sqlite3.connect(self._db_path, check_same_thread=False)
        self._conn.row_factory = sqlite3.Row
        self._init_schema()
        self._seed_if_empty()

    def _init_schema(self) -> None:
        self._conn.execute("PRAGMA journal_mode=WAL;")
        self._conn.execute(
            """
            CREATE TABLE IF NOT EXISTS demo_campaigns (
                id TEXT PRIMARY KEY,
                org_id TEXT NOT NULL,
                slug TEXT NOT NULL,
                status TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                payload_json TEXT NOT NULL
            )
            """
        )
        self._conn.commit()

    def _seed_if_empty(self) -> None:
        row = self._conn.execute("SELECT COUNT(*) AS cnt FROM demo_campaigns").fetchone()
        if row and int(row["cnt"]) > 0:
            return
        for campaign in _seed_campaigns():
            self._save_campaign(campaign)

    def _save_campaign(self, campaign: DemoCampaignDTO) -> DemoCampaignDTO:
        self._conn.execute(
            """
            INSERT OR REPLACE INTO demo_campaigns (
                id, org_id, slug, status, updated_at, payload_json
            ) VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                campaign.id,
                campaign.org_id,
                campaign.slug,
                campaign.status,
                campaign.updated_at,
                json.dumps(campaign.model_dump()),
            ),
        )
        self._conn.commit()
        return campaign

    def list_demos(self, org_id: str | None = None) -> list[DemoCampaignDTO]:
        if org_id:
            rows = self._conn.execute(
                "SELECT payload_json FROM demo_campaigns WHERE org_id = ? ORDER BY updated_at DESC",
                (org_id,),
            ).fetchall()
        else:
            rows = self._conn.execute(
                "SELECT payload_json FROM demo_campaigns ORDER BY updated_at DESC"
            ).fetchall()
        return [DemoCampaignDTO.model_validate_json(r["payload_json"]) for r in rows]

    def get_demo(self, demo_id: str) -> DemoCampaignDTO | None:
        row = self._conn.execute(
            "SELECT payload_json FROM demo_campaigns WHERE id = ?",
            (demo_id,),
        ).fetchone()
        if row is None:
            return None
        return DemoCampaignDTO.model_validate_json(row["payload_json"])

    def upsert_demo(
        self, payload: CreateDemoRequestDTO, demo_id: str | None = None
    ) -> DemoCampaignDTO:
        slug_base = payload.slug or re.sub(r"[^a-z0-9]+", "-", payload.title.lower()).strip("-")
        resolved_id = demo_id or payload.id or f"demo-{slug_base[:36]}"
        existing = self.get_demo(resolved_id)
        now = datetime.now(UTC).isoformat()
        campaign = DemoCampaignDTO(
            id=resolved_id,
            org_id=payload.org_id,
            org_name=payload.org_name,
            title=payload.title,
            slug=slug_base or resolved_id,
            status=payload.status,
            owner_role=payload.owner_role,
            target_url=payload.target_url,
            updated_at=now,
            views=existing.views if existing else 0,
            completions=existing.completions if existing else 0,
            avg_duration_sec=existing.avg_duration_sec if existing else 45,
            pipeline_zar_cents=existing.pipeline_zar_cents if existing else 0,
            steps=payload.steps,
        )
        return self._save_campaign(campaign)

    def delete_demo(self, demo_id: str) -> bool:
        cur = self._conn.execute("DELETE FROM demo_campaigns WHERE id = ?", (demo_id,))
        self._conn.commit()
        return cur.rowcount > 0

    def close(self) -> None:
        self._conn.close()
