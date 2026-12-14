import React, { useEffect, useState } from "react";
import type { DemoCampaign, DemoStep, Hotspot, RoleId, ScreenTemplate } from "../types";
import {
  IconChevronLeft,
  IconChevronRight,
  IconMonitor,
  IconPause,
  IconPhone,
  IconPlay,
  IconPlus,
  IconShield,
  IconTablet,
  IconTrash,
} from "./Icons";
import { StageMockup } from "./StageMockup";

interface StoryboardEditorViewProps {
  campaign: DemoCampaign;
  activeStepIndex: number;
  selectedHotspotId: string | null;
  role: RoleId;
  saving: boolean;
  evaluating: boolean;
  evalStatus: string;
  onSelectStep: (index: number) => void;
  onSelectHotspot: (id: string | null) => void;
  onUpdateStep: (stepIndex: number, updated: DemoStep) => void;
  onAddStep: () => void;
  onDeleteStep: (stepIndex: number) => void;
  onSaveCampaign: () => void;
  onRunEvaluate: () => void;
  onLaunchPreview: () => void;
}

const TEMPLATE_OPTIONS: { value: ScreenTemplate; label: string }[] = [
  { value: "executive_dashboard", label: "Executive Risk Dashboard" },
  { value: "api_provisioning", label: "API Key & mTLS Provisioning" },
  { value: "rbac_matrix", label: "RBAC Policy Matrix" },
  { value: "audit_export", label: "SHA-256 Audit Ledger" },
  { value: "deployment_gate", label: "Release Readiness Gate" },
];

