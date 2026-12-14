export type ThemeMode = "dark" | "light" | "high-contrast";

export type NavSection = "storyboard" | "preview" | "analytics" | "export" | "settings";

export type RoleId = "admin" | "engineer" | "auditor";

export type ScreenTemplate =
  | "executive_dashboard"
  | "api_provisioning"
  | "rbac_matrix"
  | "audit_export"
  | "deployment_gate";

export interface Organization {
  id: string;
  name: string;
  region: string;
  plan: string;
}

export interface Hotspot {
  id: string;
  label: string;
  title: string;
  body: string;
  cta_label: string;
  x_pct: number;
  y_pct: number;
  placement: "top" | "bottom" | "left" | "right";
  pulse: boolean;
}

export interface DemoStep {
  id: string;
  order: number;
  title: string;
  screen_template: ScreenTemplate;
  url_bar: string;
  duration_sec: number;
  narration: string;
  hotspots: Hotspot[];
}

export interface DemoCampaign {
  id: string;
  org_id: string;
  org_name: string;
  title: string;
  slug: string;
  status: "PUBLISHED" | "DRAFT" | "ARCHIVED";
  owner_role: string;
  target_url: string;
  updated_at: string;
  views: number;
  completions: number;
  avg_duration_sec: number;
  pipeline_zar_cents: number;
  steps: DemoStep[];
}

export interface ReceiptItem {
  sha256_receipt: string;
  workspace_id: string;
  target_ref: string;
  status: string;
  risk_score: number;
  estimated_value_zar_cents: number;
  estimated_savings_zar_cents: number;
  findings: string[];
  generated_at: string;
}

export interface PopiaRetention {
  act: string;
  retention_days: number;
  pii_encryption: string;
  erasure_sla_ms: number;
}

export interface PricingTier {
  tier_id: string;
  monthly_zar_cents: number;
  monthly_usd_cents: number;
  gross_margin_bps: number;
}

export interface BuyerAccountMetric {
  account: string;
  industry: string;
  champions: number;
  completionPct: number;
  avgSec: number;
  stage: "Security Review" | "Executive Sponsor" | "Procurement" | "Evaluation";
  valueZarCents: number;
}
