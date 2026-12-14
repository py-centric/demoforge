import React, { useState } from "react";
import { BUYER_ACCOUNTS, ROLE_LABELS, formatZarFromCents } from "../data/fallbackData";
import type { DemoCampaign, PopiaRetention, PricingTier, ReceiptItem, RoleId } from "../types";
import { IconCheck, IconCopy, IconDownload, IconShield } from "./Icons";

interface AnalyticsViewProps {
  campaign: DemoCampaign;
  receipts: ReceiptItem[];
  onInspectReceipt: (item: ReceiptItem) => void;
}

export function AnalyticsView({ campaign, receipts, onInspectReceipt }: AnalyticsViewProps) {
  const completionRate =
    campaign.views > 0 ? Math.round((campaign.completions / campaign.views) * 100) : 0;

  const funnelSteps = campaign.steps.map((s, idx) => {
    const retention = Math.max(42, 100 - idx * 8);
    const viewers = Math.round((campaign.views * retention) / 100);
    return {
      order: idx + 1,
      title: s.title,
      retention,
      viewers,
    };
  });

  return (
    <div className="stack-lg">
      <section className="kpi-grid" aria-label="Buyer Engagement KPIs">
        <div className="panel kpi-card">
          <div className="kpi-label">Total Buyer Views</div>
          <div className="kpi-value tabular">{campaign.views.toLocaleString("en-ZA")}</div>
          <div className="kpi-delta">+18.4% vs prior 30d</div>
        </div>
        <div className="panel kpi-card">
          <div className="kpi-label">Walkthrough Completion</div>
          <div className="kpi-value tabular">{completionRate}%</div>
          <div className="kpi-delta tabular">{campaign.completions.toLocaleString("en-ZA")} completed</div>
        </div>
        <div className="panel kpi-card">
          <div className="kpi-label">Avg. Engagement Duration</div>
          <div className="kpi-value tabular">{campaign.avg_duration_sec}s</div>
          <div className="kpi-delta">Target SLA &gt;= 60s</div>
        </div>
        <div className="panel kpi-card">
          <div className="kpi-label">Influenced Pipeline (ZAR)</div>
          <div className="kpi-value tabular">{formatZarFromCents(campaign.pipeline_zar_cents)}</div>
          <div className="kpi-delta">Integer ZAR-cent ledger</div>
        </div>
      </section>

      <div className="analytics-two-col">
        <section className="panel" aria-label="Step Drop-Off Funnel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Step-by-Step Buyer Drop-Off Funnel</h2>
              <p className="panel-sub">Completion retention across {campaign.steps.length} interactive scenes</p>
            </div>
          </div>
          <div className="funnel-list">
            {funnelSteps.map((row) => (
              <div key={row.order} className="funnel-row">
                <div className="funnel-meta">
                  <span className="step-index tabular">0{row.order}</span>
                  <span className="funnel-title">{row.title}</span>
                  <span className="tabular mono">{row.viewers.toLocaleString("en-ZA")} ({row.retention}%)</span>
                </div>
                <div className="funnel-track">
                  <div className="funnel-fill" style={{ width: `${row.retention}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel" aria-label="Enterprise Buyer Account Engagement">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Top Enterprise Buyer Accounts</h2>
              <p className="panel-sub">Multi-stakeholder demo engagement attribution</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Account</th>
                  <th scope="col">Champions</th>
                  <th scope="col">Completion</th>
                  <th scope="col">Stage</th>
                  <th scope="col">Pipeline</th>
                </tr>
              </thead>
              <tbody>
                {BUYER_ACCOUNTS.map((acc) => (
                  <tr key={acc.account}>
                    <td>
                      <div className="cell-strong">{acc.account}</div>
                      <div className="cell-sub">{acc.industry}</div>
                    </td>
                    <td className="tabular">{acc.champions}</td>
                    <td className="tabular">{acc.completionPct}%</td>
                    <td>
                      <span className="status-pill status-published">{acc.stage}</span>
                    </td>
                    <td className="tabular mono">{formatZarFromCents(acc.valueZarCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="panel" aria-label="SHA-256 Render Evaluation Receipts">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">SHA-256 Render Plan & Compliance Receipts (SQLite WAL)</h2>
            <p className="panel-sub">Immutable execution receipts from POST /v1/evaluate with Idempotency-Key</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Status</th>
                <th scope="col">Workspace</th>
                <th scope="col">Target URL</th>
                <th scope="col">Risk Score</th>
                <th scope="col">Est. Value</th>
                <th scope="col">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {receipts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-cell">
                    No render evaluations recorded yet. Click "Compile 60fps Plan" in the Storyboard Editor to generate a verified SHA-256 receipt.
                  </td>
                </tr>
              ) : (
                receipts.map((item) => (
                  <tr key={item.sha256_receipt}>
                    <td>
                      <span className={`status-pill ${item.status === "PASS" ? "status-published" : "status-draft"}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="mono">{item.workspace_id}</td>
                    <td className="mono">{item.target_ref}</td>
                    <td className="tabular">{item.risk_score}/100</td>
                    <td className="tabular mono">{formatZarFromCents(item.estimated_value_zar_cents)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-xs"
                        onClick={() => onInspectReceipt(item)}
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

interface ExportShareViewProps {
  campaign: DemoCampaign;
}

export function ExportShareView({ campaign }: ExportShareViewProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const embedHtml = `<iframe src="${campaign.target_url}?embed=demoforge&campaign=${campaign.slug}" title="${campaign.title}" width="100%" height="640" style="border:1px solid #2e294e;border-radius:12px;" loading="lazy" allow="fullscreen"></iframe>`;

  const videoScript = [
    `HOST: Welcome to the interactive walkthrough for ${campaign.title}.`,
    ...campaign.steps.map((s, idx) => `HOST: [Step ${idx + 1} - ${s.title}] ${s.narration}`),
  ].join("\n\n");

  const storyboardJson = JSON.stringify(campaign, null, 2);

  function copyText(key: string, text: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  }

  function downloadFile(filename: string, content: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="export-grid">
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Responsive Website Embed (HTML Iframe)</h2>
            <p className="panel-sub">Drop directly into marketing pages, Notion, or enterprise partner portals</p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => copyText("html", embedHtml)}
          >
            {copiedKey === "html" ? <IconCheck size={14} /> : <IconCopy size={14} />}
            {copiedKey === "html" ? "Copied" : "Copy Embed"}
          </button>
        </div>
        <pre className="code-block"><code>{embedHtml}</code></pre>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Kokoro ONNX Video Narration Script</h2>
            <p className="panel-sub">Ready for cip_voice_studio.py 1080p MP4 + WebVTT synthesis</p>
          </div>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => copyText("script", videoScript)}
            >
              {copiedKey === "script" ? <IconCheck size={14} /> : <IconCopy size={14} />}
              {copiedKey === "script" ? "Copied" : "Copy"}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => downloadFile(`${campaign.slug}_script.txt`, videoScript, "text/plain")}
            >
              <IconDownload size={14} /> Download .txt
            </button>
          </div>
        </div>
        <pre className="code-block"><code>{videoScript}</code></pre>
      </section>

      <section className="panel export-wide">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Deterministic Storyboard Bundle (JSON)</h2>
            <p className="panel-sub">Version-control friendly schema for GitOps and CI/CD demo builds</p>
          </div>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => copyText("json", storyboardJson)}
            >
              {copiedKey === "json" ? <IconCheck size={14} /> : <IconCopy size={14} />}
              {copiedKey === "json" ? "Copied" : "Copy JSON"}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => downloadFile(`${campaign.slug}.json`, storyboardJson, "application/json")}
            >
              <IconDownload size={14} /> Export JSON
            </button>
          </div>
        </div>
        <pre className="code-block code-block-tall"><code>{storyboardJson}</code></pre>
      </section>
    </div>
  );
}

interface SettingsViewProps {
  orgName: string;
  orgId: string;
  role: RoleId;
  pricing: PricingTier;
  popia: PopiaRetention;
  onRevokeIdentity: () => void;
  revokeResult: string | null;
}

export function SettingsView({
  orgName,
  orgId,
  role,
  pricing,
  popia,
  onRevokeIdentity,
  revokeResult,
}: SettingsViewProps) {
  return (
    <div className="export-grid">
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">POPIA Section 19 Data Governance</h2>
            <p className="panel-sub">{popia.act} sovereign execution policy</p>
          </div>
          <span className="status-pill status-published">COMPLIANT</span>
        </div>
        <dl className="kv-list">
          <div>
            <dt>Active Organization</dt>
            <dd>{orgName} (<span className="mono">{orgId}</span>)</dd>
          </div>
          <div>
            <dt>PII Encryption Envelope</dt>
            <dd className="mono">{popia.pii_encryption}</dd>
          </div>
          <div>
            <dt>Statutory Retention Window</dt>
            <dd className="tabular">{popia.retention_days} days</dd>
          </div>
          <div>
            <dt>Right-to-Erasure SLA</dt>
            <dd className="tabular">&lt; {popia.erasure_sla_ms} ms</dd>
          </div>
        </dl>
        <div className="settings-action-row">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={role !== "admin"}
            onClick={onRevokeIdentity}
          >
            <IconShield size={14} /> Test Sub-500ms Identity Erasure
          </button>
          {role !== "admin" && (
            <span className="panel-sub">Switch to Workspace Admin role to trigger erasure test.</span>
          )}
        </div>
        {revokeResult && (
          <div className="status-banner" role="status">
            <IconShield size={15} />
            <span>{revokeResult}</span>
          </div>
        )}
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Sovereign Commercial Plan & RBAC</h2>
            <p className="panel-sub">Integer ZAR-cent unit economics & role permissions</p>
          </div>
        </div>
        <dl className="kv-list">
          <div>
            <dt>Subscription Tier</dt>
            <dd className="mono">{pricing.tier_id}</dd>
          </div>
          <div>
            <dt>Monthly ZAR Rate</dt>
            <dd className="tabular mono">{formatZarFromCents(pricing.monthly_zar_cents)} / mo</dd>
          </div>
          <div>
            <dt>Monthly USD Equivalent</dt>
            <dd className="tabular mono">${(pricing.monthly_usd_cents / 100).toLocaleString("en-US")} / mo</dd>
          </div>
          <div>
            <dt>Active Session Role</dt>
            <dd>{ROLE_LABELS[role].label} - {ROLE_LABELS[role].scope}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
