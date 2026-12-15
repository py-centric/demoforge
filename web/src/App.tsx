import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnalyticsView, ExportShareView, SettingsView } from "./components/AnalyticsAndExportViews";
import {
  IconChart,
  IconKeyboard,
  IconLayers,
  IconPlay,
  IconPlus,
  IconSettings,
  IconShare,
  IconShield,
} from "./components/Icons";
import { PreviewPlayerView, StoryboardEditorView } from "./components/StudioViews";
import {
  DEFAULT_POPIA,
  DEFAULT_PRICING,
  FALLBACK_CAMPAIGNS,
  ORGANIZATIONS,
  ROLE_LABELS,
} from "./data/fallbackData";
import type {
  DemoCampaign,
  DemoStep,
  NavSection,
  PopiaRetention,
  PricingTier,
  ReceiptItem,
  RoleId,
  ThemeMode,
} from "./types";
import "./styles.css";

const THEME_LABELS: Record<ThemeMode, string> = {
  dark: "Obsidian Dark",
  light: "Daylight Ivory",
  "high-contrast": "High-Contrast AAA",
};

export function App() {
  const receiptDialogRef = useRef<HTMLDialogElement | null>(null);
  const shortcutsDialogRef = useRef<HTMLDialogElement | null>(null);

  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [calmMode, setCalmMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem("pycentric_calm_mode") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.dataset.calm = calmMode ? "true" : "false";
    try {
      window.localStorage.setItem("pycentric_calm_mode", String(calmMode));
    } catch {
      // Ignore storage errors
    }
  }, [calmMode]);
  const [section, setSection] = useState<NavSection>("storyboard");
  const [role, setRole] = useState<RoleId>("admin");
  const [orgId, setOrgId] = useState<string>(ORGANIZATIONS[0].id);

  const [campaigns, setCampaigns] = useState<DemoCampaign[]>(FALLBACK_CAMPAIGNS);
  const [activeCampaignId, setActiveCampaignId] = useState<string>(FALLBACK_CAMPAIGNS[0].id);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(
    FALLBACK_CAMPAIGNS[0].steps[0]?.hotspots[0]?.id ?? null
  );

  const [receipts, setReceipts] = useState<ReceiptItem[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptItem | null>(null);
  const [pricing, setPricing] = useState<PricingTier>(DEFAULT_PRICING);
  const [popia, setPopia] = useState<PopiaRetention>(DEFAULT_POPIA);

  const [loading, setLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [evaluating, setEvaluating] = useState<boolean>(false);
  const [evalStatus, setEvalStatus] = useState<string>("");
  const [revokeResult, setRevokeResult] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(true);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document
      .querySelector('meta[name="color-scheme"]')
      ?.setAttribute("content", theme === "light" ? "light" : "dark");
  }, [theme]);

  const loadWorkspaceData = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const [demosRes, receiptsRes, pricingRes, popiaRes] = await Promise.all([
        fetch("/v1/demos"),
        fetch("/v1/receipts"),
        fetch("/v1/pricing"),
        fetch("/v1/popia/retention"),
      ]);
      if (!demosRes.ok) {
        throw new Error(`Control plane returned HTTP ${demosRes.status}`);
      }
      const demosData: DemoCampaign[] = await demosRes.json();
      if (Array.isArray(demosData) && demosData.length > 0) {
        setCampaigns(demosData);
        const firstForOrg = demosData.find((d) => d.org_id === orgId) || demosData[0];
        setOrgId(firstForOrg.org_id);
        setActiveCampaignId(firstForOrg.id);
        setActiveStepIndex(0);
        setSelectedHotspotId(firstForOrg.steps[0]?.hotspots[0]?.id ?? null);
      }
      if (receiptsRes.ok) {
        const rData = await receiptsRes.json();
        if (Array.isArray(rData)) setReceipts(rData);
      }
      if (pricingRes.ok) setPricing(await pricingRes.json());
      if (popiaRes.ok) setPopia(await popiaRes.json());
    } catch (err) {
      setApiError(
        err instanceof Error
          ? `${err.message} - running in local sovereign preview mode.`
          : "API unavailable - running in local sovereign preview mode."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  const orgCampaigns = useMemo(
    () => campaigns.filter((c) => c.org_id === orgId),
    [campaigns, orgId]
  );

  const activeCampaign = useMemo(
    () => orgCampaigns.find((c) => c.id === activeCampaignId) || orgCampaigns[0] || campaigns[0],
    [orgCampaigns, activeCampaignId, campaigns]
  );

  const activeOrg = useMemo(
    () => ORGANIZATIONS.find((o) => o.id === orgId) || ORGANIZATIONS[0],
    [orgId]
  );

  const cycleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : prev === "light" ? "high-contrast" : "dark"));
  }, []);

  const handleSelectOrg = (nextOrgId: string) => {
    setOrgId(nextOrgId);
    const matching = campaigns.filter((c) => c.org_id === nextOrgId);
    if (matching[0]) {
      setActiveCampaignId(matching[0].id);
      setActiveStepIndex(0);
      setSelectedHotspotId(matching[0].steps[0]?.hotspots[0]?.id ?? null);
    }
  };

  const handleUpdateStep = (stepIndex: number, updated: DemoStep) => {
    if (!activeCampaign) return;
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id !== activeCampaign.id) return c;
        const nextSteps = c.steps.map((s, idx) => (idx === stepIndex ? updated : s));
        return { ...c, steps: nextSteps };
      })
    );
  };

  const handleAddStep = useCallback(() => {
    if (!activeCampaign || role === "auditor") return;
    const nextOrder = activeCampaign.steps.length + 1;
    const newStep: DemoStep = {
      id: `step-${Date.now()}`,
      order: nextOrder,
      title: `Interactive Product Step ${nextOrder}`,
      screen_template: "executive_dashboard",
      url_bar: `${activeCampaign.target_url}/step-${nextOrder}`,
      duration_sec: 12,
      narration: "Highlight the key enterprise capability and measurable business outcome on this screen.",
      hotspots: [
        {
          id: `hs-${Date.now()}`,
          label: "1",
          title: "Key Capability Callout",
          body: "Click to inspect how teams automate this workflow with full auditability.",
          cta_label: "Continue",
          x_pct: 45,
          y_pct: 42,
          placement: "bottom",
          pulse: true,
        },
      ],
    };
    setCampaigns((prev) =>
      prev.map((c) => (c.id === activeCampaign.id ? { ...c, steps: [...c.steps, newStep] } : c))
    );
    setActiveStepIndex(activeCampaign.steps.length);
    setSelectedHotspotId(newStep.hotspots[0].id);
  }, [activeCampaign, role]);

  const handleDeleteStep = (stepIndex: number) => {
    if (!activeCampaign || role === "auditor" || activeCampaign.steps.length <= 1) return;
    const filtered = activeCampaign.steps
      .filter((_, idx) => idx !== stepIndex)
      .map((s, idx) => ({ ...s, order: idx + 1 }));
    setCampaigns((prev) =>
      prev.map((c) => (c.id === activeCampaign.id ? { ...c, steps: filtered } : c))
    );
    const nextIdx = Math.max(0, stepIndex - 1);
    setActiveStepIndex(nextIdx);
    setSelectedHotspotId(filtered[nextIdx]?.hotspots[0]?.id ?? null);
  };

  const handleCreateCampaign = async () => {
    if (role === "auditor") return;
    const num = orgCampaigns.length + 1;
    const payload = {
      org_id: activeOrg.id,
      org_name: activeOrg.name,
      title: `${activeOrg.name} Executive Demo #${num}`,
      status: "DRAFT" as const,
      owner_role: ROLE_LABELS[role].label,
      target_url: `https://console.${activeOrg.id}.co.za/demo-${num}`,
      steps: [
        {
          id: `step-${Date.now()}`,
          order: 1,
          title: "Executive Overview & Security Posture",
          screen_template: "executive_dashboard" as const,
          url_bar: `https://console.${activeOrg.id}.co.za/overview`,
          duration_sec: 12,
          narration: `Explore how ${activeOrg.name} delivers zero-trust operational visibility.`,
          hotspots: [
            {
              id: `hs-${Date.now()}`,
              label: "1",
              title: "Live Compliance Telemetry",
              body: "Inspect regional residency and SLA health in real time.",
              cta_label: "Continue",
              x_pct: 36,
              y_pct: 40,
              placement: "right" as const,
              pulse: true,
            },
          ],
        },
      ],
    };

    try {
      const res = await fetch("/v1/demos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created: DemoCampaign = await res.json();
        setCampaigns((prev) => [created, ...prev]);
        setActiveCampaignId(created.id);
        setActiveStepIndex(0);
        setSelectedHotspotId(created.steps[0]?.hotspots[0]?.id ?? null);
        setSection("storyboard");
        setEvalStatus(`Created new campaign "${created.title}" in SQLite WAL.`);
        return;
      }
    } catch {
      // Fallback below
    }
    const localCreated: DemoCampaign = {
      id: `demo-local-${Date.now()}`,
      slug: `campaign-${num}`,
      updated_at: new Date().toISOString(),
      views: 0,
      completions: 0,
      avg_duration_sec: 45,
      pipeline_zar_cents: 0,
      ...payload,
    };
    setCampaigns((prev) => [localCreated, ...prev]);
    setActiveCampaignId(localCreated.id);
    setActiveStepIndex(0);
    setSelectedHotspotId(localCreated.steps[0]?.hotspots[0]?.id ?? null);
    setSection("storyboard");
  };

  const handleSaveCampaign = async () => {
    if (!activeCampaign || role === "auditor") return;
    setSaving(true);
    try {
      const res = await fetch(`/v1/demos/${activeCampaign.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          org_id: activeCampaign.org_id,
          org_name: activeCampaign.org_name,
          title: activeCampaign.title,
          slug: activeCampaign.slug,
          status: activeCampaign.status,
          owner_role: activeCampaign.owner_role,
          target_url: activeCampaign.target_url,
          steps: activeCampaign.steps,
        }),
      });
      if (res.ok) {
        const updated: DemoCampaign = await res.json();
        setCampaigns((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        setEvalStatus(`Storyboard saved to SQLite WAL (${updated.steps.length} scenes).`);
      } else {
        setEvalStatus(`Save failed with HTTP ${res.status}.`);
      }
    } catch {
      setEvalStatus("Saved locally (API unreachable).");
    } finally {
      setSaving(false);
    }
  };

  const handleRunEvaluate = async () => {
    if (!activeCampaign) return;
    setEvaluating(true);
    const totalSec = activeCampaign.steps.reduce((acc, s) => acc + s.duration_sec, 0) || 45;
    const idemKey = `df-${activeCampaign.id}-${Date.now()}`;
    try {
      const res = await fetch("/v1/evaluate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idemKey,
        },
        body: JSON.stringify({
          workspace_id: activeCampaign.org_id,
          target_ref: activeCampaign.target_url,
          quantity: Math.max(1, activeCampaign.steps.length),
          metadata: { duration_sec: totalSec, campaign_slug: activeCampaign.slug },
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const receipt: ReceiptItem = await res.json();
      setReceipts((prev) => [receipt, ...prev.filter((r) => r.sha256_receipt !== receipt.sha256_receipt)]);
      setEvalStatus(
        `60fps Render Plan ${receipt.status} | Risk ${receipt.risk_score}/100 | SHA-256 ${receipt.sha256_receipt.slice(0, 14)}...`
      );
    } catch (err) {
      setEvalStatus(
        err instanceof Error ? `Render evaluation error: ${err.message}` : "Render evaluation failed."
      );
    } finally {
      setEvaluating(false);
    }
  };

  const handleRevokeIdentity = async () => {
    try {
      const res = await fetch(`/v1/identity/revoke?workspace_id=${encodeURIComponent(activeOrg.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      setRevokeResult(
        `POPIA Identity Revoked for ${data.workspace_id} in ${data.erasure_elapsed_ms} ms (SLA < 500 ms).`
      );
    } catch {
      setRevokeResult("Identity erasure test requires live Litestar API.");
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (e.key === "?") {
        e.preventDefault();
        shortcutsDialogRef.current?.showModal();
      } else if (e.key === "1") {
        setSection("storyboard");
      } else if (e.key === "2") {
        setSection("preview");
      } else if (e.key === "3") {
        setSection("analytics");
      } else if (e.key === "4") {
        setSection("export");
      } else if (e.key === "5") {
        setSection("settings");
      } else if (e.key.toLowerCase() === "t") {
        cycleTheme();
      } else if (e.key.toLowerCase() === "n" && section === "storyboard") {
        handleAddStep();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cycleTheme, handleAddStep, section]);

  const navItems: { id: NavSection; label: string; keyHint: string; icon: React.ReactNode }[] = [
    { id: "storyboard", label: "Storyboard Editor", keyHint: "1", icon: <IconLayers size={17} /> },
    { id: "preview", label: "Live Preview", keyHint: "2", icon: <IconPlay size={17} /> },
    { id: "analytics", label: "Buyer Analytics", keyHint: "3", icon: <IconChart size={17} /> },
    { id: "export", label: "Embed & Export", keyHint: "4", icon: <IconShare size={17} /> },
    { id: "settings", label: "Governance", keyHint: "5", icon: <IconSettings size={17} /> },
  ];

  return (
    <div className="studio-shell">
      <header className="topbar">
        <div className="topbar-left">
          <div className="brand-mark" aria-label="DemoForge Enterprise Studio">
            <span className="brand-glyph">DF</span>
            <div>
              <div className="brand-name">DemoForge</div>
              <div className="brand-sub">Enterprise Studio</div>
            </div>
          </div>

          <div className="topbar-divider" aria-hidden="true" />

          <div className="switcher-group">
            <label className="sr-only" htmlFor="org-select">Organization</label>
            <select
              id="org-select"
              className="topbar-select"
              value={orgId}
              onChange={(e) => handleSelectOrg(e.target.value)}
            >
              {ORGANIZATIONS.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name} ({org.region})
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="campaign-select">Campaign</label>
            <select
              id="campaign-select"
              className="topbar-select topbar-select-wide"
              value={activeCampaign?.id || ""}
              onChange={(e) => {
                setActiveCampaignId(e.target.value);
                const found = campaigns.find((c) => c.id === e.target.value);
                setActiveStepIndex(0);
                setSelectedHotspotId(found?.steps[0]?.hotspots[0]?.id ?? null);
              }}
            >
              {orgCampaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleCreateCampaign}
              disabled={role === "auditor"}
            >
              <IconPlus size={14} /> New Campaign
            </button>
          </div>
        </div>

        <div className="topbar-right">
          <div className="rbac-chip">
            <IconShield size={14} />
            <label className="sr-only" htmlFor="role-select">RBAC Session Role</label>
            <select
              id="role-select"
              className="role-select"
              value={role}
              onChange={(e) => setRole(e.target.value as RoleId)}
            >
              <option value="admin">RBAC: Workspace Admin</option>
              <option value="engineer">RBAC: Solutions Engineer</option>
              <option value="auditor">RBAC: Read-Only Auditor</option>
            </select>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setCalmMode((prev) => !prev)}
            aria-pressed={calmMode}
            title="Calm Mode (reduce motion & saturate)"
          >
            {calmMode ? "Calm: On" : "Calm"}
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={cycleTheme}
            title="Cycle theme (T)"
          >
            {THEME_LABELS[theme]}
          </button>

          <button
            type="button"
            className="btn btn-icon"
            onClick={() => shortcutsDialogRef.current?.showModal()}
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
          >
            <IconKeyboard size={16} />
          </button>
        </div>
      </header>

      <div className="workspace-body">
        <nav className="sidebar" aria-label="Studio Navigation">
          <div className="sidebar-section-label">WORKSPACE</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className="nav-item"
              aria-current={section === item.id ? "page" : undefined}
              onClick={() => setSection(item.id)}
            >
              <span className="nav-item-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
              <kbd className="kbd">{item.keyHint}</kbd>
            </button>
          ))}

          <div className="sidebar-footer">
            <div className="sidebar-meta-row">
              <span>Tenancy</span>
              <span className="mono">{activeOrg.id}</span>
            </div>
            <div className="sidebar-meta-row">
              <span>Telemetry</span>
              <span className="status-dot-ok">Zero-Egress</span>
            </div>
            <div className="sidebar-meta-row">
              <span>Receipts</span>
              <span className="tabular mono">{receipts.length} WAL</span>
            </div>
          </div>
        </nav>

        <main className="main-content">
          {showOnboarding && (
            <div className="onboarding-banner" role="region" aria-label="Enterprise Studio Quickstart">
              <div className="onboarding-copy">
                <strong>Enterprise Demo Studio Ready:</strong> Author clickable hotspots, validate 60fps
                render plans with SHA-256 receipts, and export HTML embeds or Kokoro narration scripts.
              </div>
              <div className="onboarding-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-xs"
                  onClick={() => setSection("preview")}
                >
                  Launch Buyer Preview
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-xs"
                  onClick={() => setShowOnboarding(false)}
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {apiError && (
            <div className="error-banner" role="alert">
              <span>{apiError}</span>
              <button type="button" className="btn btn-secondary btn-xs" onClick={loadWorkspaceData}>
                Retry Sync
              </button>
            </div>
          )}

          {loading ? (
            <div className="skeleton-grid" aria-busy="true" aria-label="Loading workspace">
              <div className="skeleton-block" />
              <div className="skeleton-block skeleton-tall" />
              <div className="skeleton-block" />
            </div>
          ) : activeCampaign ? (
            <>
              {section === "storyboard" && (
                <StoryboardEditorView
                  campaign={activeCampaign}
                  activeStepIndex={activeStepIndex}
                  selectedHotspotId={selectedHotspotId}
                  role={role}
                  saving={saving}
                  evaluating={evaluating}
                  evalStatus={evalStatus}
                  onSelectStep={setActiveStepIndex}
                  onSelectHotspot={setSelectedHotspotId}
                  onUpdateStep={handleUpdateStep}
                  onAddStep={handleAddStep}
                  onDeleteStep={handleDeleteStep}
                  onSaveCampaign={handleSaveCampaign}
                  onRunEvaluate={handleRunEvaluate}
                  onLaunchPreview={() => setSection("preview")}
                />
              )}

              {section === "preview" && (
                <PreviewPlayerView
                  campaign={activeCampaign}
                  onBackToEditor={() => setSection("storyboard")}
                />
              )}

              {section === "analytics" && (
                <AnalyticsView
                  campaign={activeCampaign}
                  receipts={receipts}
                  onInspectReceipt={(item) => {
                    setSelectedReceipt(item);
                    receiptDialogRef.current?.showModal();
                  }}
                />
              )}

              {section === "export" && <ExportShareView campaign={activeCampaign} />}

              {section === "settings" && (
                <SettingsView
                  orgName={activeOrg.name}
                  orgId={activeOrg.id}
                  role={role}
                  pricing={pricing}
                  popia={popia}
                  onRevokeIdentity={handleRevokeIdentity}
                  revokeResult={revokeResult}
                />
              )}
            </>
          ) : (
            <div className="panel empty-state">
              <p className="empty-title">No demo campaigns available for this organization</p>
              <button type="button" className="btn btn-primary" onClick={handleCreateCampaign}>
                <IconPlus size={15} /> Create First Campaign
              </button>
            </div>
          )}
        </main>
      </div>

      <dialog ref={shortcutsDialogRef} className="modal" aria-labelledby="shortcuts-title">
        <form method="dialog">
          <div className="modal-head">
            <h2 id="shortcuts-title">Keyboard Shortcuts</h2>
            <button type="submit" className="btn btn-secondary btn-xs">Close</button>
          </div>
          <div className="shortcut-list">
            <div className="shortcut-row"><span>Storyboard Editor</span><kbd className="kbd">1</kbd></div>
            <div className="shortcut-row"><span>Live Click-Through Preview</span><kbd className="kbd">2</kbd></div>
            <div className="shortcut-row"><span>Buyer Analytics & Funnel</span><kbd className="kbd">3</kbd></div>
            <div className="shortcut-row"><span>Embed & Export Studio</span><kbd className="kbd">4</kbd></div>
            <div className="shortcut-row"><span>Governance & POPIA Settings</span><kbd className="kbd">5</kbd></div>
            <div className="shortcut-row"><span>Add New Storyboard Step</span><kbd className="kbd">N</kbd></div>
            <div className="shortcut-row"><span>Cycle Theme (Obsidian / Ivory / AAA)</span><kbd className="kbd">T</kbd></div>
            <div className="shortcut-row"><span>Open Keyboard Shortcuts</span><kbd className="kbd">?</kbd></div>
          </div>
        </form>
      </dialog>

      <dialog ref={receiptDialogRef} className="modal" aria-labelledby="receipt-title">
        <form method="dialog">
          <div className="modal-head">
            <h2 id="receipt-title">Immutable SHA-256 Render Receipt</h2>
            <button type="submit" className="btn btn-secondary btn-xs">Close</button>
          </div>
          {selectedReceipt && (
            <div className="receipt-details">
              <div><strong>SHA-256 Digest:</strong> <code className="mono">{selectedReceipt.sha256_receipt}</code></div>
              <div><strong>Workspace:</strong> <span className="mono">{selectedReceipt.workspace_id}</span></div>
              <div><strong>Status:</strong> {selectedReceipt.status} (Risk {selectedReceipt.risk_score}/100)</div>
              <div><strong>Target:</strong> <span className="mono">{selectedReceipt.target_ref}</span></div>
              <ul className="findings-list">
                {selectedReceipt.findings.map((f, idx) => (
                  <li key={idx}>{f}</li>
                ))}
              </ul>
            </div>
          )}
        </form>
      </dialog>
    </div>
  );
}
