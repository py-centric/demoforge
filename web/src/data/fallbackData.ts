import type { BuyerAccountMetric, DemoCampaign, Organization, PopiaRetention, PricingTier } from "../types";

export const ORGANIZATIONS: Organization[] = [
  { id: "meridian-cloud", name: "Meridian Cloud Corp", region: "af-south-1 (JHB)", plan: "Enterprise Sovereign" },
  { id: "apex-fintech", name: "Apex FinTech Holdings", region: "af-south-1 (CPT)", plan: "Enterprise Sovereign" },
  { id: "sovereign-gov", name: "Sovereign GovTech Services", region: "af-south-1 (PTA)", plan: "Public Sector Tier" },
];

export const ROLE_LABELS: Record<string, { label: string; scope: string }> = {
  admin: { label: "Workspace Admin", scope: "Full Read/Write + Publish + POPIA Erasure" },
  engineer: { label: "Solutions Engineer", scope: "Edit Storyboards + Export + Render Plans" },
  auditor: { label: "Read-Only Auditor", scope: "Inspect Analytics, Receipts & Compliance" },
};

export const DEFAULT_PRICING: PricingTier = {
  tier_id: "standard-sovereign",
  monthly_zar_cents: 450000,
  monthly_usd_cents: 25000,
  gross_margin_bps: 8500,
};

export const DEFAULT_POPIA: PopiaRetention = {
  act: "POPIA Act 4 of 2013",
  retention_days: 365,
  pii_encryption: "Fernet-AES128-CBC-HMAC-SHA256",
  erasure_sla_ms: 500,
};

export const BUYER_ACCOUNTS: BuyerAccountMetric[] = [
  {
    account: "FirstRand Digital Core",
    industry: "Banking & Capital Markets",
    champions: 9,
    completionPct: 94,
    avgSec: 112,
    stage: "Procurement",
    valueZarCents: 185000000,
  },
  {
    account: "Vodacom Enterprise Cloud",
    industry: "Telecommunications",
    champions: 6,
    completionPct: 86,
    avgSec: 96,
    stage: "Security Review",
    valueZarCents: 142000000,
  },
  {
    account: "Discovery Health Platform",
    industry: "Insurance & HealthTech",
    champions: 5,
    completionPct: 81,
    avgSec: 88,
    stage: "Executive Sponsor",
    valueZarCents: 98000000,
  },
  {
    account: "Nedbank Corporate Treasury",
    industry: "Commercial Banking",
    champions: 4,
    completionPct: 74,
    avgSec: 79,
    stage: "Evaluation",
    valueZarCents: 60000000,
  },
];

export const FALLBACK_CAMPAIGNS: DemoCampaign[] = [
  {
    id: "demo-meridian-zero-trust",
    org_id: "meridian-cloud",
    org_name: "Meridian Cloud Corp",
    title: "Zero-Trust Cloud Control Plane Walkthrough",
    slug: "meridian-zero-trust-control-plane",
    status: "PUBLISHED",
    owner_role: "Principal Solutions Engineer",
    target_url: "https://console.meridiancloud.co.za/control-plane",
    updated_at: new Date().toISOString(),
    views: 1482,
    completions: 1126,
    avg_duration_sec: 84,
    pipeline_zar_cents: 485000000,
    steps: [
      {
        id: "step-1",
        order: 1,
        title: "Executive Risk Posture & Live SLA Telemetry",
        screen_template: "executive_dashboard",
        url_bar: "https://console.meridiancloud.co.za/overview",
        duration_sec: 14,
        narration:
          "Welcome to Meridian Cloud Control Plane. Security leaders inspect real-time cluster compliance, regional latency, and zero-trust posture from a single unified command surface.",
        hotspots: [
          {
            id: "hs-1a",
            label: "1",
            title: "Real-Time Compliance Score",
            body: "Every regional workload is continuously verified against POPIA and ISO 27001 controls with sub-second drift alerting.",
            cta_label: "Inspect API Keys",
            x_pct: 28,
            y_pct: 34,
            placement: "right",
            pulse: true,
          },
          {
            id: "hs-1b",
            label: "2",
            title: "Sovereign Region Pinning",
            body: "Verify Johannesburg and Cape Town data residency guarantees without cross-border telemetry egress.",
            cta_label: "Continue",
            x_pct: 72,
            y_pct: 58,
            placement: "left",
            pulse: true,
          },
        ],
      },
      {
        id: "step-2",
        order: 2,
        title: "Scoped API Key & mTLS Credential Provisioning",
        screen_template: "api_provisioning",
        url_bar: "https://console.meridiancloud.co.za/security/credentials",
        duration_sec: 15,
        narration:
          "Next, platform engineers issue short-lived, least-privilege API keys with automatic 24-hour rotation and hardware-backed mTLS certificates.",
        hotspots: [
          {
            id: "hs-2a",
            label: "1",
            title: "Generate Scoped Token",
            body: "Bind credentials to specific CIDR ranges, environment tags, and idempotency policies in two clicks.",
            cta_label: "Review RBAC Matrix",
            x_pct: 66,
            y_pct: 32,
            placement: "bottom",
            pulse: true,
          },
        ],
      },
      {
        id: "step-3",
        order: 3,
        title: "Multi-Tenant RBAC & Approval Policy Matrix",
        screen_template: "rbac_matrix",
        url_bar: "https://console.meridiancloud.co.za/iam/policies",
        duration_sec: 14,
        narration:
          "Role-based access policies enforce dual-control approvals for production releases, billing changes, and customer data exports.",
        hotspots: [
          {
            id: "hs-3a",
            label: "1",
            title: "Dual-Control Production Gate",
            body: "Require explicit CISO or Lead SRE cryptographic sign-off before mutating production routing rules.",
            cta_label: "Export Audit Trail",
            x_pct: 48,
            y_pct: 46,
            placement: "bottom",
            pulse: true,
          },
        ],
      },
      {
        id: "step-4",
        order: 4,
        title: "Tamper-Evident SHA-256 Audit Ledger Export",
        screen_template: "audit_export",
        url_bar: "https://console.meridiancloud.co.za/compliance/ledger",
        duration_sec: 13,
        narration:
          "Auditors export cryptographically chained SHA-256 receipts ready for board governance packs and regulatory inspection.",
        hotspots: [
          {
            id: "hs-4a",
            label: "1",
            title: "Download Signed Evidence Pack",
            body: "Export deterministic JSON and PDF audit bundles with zero manual spreadsheet reconciliation.",
            cta_label: "Verify Deployment Gate",
            x_pct: 74,
            y_pct: 28,
            placement: "left",
            pulse: true,
          },
        ],
      },
      {
        id: "step-5",
        order: 5,
        title: "Production Release Readiness & Go-Live Sign-Off",
        screen_template: "deployment_gate",
        url_bar: "https://console.meridiancloud.co.za/releases/v4-2",
        duration_sec: 12,
        narration:
          "Finally, automated pre-flight checks confirm zero regressions before promoting the release across all enterprise tenants.",
        hotspots: [
          {
            id: "hs-5a",
            label: "1",
            title: "Promote to Production",
            body: "All 42 automated contract, latency, and security gates have passed. Book a live architecture review with our team.",
            cta_label: "Book Enterprise Review",
            x_pct: 56,
            y_pct: 62,
            placement: "top",
            pulse: true,
          },
        ],
      },
    ],
  },
];

export function formatZarFromCents(cents: number): string {
  const rands = Math.round(cents / 100);
  return `R${rands.toLocaleString("en-ZA")}`;
}