export function StoryboardEditorView({
  campaign,
  activeStepIndex,
  selectedHotspotId,
  role,
  saving,
  evaluating,
  evalStatus,
  onSelectStep,
  onSelectHotspot,
  onUpdateStep,
  onAddStep,
  onDeleteStep,
  onSaveCampaign,
  onRunEvaluate,
  onLaunchPreview,
}: StoryboardEditorViewProps) {
  const readOnly = role === "auditor";
  const step = campaign.steps[activeStepIndex] || null;
  const activeHotspot =
    step?.hotspots.find((h) => h.id === selectedHotspotId) || step?.hotspots[0] || null;

  function handleUpdateHotspot(patch: Partial<Hotspot>) {
    if (!step || !activeHotspot || readOnly) return;
    const nextHotspots = step.hotspots.map((h) =>
      h.id === activeHotspot.id ? { ...h, ...patch } : h
    );
    onUpdateStep(activeStepIndex, { ...step, hotspots: nextHotspots });
  }

  function handleAddHotspot() {
    if (!step || readOnly) return;
    const nextNum = step.hotspots.length + 1;
    const created: Hotspot = {
      id: `hs-${Date.now()}`,
      label: String(nextNum),
      title: `Guided Callout ${nextNum}`,
      body: "Explain the enterprise outcome or compliance control triggered by this interaction.",
      cta_label: "Next Step",
      x_pct: Math.min(82, 24 + nextNum * 14),
      y_pct: Math.min(76, 30 + nextNum * 10),
      placement: "bottom",
      pulse: true,
    };
    onUpdateStep(activeStepIndex, { ...step, hotspots: [...step.hotspots, created] });
    onSelectHotspot(created.id);
  }

  function handleRemoveHotspot(id: string) {
    if (!step || readOnly) return;
    const next = step.hotspots.filter((h) => h.id !== id);
    onUpdateStep(activeStepIndex, { ...step, hotspots: next });
    onSelectHotspot(next[0]?.id ?? null);
  }

  const narrationWords = step ? step.narration.trim().split(/\s+/).filter(Boolean).length : 0;
  const estCps = step && step.duration_sec > 0 ? Math.round((step.narration.length / step.duration_sec) * 10) / 10 : 0;

  return (
    <div className="studio-layout">
      <section className="panel filmstrip-panel" aria-label="Storyboard Steps">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Storyboard Steps</h2>
            <p className="panel-sub tabular">{campaign.steps.length} scenes | {campaign.steps.reduce((a, s) => a + s.duration_sec, 0)}s total</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onAddStep}
            disabled={readOnly}
            title={readOnly ? "Read-Only Auditor role cannot add steps" : "Add storyboard step (N)"}
          >
            <IconPlus size={14} /> Add Step
          </button>
        </div>

        {campaign.steps.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">No storyboard steps yet</p>
            <p className="empty-desc">Create your first interactive product screen to begin authoring guided hotspots.</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={onAddStep} disabled={readOnly}>
              <IconPlus size={14} /> Create First Step
            </button>
          </div>
        ) : (
          <ol className="step-list">
            {campaign.steps.map((s, idx) => (
              <li key={s.id}>
                <button
                  type="button"
                  className={`step-card ${idx === activeStepIndex ? "step-card-active" : ""}`}
                  onClick={() => {
                    onSelectStep(idx);
                    onSelectHotspot(s.hotspots[0]?.id ?? null);
                  }}
                >
                  <div className="step-card-top">
                    <span className="step-index tabular">0{idx + 1}</span>
                    <span className="step-badge tabular">{s.hotspots.length} pins</span>
                  </div>
                  <div className="step-card-title">{s.title}</div>
                  <div className="step-card-meta tabular">
                    <span>{s.duration_sec}s</span>
                    <span>{s.screen_template.replace("_", " ")}</span>
                  </div>
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="stage-column" aria-label="Interactive Stage Canvas">
        <div className="stage-toolbar">
          <div className="stage-toolbar-left">
            <span className={`status-pill status-${campaign.status.toLowerCase()}`}>{campaign.status}</span>
            <span className="toolbar-caption">
              {readOnly
                ? "Read-Only Auditor View"
                : "Click anywhere on the product canvas to reposition the active hotspot"}
            </span>
          </div>
          <div className="stage-toolbar-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onLaunchPreview}>
              <IconPlay size={14} /> Live Preview
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSaveCampaign}
              disabled={readOnly || saving}
            >
              {saving ? "Saving..." : "Save Storyboard"}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onRunEvaluate}
              disabled={evaluating}
            >
              <IconShield size={14} /> {evaluating ? "Compiling..." : "Compile 60fps Plan"}
            </button>
          </div>
        </div>

        {evalStatus && (
          <div className="status-banner" role="status">
            <IconShield size={15} />
            <span>{evalStatus}</span>
          </div>
        )}

        {step ? (
          <StageMockup
            step={step}
            selectedHotspotId={activeHotspot?.id ?? null}
            mode={readOnly ? "preview" : "edit"}
            onSelectHotspot={(id) => onSelectHotspot(id)}
            onHotspotCtaClick={() => {
              if (activeStepIndex + 1 < campaign.steps.length) {
                const next = activeStepIndex + 1;
                onSelectStep(next);
                onSelectHotspot(campaign.steps[next]?.hotspots[0]?.id ?? null);
              } else {
                onLaunchPreview();
              }
            }}
            onStageClick={(xPct, yPct) => {
              if (activeHotspot) {
                handleUpdateHotspot({ x_pct: xPct, y_pct: yPct });
              }
            }}
          />
        ) : (
          <div className="panel empty-state">
            <p className="empty-title">Select or add a step to open the stage</p>
          </div>
        )}
      </section>

      <aside className="panel inspector-panel" aria-label="Step and Hotspot Inspector">
        {!step ? (
          <div className="empty-state">
            <p className="empty-title">No step selected</p>
          </div>
        ) : (
          <>
            <div className="panel-header">
              <h2 className="panel-title">Inspector</h2>
              {campaign.steps.length > 1 && !readOnly && (
                <button
                  type="button"
                  className="btn btn-ghost-danger btn-xs"
                  onClick={() => onDeleteStep(activeStepIndex)}
                >
                  <IconTrash size={14} /> Remove Step
                </button>
              )}
            </div>

            <div className="inspector-section">
              <h3 className="inspector-heading">Scene Configuration</h3>
              <label className="field-label" htmlFor="step-title-input">Scene Title</label>
              <input
                id="step-title-input"
                className="input"
                value={step.title}
                disabled={readOnly}
                onChange={(e) => onUpdateStep(activeStepIndex, { ...step, title: e.target.value })}
              />

              <label className="field-label" htmlFor="step-template-select">Product Screen Template</label>
              <select
                id="step-template-select"
                className="input"
                value={step.screen_template}
                disabled={readOnly}
                onChange={(e) =>
                  onUpdateStep(activeStepIndex, {
                    ...step,
                    screen_template: e.target.value as ScreenTemplate,
                  })
                }
              >
                {TEMPLATE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <div className="field-row">
                <div>
                  <label className="field-label" htmlFor="step-duration-input">Duration (s)</label>
                  <input
                    id="step-duration-input"
                    type="number"
                    min={3}
                    max={120}
                    className="input tabular"
                    value={step.duration_sec}
                    disabled={readOnly}
                    onChange={(e) =>
                      onUpdateStep(activeStepIndex, {
                        ...step,
                        duration_sec: Math.max(3, Number(e.target.value) || 10),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="field-label">Caption Pacing</label>
                  <div className="metric-chip tabular">
                    {narrationWords}w | {estCps} CPS
                  </div>
                </div>
              </div>

              <label className="field-label" htmlFor="step-narration-input">Kokoro Voiceover Narration</label>
              <textarea
                id="step-narration-input"
                className="input textarea"
                rows={3}
                value={step.narration}
                disabled={readOnly}
                onChange={(e) => onUpdateStep(activeStepIndex, { ...step, narration: e.target.value })}
              />
            </div>

            <div className="inspector-section">
              <div className="panel-header-inline">
                <h3 className="inspector-heading">Hotspots ({step.hotspots.length})</h3>
                <button
                  type="button"
                  className="btn btn-secondary btn-xs"
                  onClick={handleAddHotspot}
                  disabled={readOnly}
                >
                  <IconPlus size={13} /> Add Pin
                </button>
              </div>

              {step.hotspots.length > 0 && (
                <div className="chip-row">
                  {step.hotspots.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      className={`chip ${activeHotspot?.id === h.id ? "chip-active" : ""}`}
                      onClick={() => onSelectHotspot(h.id)}
                    >
                      Pin {h.label}
                    </button>
                  ))}
                </div>
              )}

              {activeHotspot ? (
                <div className="hotspot-form">
                  <label className="field-label" htmlFor="hs-title-input">Callout Headline</label>
                  <input
                    id="hs-title-input"
                    className="input"
                    value={activeHotspot.title}
                    disabled={readOnly}
                    onChange={(e) => handleUpdateHotspot({ title: e.target.value })}
                  />

                  <label className="field-label" htmlFor="hs-body-input">Callout Copy</label>
                  <textarea
                    id="hs-body-input"
                    className="input textarea"
                    rows={2}
                    value={activeHotspot.body}
                    disabled={readOnly}
                    onChange={(e) => handleUpdateHotspot({ body: e.target.value })}
                  />

                  <div className="field-row">
                    <div>
                      <label className="field-label" htmlFor="hs-cta-input">CTA Label</label>
                      <input
                        id="hs-cta-input"
                        className="input"
                        value={activeHotspot.cta_label}
                        disabled={readOnly}
                        onChange={(e) => handleUpdateHotspot({ cta_label: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="hs-placement-select">Placement</label>
                      <select
                        id="hs-placement-select"
                        className="input"
                        value={activeHotspot.placement}
                        disabled={readOnly}
                        onChange={(e) =>
                          handleUpdateHotspot({
                            placement: e.target.value as Hotspot["placement"],
                          })
                        }
                      >
                        <option value="top">Top</option>
                        <option value="bottom">Bottom</option>
                        <option value="left">Left</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                  </div>

                  <div className="field-row">
                    <div>
                      <label className="field-label tabular" htmlFor="hs-x-range">X: {Math.round(activeHotspot.x_pct)}%</label>
                      <input
                        id="hs-x-range"
                        type="range"
                        min={10}
                        max={90}
                        value={activeHotspot.x_pct}
                        disabled={readOnly}
                        onChange={(e) => handleUpdateHotspot({ x_pct: Number(e.target.value) })}
                      />
                    </div>
                    <div>
                      <label className="field-label tabular" htmlFor="hs-y-range">Y: {Math.round(activeHotspot.y_pct)}%</label>
                      <input
                        id="hs-y-range"
                        type="range"
                        min={12}
                        max={86}
                        value={activeHotspot.y_pct}
                        disabled={readOnly}
                        onChange={(e) => handleUpdateHotspot({ y_pct: Number(e.target.value) })}
                      />
                    </div>
                  </div>

                  {!readOnly && (
                    <button
                      type="button"
                      className="btn btn-ghost-danger btn-xs"
                      onClick={() => handleRemoveHotspot(activeHotspot.id)}
                    >
                      <IconTrash size={13} /> Delete Hotspot
                    </button>
                  )}
                </div>
              ) : (
                <p className="panel-sub">No hotspots on this step. Click Add Pin to guide buyers.</p>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

interface PreviewPlayerViewProps {
  campaign: DemoCampaign;
  onBackToEditor: () => void;
}

export function PreviewPlayerView({ campaign, onBackToEditor }: PreviewPlayerViewProps) {
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(
    campaign.steps[0]?.hotspots[0]?.id ?? null
  );
  const [playing, setPlaying] = useState<boolean>(false);
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [completed, setCompleted] = useState<boolean>(false);
  const [eventLog, setEventLog] = useState<string[]>([
    `Session started for ${campaign.slug}`,
  ]);

  const step = campaign.steps[stepIdx] || null;
  const progressPct =
    campaign.steps.length > 0 ? Math.round(((stepIdx + 1) / campaign.steps.length) * 100) : 0;

  useEffect(() => {
    setStepIdx(0);
    setSelectedHotspotId(campaign.steps[0]?.hotspots[0]?.id ?? null);
    setCompleted(false);
    setPlaying(false);
  }, [campaign.id]);

  useEffect(() => {
    if (!playing || campaign.steps.length === 0) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= campaign.steps.length) {
          setPlaying(false);
          setCompleted(true);
          return prev;
        }
        const next = prev + 1;
        setSelectedHotspotId(campaign.steps[next]?.hotspots[0]?.id ?? null);
        return next;
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [playing, campaign.steps]);

  function goToStep(next: number) {
    if (next < 0 || next >= campaign.steps.length) return;
    setCompleted(false);
    setStepIdx(next);
    setSelectedHotspotId(campaign.steps[next]?.hotspots[0]?.id ?? null);
    setEventLog((prev) => [`Viewed Step ${next + 1}: ${campaign.steps[next].title}`, ...prev].slice(0, 6));
  }

  return (
    <div className="preview-layout">
      <div className="panel preview-bar">
        <div className="preview-bar-left">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onBackToEditor}>
            <IconChevronLeft size={14} /> Back to Editor
          </button>
          <div>
            <h2 className="panel-title">{campaign.title}</h2>
            <p className="panel-sub">Buyer-Facing Interactive Click-Through Player</p>
          </div>
        </div>

        <div className="preview-controls">
          <div className="segmented" role="group" aria-label="Viewport size">
            <button
              type="button"
              className={viewport === "desktop" ? "seg-btn seg-btn-active" : "seg-btn"}
              onClick={() => setViewport("desktop")}
              aria-label="Desktop viewport"
            >
              <IconMonitor size={15} /> Desktop
            </button>
            <button
              type="button"
              className={viewport === "tablet" ? "seg-btn seg-btn-active" : "seg-btn"}
              onClick={() => setViewport("tablet")}
              aria-label="Tablet viewport"
            >
              <IconTablet size={15} /> Tablet
            </button>
            <button
              type="button"
              className={viewport === "mobile" ? "seg-btn seg-btn-active" : "seg-btn"}
              onClick={() => setViewport("mobile")}
              aria-label="Mobile viewport"
            >
              <IconPhone size={15} /> Mobile
            </button>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <IconPause size={14} /> : <IconPlay size={14} />}
            {playing ? "Pause Tour" : "Autoplay"}
          </button>
        </div>
      </div>

      <div className="progress-track" aria-label={`Tour progress ${progressPct}%`}>
        <div className="progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div className={`preview-stage-wrap viewport-${viewport}`}>
        {completed ? (
          <div className="panel completion-card">
            <span className="status-pill status-published">WALKTHROUGH COMPLETE</span>
            <h2>Ready to deploy {campaign.org_name} in your environment?</h2>
            <p>
              All {campaign.steps.length} interactive scenes completed. Share this walkthrough with your
              security and procurement stakeholders or launch an architecture review.
            </p>
            <div className="completion-actions">
              <button type="button" className="btn btn-primary" onClick={() => goToStep(0)}>
                Replay Interactive Tour
              </button>
              <button type="button" className="btn btn-secondary" onClick={onBackToEditor}>
                Return to Studio Editor
              </button>
            </div>
          </div>
        ) : step ? (
          <StageMockup
            step={step}
            selectedHotspotId={selectedHotspotId}
            mode="preview"
            onSelectHotspot={(id) => {
              setSelectedHotspotId(id);
              setEventLog((prev) => [`Clicked hotspot ${id} on Step ${stepIdx + 1}`, ...prev].slice(0, 6));
            }}
            onHotspotCtaClick={(hs) => {
              setEventLog((prev) => [`CTA triggered: "${hs.cta_label}"`, ...prev].slice(0, 6));
              if (stepIdx + 1 < campaign.steps.length) {
                goToStep(stepIdx + 1);
              } else {
                setCompleted(true);
              }
            }}
          />
        ) : (
          <div className="panel empty-state">
            <p className="empty-title">This campaign has no steps to preview.</p>
          </div>
        )}
      </div>

      {step && !completed && (
        <div className="panel caption-bar">
          <div className="caption-text">
            <span className="caption-badge">CC | KOKORO SCRIPT</span>
            <p>{step.narration}</p>
          </div>
          <div className="caption-nav">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={stepIdx === 0}
              onClick={() => goToStep(stepIdx - 1)}
            >
              <IconChevronLeft size={14} /> Prev
            </button>
            <span className="tabular mono">
              {stepIdx + 1} / {campaign.steps.length}
            </span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (stepIdx + 1 < campaign.steps.length) {
                  goToStep(stepIdx + 1);
                } else {
                  setCompleted(true);
                }
              }}
            >
              {stepIdx + 1 < campaign.steps.length ? "Next" : "Finish"} <IconChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      <div className="panel telemetry-strip">
        <span className="panel-sub">Live Buyer Event Telemetry (Zero-Egress Local Capture):</span>
        <div className="telemetry-pills">
          {eventLog.map((ev, i) => (
            <span key={i} className="telemetry-pill">{ev}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
