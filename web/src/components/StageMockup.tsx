import React from "react";
import type { DemoStep, Hotspot } from "../types";

interface StageMockupProps {
  step: DemoStep;
  selectedHotspotId: string | null;
  mode: "edit" | "preview";
  onSelectHotspot: (id: string) => void;
  onHotspotCtaClick?: (hotspot: Hotspot) => void;
  onStageClick?: (xPct: number, yPct: number) => void;
}

function renderTemplateBody(template: DemoStep["screen_template"]) {
  if (template === "api_provisioning") {
    return (
      <div className="mock-grid">
        <div className="mock-panel mock-panel-wide">
          <div className="mock-panel-head">
            <span className="mock-kicker">Scoped mTLS & API Credentials</span>
            <span className="mock-pill mock-pill-violet">Auto-Rotate 24h</span>
          </div>
          <div className="mock-table">
            <div className="mock-row mock-row-head">
              <span>Credential Key</span>
              <span>Scope</span>
              <span>CIDR Lock</span>
              <span>Status</span>
            </div>
            <div className="mock-row">
              <span className="mono">df_live_98a4...f12c</span>
              <span>deploy:read, audit:export</span>
              <span className="mono">10.42.0.0/16</span>
              <span className="mock-status-ok">ACTIVE</span>
            </div>
            <div className="mock-row">
              <span className="mono">df_mtls_41b9...e80a</span>
              <span>controlplane:write</span>
              <span className="mono">196.25.1.0/24</span>
              <span className="mock-status-ok">VERIFIED</span>
            </div>
            <div className="mock-row">
              <span className="mono">df_ci_72c1...09d4</span>
              <span>release:gate</span>
              <span className="mono">172.18.0.0/16</span>
              <span className="mock-status-warn">ROTATING</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (template === "rbac_matrix") {
    return (
      <div className="mock-grid">
        <div className="mock-panel mock-panel-wide">
          <div className="mock-panel-head">
            <span className="mock-kicker">Multi-Tenant RBAC & Dual-Control Policy Matrix</span>
            <span className="mock-pill mock-pill-ok">2-of-3 Quorum Enforced</span>
          </div>
          <div className="mock-table">
            <div className="mock-row mock-row-head">
              <span>Policy Domain</span>
              <span>Workspace Admin</span>
              <span>Solutions Eng.</span>
              <span>Auditor</span>
            </div>
            <div className="mock-row">
              <span>Publish Production Demo</span>
              <span className="mock-status-ok">ALLOW + SIGN</span>
              <span className="mock-status-warn">APPROVAL REQ</span>
              <span className="mock-muted">DENY</span>
            </div>
            <div className="mock-row">
              <span>POPIA Identity Erasure</span>
              <span className="mock-status-ok">ALLOW (&lt;500ms)</span>
              <span className="mock-muted">DENY</span>
              <span className="mock-muted">READ LOGS</span>
            </div>
            <div className="mock-row">
              <span>SHA-256 Receipt Audit</span>
              <span className="mock-status-ok">ALLOW</span>
              <span className="mock-status-ok">ALLOW</span>
              <span className="mock-status-ok">ALLOW</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (template === "audit_export") {
    return (
      <div className="mock-grid">
        <div className="mock-panel mock-panel-wide">
          <div className="mock-panel-head">
            <span className="mock-kicker">Tamper-Evident SHA-256 Compliance Ledger</span>
            <span className="mock-pill mock-pill-violet">SQLite WAL Verified</span>
          </div>
          <div className="mock-kpi-strip">
            <div className="mock-mini-kpi">
              <span className="mock-muted">Verified Receipts</span>
              <strong className="tabular">14,892</strong>
            </div>
            <div className="mock-mini-kpi">
              <span className="mock-muted">Chain Integrity</span>
              <strong className="tabular">100.0%</strong>
            </div>
            <div className="mock-mini-kpi">
              <span className="mock-muted">Erasure SLA</span>
              <strong className="tabular">142 ms</strong>
            </div>
          </div>
          <div className="mock-table">
            <div className="mock-row">
              <span className="mono">sha256:9f86d081...4a1b</span>
              <span>POPIA Retention Snapshot</span>
              <span className="mock-status-ok">SIGNED</span>
            </div>
            <div className="mock-row">
              <span className="mono">sha256:4b227777...8c91</span>
              <span>Release Gate v4.2 Bundle</span>
              <span className="mock-status-ok">SIGNED</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (template === "deployment_gate") {
    return (
      <div className="mock-grid">
        <div className="mock-panel mock-panel-wide">
          <div className="mock-panel-head">
            <span className="mock-kicker">Production Release Gate v4.2.0</span>
            <span className="mock-pill mock-pill-ok">42 / 42 Checks Passed</span>
          </div>
          <div className="mock-checks">
            <div className="mock-check-item">
              <span className="mock-status-ok">PASS</span>
              <span>Tea E2E Contract Suite (Zero Regressions)</span>
              <span className="mono tabular">184 ms</span>
            </div>
            <div className="mock-check-item">
              <span className="mock-status-ok">PASS</span>
              <span>WCAG 2.2 AAA Contrast & Keyboard Navigation</span>
              <span className="mono tabular">100%</span>
            </div>
            <div className="mock-check-item">
              <span className="mock-status-ok">PASS</span>
              <span>Zero-Egress Sovereign Telemetry Boundary</span>
              <span className="mono tabular">0 leaks</span>
            </div>
            <div className="mock-check-item">
              <span className="mock-status-ok">PASS</span>
              <span>Integer ZAR-Cent Unit Economics Verification</span>
              <span className="mono tabular">Verified</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mock-grid">
      <div className="mock-kpi-strip">
        <div className="mock-mini-kpi">
          <span className="mock-muted">Compliance Posture</span>
          <strong className="tabular">99.8%</strong>
        </div>
        <div className="mock-mini-kpi">
          <span className="mock-muted">af-south-1 Latency</span>
          <strong className="tabular">18 ms</strong>
        </div>
        <div className="mock-mini-kpi">
          <span className="mock-muted">Active Tenants</span>
          <strong className="tabular">128</strong>
        </div>
        <div className="mock-mini-kpi">
          <span className="mock-muted">Zero-Trust Drift</span>
          <strong className="tabular">0</strong>
        </div>
      </div>
      <div className="mock-panel mock-panel-wide">
        <div className="mock-panel-head">
          <span className="mock-kicker">Regional Cluster Health & Residency Telemetry</span>
          <span className="mock-pill mock-pill-ok">Sovereign Locked</span>
        </div>
        <div className="mock-bars">
          {[
            { label: "JHB Primary Core", pct: 96 },
            { label: "CPT Failover Mesh", pct: 92 },
            { label: "PTA Compliance Vault", pct: 99 },
            { label: "Edge WAF PoPs", pct: 88 },
          ].map((bar) => (
            <div key={bar.label} className="mock-bar-row">
              <span>{bar.label}</span>
              <div className="mock-bar-track">
                <div className="mock-bar-fill" style={{ width: `${bar.pct}%` }} />
              </div>
              <span className="tabular mono">{bar.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StageMockup({
  step,
  selectedHotspotId,
  mode,
  onSelectHotspot,
  onHotspotCtaClick,
  onStageClick,
}: StageMockupProps) {
  function handleCanvasClick(e: React.MouseEvent<HTMLDivElement>) {
    if (mode !== "edit" || !onStageClick) return;
    if ((e.target as HTMLElement).closest(".hotspot-anchor")) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.min(92, Math.max(8, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const yPct = Math.min(90, Math.max(10, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
    onStageClick(xPct, yPct);
  }

  return (
    <div className="stage-browser">
      <div className="stage-chrome">
        <div className="stage-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="stage-url mono">{step.url_bar}</div>
        <div className="stage-meta tabular">Step {step.order} | {step.duration_sec}s</div>
      </div>

      <div
        className={mode === "edit" ? "stage-canvas stage-canvas-editable" : "stage-canvas"}
        onClick={handleCanvasClick}
        role="region"
        aria-label={`Interactive product screen: ${step.title}`}
      >
        <div className="stage-screen-header">
          <div>
            <div className="mock-eyebrow">ENTERPRISE CONTROL PLANE</div>
            <h3 className="mock-screen-title">{step.title}</h3>
          </div>
          <span className="mock-badge-live">LIVE ENVIRONMENT</span>
        </div>

        {renderTemplateBody(step.screen_template)}

        {step.hotspots.map((hs) => {
          const isSelected = hs.id === selectedHotspotId;
          return (
            <div
              key={hs.id}
              className="hotspot-anchor"
              style={{ left: `${hs.x_pct}%`, top: `${hs.y_pct}%` }}
            >
              <button
                type="button"
                className={`hotspot-pin ${isSelected ? "hotspot-pin-active" : ""} ${hs.pulse ? "hotspot-pin-pulse" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectHotspot(hs.id);
                }}
                aria-label={`Hotspot ${hs.label}: ${hs.title}`}
                aria-pressed={isSelected}
              >
                {hs.label}
              </button>

              {isSelected && (
                <div className={`hotspot-card hotspot-card-${hs.placement}`} role="dialog" aria-label={hs.title}>
                  <div className="hotspot-card-head">
                    <span className="hotspot-step-tag">Hotspot {hs.label}</span>
                    <span className="tabular mono">{Math.round(hs.x_pct)}%, {Math.round(hs.y_pct)}%</span>
                  </div>
                  <h4 className="hotspot-card-title">{hs.title}</h4>
                  <p className="hotspot-card-body">{hs.body}</p>
                  <div className="hotspot-card-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onHotspotCtaClick?.(hs);
                      }}
                    >
                      {hs.cta_label}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
