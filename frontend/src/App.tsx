import React, { useEffect, useRef, useState } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom";
import { api } from "./api";

type IconName =
  | "dashboard" | "cases" | "vault" | "image" | "video" | "audio"
  | "document" | "assistant" | "report" | "settings" | "help"
  | "search" | "bell" | "plus" | "upload" | "layers" | "arrow"
  | "calendar" | "file" | "clock" | "chevron" | "send" | "shield"
  | "folderOpen" | "check" | "activity" | "close";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    cases: <><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" /><path d="M3 9h18" /></>,
    vault: <><ellipse cx="12" cy="5" rx="8.5" ry="3" /><path d="M3.5 5v6c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3V5M3.5 11v6c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3v-6" /></>,
    image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
    video: <><rect x="3" y="5" width="14" height="14" rx="2" /><path d="m17 10 4-2v8l-4-2z" /><path d="m9 9 4 3-4 3z" /></>,
    audio: <><path d="M3 10v4M7 6v12M11 3v18M15 7v10M19 9v6M23 11v2" /></>,
    document: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
    assistant: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" /></>,
    report: <><path d="M6 3h9l5 5v13H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" /><path d="M14 3v6h6M8 13h8M8 17h8" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2z" transform="translate(-1 -1) scale(1.08)" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 1 1 4.7 1.2c-.8 1.2-2.3 1.4-2.3 3M12 17h.01" /></>,
    search: <><circle cx="10.8" cy="10.8" r="7.3" /><path d="m16.2 16.2 4.3 4.3" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /><path d="M19 4h.01" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    upload: <><path d="M12 16V4m-5 5 5-5 5 5" /><path d="M4 17v3h16v-3" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    chevron: <path d="m7 10 5 5 5-5" />,
    send: <><path d="m22 2-7 20-4-9-9-4z" /><path d="M22 2 11 13" /></>,
    shield: <><path d="M12 2 20 5v6c0 5-3.4 8.8-8 11-4.6-2.2-8-6-8-11V5z" /><path d="M8 12c1.1-2.7 2.4-4 4-4s2.9 1.3 4 4M9 15c.8-1.3 1.8-2 3-2s2.2.7 3 2" /></>,
    folderOpen: <><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" /><path d="M3.5 11h17" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
    activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark"><Icon name="shield" size={27} /></div>
      <div className="brand-copy">
        <strong>CrimeVision AI</strong>
        <span>Multimodal Forensic Platform</span>
      </div>
    </div>
  );
}

function AppShell({
  children,
  active = "dashboard",
  caseId,
  search,
  onSearch,
}: {
  children: React.ReactNode;
  active?: "dashboard" | "case";
  caseId?: string;
  search: string;
  onSearch: (value: string) => void;
}) {
  const navigate = useNavigate();
  const casePath = caseId ? `/case/${caseId}` : "/dashboard";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />

        <nav className="sidebar-nav" aria-label="Main navigation">
          <span className="nav-caption">WORKSPACE</span>
          <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive && active === "dashboard" ? "active" : ""}`}>
            <Icon name="dashboard" /><span>Dashboard</span>
          </NavLink>
          <NavLink to="/dashboard" className={`nav-item ${active === "dashboard" ? "subtle-active" : ""}`}>
            <Icon name="cases" /><span>Investigations</span>
          </NavLink>
          <button className={`nav-item ${active === "case" ? "active" : ""}`} onClick={() => navigate(casePath)}>
            <Icon name="vault" /><span>Evidence Vault</span>
          </button>

          <span className="nav-caption nav-caption-spaced">CASE TOOLS</span>
          <button className="nav-item" onClick={() => caseId ? navigate(`${casePath}#assistant`) : navigate("/dashboard")} disabled={!caseId}>
            <Icon name="assistant" /><span>AI Assistant</span>
          </button>
          <button className="nav-item" onClick={() => caseId ? navigate(`${casePath}#forensic-report`) : navigate("/dashboard")} disabled={!caseId}>
            <Icon name="report" /><span>Reports</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="workspace-status">
            <span className="status-dot" />
            <span>Investigation workspace</span>
          </div>
          <div className="profile-row">
            <div className="profile-avatar">I</div>
            <div className="profile-copy"><strong>Investigator</strong><span>Workspace account</span></div>
          </div>
        </div>
      </aside>

      <div className="app-main-column">
        <header className="topbar">
          <div className="topbar-search">
            <Icon name="search" size={19} />
            <input
              type="search"
              placeholder="Search cases, evidence, or analysis..."
              value={search}
              onChange={(event) => onSearch(event.target.value)}
              aria-label="Search workspace"
            />
            <kbd>Ctrl K</kbd>
          </div>
          <div className="topbar-actions">
            <div className="secure-label"><span className="status-dot" />Secure workspace</div>
            <div className="topbar-divider" />
            <div className="topbar-user">
              <div className="profile-avatar small">I</div>
              <span>Investigator</span>
              <Icon name="chevron" size={15} />
            </div>
          </div>
        </header>

        <main className="app-main">{children}</main>
      </div>
    </div>
  );
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const nav = useNavigate();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await api.post("/api/auth/login", { email, password });
      localStorage.setItem("token", response.data.access_token);
      nav("/dashboard");
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || err.message || "Login failed.";
      setError(typeof errorMsg === "string" ? errorMsg : JSON.stringify(errorMsg));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-aside">
        <Brand />
        <div className="login-aside-copy">
          <span className="eyebrow">DIGITAL EVIDENCE WORKSPACE</span>
          <h2>Clarity across every piece of evidence.</h2>
          <p>Review multimedia evidence, inspect analytical observations, and keep investigation work organized in one place.</p>
          <div className="login-aside-rule" />
          <span className="login-aside-foot">CRIMEVISION AI · INVESTIGATION SUPPORT</span>
        </div>
      </div>
      <div className="login-main">
        <form onSubmit={submit} className="login-card">
          <div className="login-card-mark"><Icon name="shield" size={25} /></div>
          <span className="eyebrow">INVESTIGATOR ACCESS</span>
          <h1>Welcome back</h1>
          <p className="login-description">Sign in to continue to your investigation workspace.</p>

          {error && <div className="form-error" role="alert">{error}</div>}

          <label className="field-label" htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            className="form-input"
            placeholder="name@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
            autoComplete="username"
            required
          />

          <label className="field-label" htmlFor="login-password">Password</label>
          <input
            id="login-password"
            className="form-input"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            autoComplete="current-password"
            required
          />

          <button className="button button-primary login-submit" type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in"}
            {!submitting && <Icon name="arrow" size={17} />}
          </button>
          <p className="login-footnote"><Icon name="shield" size={14} /> Authorized investigation workspace</p>
        </form>
      </div>
    </div>
  );
}

function statusTone(status?: string) {
  const value = (status || "").toLowerCase();
  if (value.includes("complete") || value.includes("closed")) return "badge-success";
  if (value.includes("review")) return "badge-info";
  if (value.includes("analysis") || value.includes("progress")) return "badge-warning";
  return "badge-neutral";
}

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
}

function Dashboard() {
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [newCaseNumber, setNewCaseNumber] = useState("");
  const [newCaseTitle, setNewCaseTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  const loadCases = async () => {
    try {
      const response = await api.get("/api/cases");
      setCases(Array.isArray(response.data) ? response.data : []);
    } catch {
      localStorage.removeItem("token");
      window.location.href = "/";
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCases(); }, []);

  const handleCreateCase = async (event: React.FormEvent) => {
    event.preventDefault();
    setCreating(true);
    try {
      await api.post("/api/cases", {
        case_number: newCaseNumber,
        title: newCaseTitle,
        priority: "medium",
      });
      setShowModal(false);
      setNewCaseNumber("");
      setNewCaseTitle("");
      await loadCases();
    } catch (err: any) {
      alert("Failed to create case: " + (err.response?.data?.detail || err.message));
    } finally {
      setCreating(false);
    }
  };

  const filteredCases = cases.filter((item) => {
    const query = search.trim().toLowerCase();
    return !query || `${item.case_number || ""} ${item.title || ""} ${item.status || ""}`.toLowerCase().includes(query);
  });
  const currentCase = cases[0];

  const openCurrentCase = (hash = "") => {
    if (currentCase?.id) navigate(`/case/${currentCase.id}${hash}`);
    else setShowModal(true);
  };

  return (
    <AppShell active="dashboard" caseId={currentCase?.id} search={search} onSearch={setSearch}>
      <section className="welcome-row">
        <div className="welcome-accent" />
        <div>
          <span className="eyebrow">INVESTIGATION WORKSPACE</span>
          <h1>Welcome back, Investigator</h1>
          <p>Manage investigations, analyze evidence, and uncover insights.</p>
        </div>
        <div className="welcome-meta">
          <span className="meta-label">YOUR WORKSPACE</span>
          <strong>{cases.length} {cases.length === 1 ? "case" : "cases"}</strong>
        </div>
      </section>

      <div className="dashboard-layout">
        <div className="dashboard-primary">
          <section className="quick-actions" aria-label="Quick actions">
            <button className="quick-action quick-action-featured" onClick={() => setShowModal(true)}>
              <span className="quick-icon"><Icon name="plus" size={23} /></span>
              <strong>New Case</strong>
              <small>Create an investigation</small>
            </button>
            <button className="quick-action" onClick={() => openCurrentCase("#evidence")}>
              <span className="quick-icon"><Icon name="upload" size={23} /></span>
              <strong>Upload Evidence</strong>
              <small>Add files to a case</small>
            </button>
            <button className="quick-action" onClick={() => openCurrentCase("#evidence")}>
              <span className="quick-icon"><Icon name="layers" size={23} /></span>
              <strong>View Analysis</strong>
              <small>Review case observations</small>
            </button>
            <button className="quick-action" onClick={() => openCurrentCase("#assistant")}>
              <span className="quick-icon"><Icon name="assistant" size={23} /></span>
              <strong>Ask AI Assistant</strong>
              <small>Query case evidence</small>
            </button>
          </section>

          <section className="panel investigations-panel">
            <div className="panel-heading">
              <div className="panel-title">
                <span className="panel-icon"><Icon name="folderOpen" size={20} /></span>
                <div><h2>Active Investigations</h2><p>Your case workspace</p></div>
              </div>
              <span className="panel-count">{filteredCases.length} records</span>
            </div>

            {loading ? (
              <div className="panel-state"><span className="loading-indicator" />Loading investigation records...</div>
            ) : filteredCases.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon"><Icon name="cases" size={24} /></span>
                <strong>{search ? "No matching investigations" : "No investigations yet"}</strong>
                <p>{search ? "Try another case number or title." : "Create your first case to begin organizing evidence."}</p>
                {!search && <button className="text-action" onClick={() => setShowModal(true)}>Create a case <Icon name="arrow" size={15} /></button>}
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr>
                    <th>Case ID</th><th>Case title</th><th>Status</th><th>Priority</th><th>Updated</th><th aria-label="Actions" />
                  </tr></thead>
                  <tbody>
                    {filteredCases.slice(0, 6).map((item) => (
                      <tr key={item.id} onClick={() => navigate(`/case/${item.id}`)} className="clickable-row">
                        <td className="mono-cell">{item.case_number || `CASE-${item.id}`}</td>
                        <td><span className="case-title-cell">{item.title}</span></td>
                        <td><span className={`status-badge ${statusTone(item.status)}`}>{item.status || "Open"}</span></td>
                        <td><span className="priority-cell">{item.priority || "—"}</span></td>
                        <td className="muted-cell">{formatDate(item.updated_at || item.created_at)}</td>
                        <td><button className="row-open" aria-label={`Open ${item.title}`} onClick={(event) => { event.stopPropagation(); navigate(`/case/${item.id}`); }}><Icon name="arrow" size={16} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {!loading && cases.length > 6 && <div className="panel-footer"><span>Showing 6 of {cases.length} investigations</span></div>}
          </section>

          <section className="feature-banner">
            <div className="feature-content">
              <span className="feature-kicker">MULTIMODAL EVIDENCE WORKSPACE</span>
              <h2>Every detail deserves a closer look.</h2>
              <p>Bring images, recordings, video, and documents together in one case workspace.</p>
              <button className="button button-light" onClick={() => openCurrentCase("#evidence")}>
                Open Evidence Vault <Icon name="arrow" size={17} />
              </button>
            </div>
            <div className="feature-visual" aria-hidden="true">
              <div className="visual-frame"><Icon name="video" size={82} /></div>
              <span className="visual-corner top-left" /><span className="visual-corner bottom-right" />
              <span className="visual-label">EVIDENCE REVIEW</span>
            </div>
          </section>
        </div>

        <aside className="dashboard-secondary">
          <section className="panel current-case-panel">
            <div className="panel-heading">
              <div className="panel-title"><span className="panel-icon"><Icon name="cases" size={20} /></span><h2>Current Case</h2></div>
              {currentCase && <button className="text-action" onClick={() => navigate(`/case/${currentCase.id}`)}>Open case <Icon name="arrow" size={15} /></button>}
            </div>
            {currentCase ? (
              <div className="current-case-content">
                <div className="case-art"><Icon name="shield" size={38} /><span>CASE FILE</span></div>
                <div className="current-case-details">
                  <h3>{currentCase.title}</h3>
                  <span className="case-reference">{currentCase.case_number || `CASE-${currentCase.id}`}</span>
                  <span className={`status-badge ${statusTone(currentCase.status)}`}>{currentCase.status || "Open"}</span>
                  <div className="case-detail-meta"><Icon name="activity" size={15} />Priority: {currentCase.priority || "Not set"}</div>
                  <div className="case-detail-meta"><Icon name="calendar" size={15} />Updated: {formatDate(currentCase.updated_at || currentCase.created_at)}</div>
                </div>
              </div>
            ) : (
              <div className="empty-state compact">
                <strong>No current case</strong>
                <p>Create an investigation to see its overview here.</p>
                <button className="text-action" onClick={() => setShowModal(true)}>Create new case <Icon name="arrow" size={15} /></button>
              </div>
            )}
          </section>

          <section className="panel workflow-panel">
            <div className="panel-heading">
              <div className="panel-title"><span className="panel-icon"><Icon name="layers" size={20} /></span><div><h2>Investigation Workflow</h2><p>Keep the process traceable</p></div></div>
            </div>
            <div className="workflow-list">
              <div className="workflow-step"><span className="workflow-number">01</span><div><strong>Collect evidence</strong><p>Upload source files to a case.</p></div><Icon name="upload" size={18} /></div>
              <div className="workflow-step"><span className="workflow-number">02</span><div><strong>Review observations</strong><p>Inspect model outputs and metadata.</p></div><Icon name="layers" size={18} /></div>
              <div className="workflow-step"><span className="workflow-number">03</span><div><strong>Ask case questions</strong><p>Query the available case evidence.</p></div><Icon name="assistant" size={18} /></div>
            </div>
            <div className="workflow-note"><Icon name="shield" size={16} /><span>AI outputs are analytical observations and should be reviewed by an investigator.</span></div>
          </section>
        </aside>
      </div>

      {showModal && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowModal(false); }}>
          <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="create-case-title">
            <div className="modal-heading">
              <div><span className="eyebrow">NEW INVESTIGATION</span><h2 id="create-case-title">Create new case</h2></div>
              <button className="icon-button modal-close" onClick={() => setShowModal(false)} aria-label="Close dialog"><Icon name="close" /></button>
            </div>
            <p className="modal-description">Create a case workspace before adding evidence.</p>
            <form onSubmit={handleCreateCase}>
              <label className="field-label" htmlFor="case-number">Case number</label>
              <input id="case-number" className="form-input" placeholder="e.g. CASE-2026-001" value={newCaseNumber} onChange={(event) => setNewCaseNumber(event.target.value)} required />
              <label className="field-label" htmlFor="case-title">Case title</label>
              <input id="case-title" className="form-input" placeholder="e.g. Missing vehicle investigation" value={newCaseTitle} onChange={(event) => setNewCaseTitle(event.target.value)} required />
              <div className="modal-actions">
                <button type="button" className="button button-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="button button-primary" disabled={creating}>{creating ? "Creating..." : "Create case"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function CaseDetail() {
  const { id } = useParams();
  const [evidence, setEvidence] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const [selectedEv, setSelectedEv] = useState<string | null>(null);
  const [observations, setObservations] = useState<any[]>([]);
  const [loadingObs, setLoadingObs] = useState(false);
  const [chatQuery, setChatQuery] = useState("");
  const [chatHistory, setChatHistory] = useState<{ role: string; text: string }[]>([]);
  const [isChatting, setIsChatting] = useState(false);
  const [search, setSearch] = useState("");

  const loadEvidence = async () => {
    try {
      const response = await api.get(`/api/cases/${id}/evidence`);
      setEvidence(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadEvidence(); }, [id]);

  useEffect(() => {
    if (window.location.hash) {
      window.setTimeout(() => document.querySelector(window.location.hash)?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    }
  }, []);

  const loadObservations = async (evidenceId: string) => {
    setSelectedEv(evidenceId);
    setLoadingObs(true);
    try {
      const response = await api.get(`/api/cases/${id}/evidence/${evidenceId}/observations`);
      setObservations(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error(err);
      setObservations([]);
    } finally {
      setLoadingObs(false);
    }
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0) return;
    const formData = new FormData();
    formData.append("file", event.target.files[0]);
    setUploading(true);
    try {
      const response = await api.post(`/api/cases/${id}/evidence`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await loadEvidence();
      alert("File uploaded! AI is analyzing it in the background...");
      window.setTimeout(() => loadObservations(String(response.data.id)), 5000);
    } catch (err: any) {
      alert("Upload failed: " + (err.response?.data?.detail || err.message));
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const handleChat = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!chatQuery.trim()) return;
    const userMessage = chatQuery;
    setChatQuery("");
    setChatHistory((previous) => [...previous, { role: "user", text: userMessage }]);
    setIsChatting(true);
    try {
      const response = await api.post(`/api/cases/${id}/chat`, { question: userMessage });
      setChatHistory((previous) => [...previous, { role: "ai", text: response.data.answer }]);
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || err.message || "Unknown error";
      setChatHistory((previous) => [...previous, { role: "ai", text: `Error: ${errorMsg}` }]);
    } finally {
      setIsChatting(false);
    }
  };

  const filteredEvidence = evidence.filter((item) => {
    const query = search.trim().toLowerCase();
    return !query || `${item.original_filename || ""} ${item.mime_type || ""} ${item.sha256 || ""}`.toLowerCase().includes(query);
  });

  return (
    <AppShell active="case" caseId={id} search={search} onSearch={setSearch}>
      <section className="case-page-heading" id="forensic-report">
        <div>
          <Link to="/dashboard" className="back-link">← Back to investigations</Link>
          <span className="eyebrow">CASE WORKSPACE</span>
          <h1>Evidence Vault</h1>
          <p>Manage source files, review AI observations, and query the evidence for this case.</p>
        </div>
        <button className="button button-secondary print-button" onClick={() => window.print()}><Icon name="report" size={17} /> Export report</button>
      </section>

      <section className="case-summary-strip">
        <div><span className="summary-label">CASE REFERENCE</span><strong className="mono-cell">{id}</strong></div>
        <div><span className="summary-label">EVIDENCE FILES</span><strong>{evidence.length}</strong></div>
        <div><span className="summary-label">SELECTED EVIDENCE</span><strong>{selectedEv || "None selected"}</strong></div>
      </section>

      <section className="panel upload-panel" id="evidence">
        <div className="panel-heading">
          <div className="panel-title"><span className="panel-icon"><Icon name="upload" size={20} /></span><div><h2>Add evidence</h2><p>Upload a source file to this investigation.</p></div></div>
        </div>
        <div className="upload-row">
          <div className="upload-copy"><strong>Choose an evidence file</strong><span>Original files are submitted to the existing case upload service.</span></div>
          <input type="file" ref={fileInput} onChange={handleUpload} disabled={uploading} className="visually-hidden" />
          <button className="button button-primary" onClick={() => fileInput.current?.click()} disabled={uploading}>
            <Icon name="upload" size={17} /> {uploading ? "Uploading..." : "Select file"}
          </button>
        </div>
        {uploading && <div className="upload-progress"><span /></div>}
      </section>

      <section className="panel evidence-panel">
        <div className="panel-heading">
          <div className="panel-title"><span className="panel-icon"><Icon name="vault" size={20} /></span><div><h2>Evidence files</h2><p>Select a row to inspect its available AI observations.</p></div></div>
          <span className="panel-count">{filteredEvidence.length} files</span>
        </div>
        {loading ? (
          <div className="panel-state"><span className="loading-indicator" />Loading evidence...</div>
        ) : filteredEvidence.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon"><Icon name="file" size={24} /></span>
            <strong>{search ? "No matching files" : "No evidence uploaded yet"}</strong>
            <p>{search ? "Try another filename or file type." : "Upload the first file to begin reviewing evidence for this case."}</p>
            {!search && <button className="text-action" onClick={() => fileInput.current?.click()}>Select evidence file <Icon name="arrow" size={15} /></button>}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table evidence-table">
              <thead><tr><th>Filename</th><th>File type</th><th>SHA-256</th><th>Review</th></tr></thead>
              <tbody>
                {filteredEvidence.map((item) => (
                  <tr key={item.id} onClick={() => loadObservations(String(item.id))} className={`clickable-row ${selectedEv === String(item.id) ? "selected-row" : ""}`}>
                    <td><div className="filename-cell"><span className="file-type-icon"><Icon name="file" size={17} /></span><span>{item.original_filename}</span></div></td>
                    <td className="muted-cell">{item.mime_type || "Unknown"}</td>
                    <td className="hash-cell">{item.sha256 ? `${item.sha256.substring(0, 18)}…` : "Not available"}</td>
                    <td><span className="review-link">{selectedEv === String(item.id) ? "Selected" : "View analysis"} <Icon name="arrow" size={14} /></span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedEv && (
        <section className="panel observations-panel">
          <div className="panel-heading">
            <div className="panel-title"><span className="panel-icon"><Icon name="activity" size={20} /></span><div><h2>AI observations</h2><p>Results returned for the selected evidence file.</p></div></div>
            <span className="panel-count">Evidence {selectedEv}</span>
          </div>
          {loadingObs ? (
            <div className="panel-state"><span className="loading-indicator" />Loading observations...</div>
          ) : observations.length === 0 ? (
            <div className="empty-state compact"><strong>No observations available</strong><p>No AI observations were returned for this file yet.</p></div>
          ) : (
            <div className="observation-grid">
              {observations.map((observation) => (
                <article key={observation.id} className="observation-card">
                  <span className="observation-type">{observation.observation_type === "object_detection" ? "OBJECT DETECTION" : "AI OBSERVATION"}</span>
                  <h3>{observation.observation_type === "object_detection" ? "Object detected" : "Analysis result"}</h3>
                  {observation.payload?.label && <p>Label <strong>{observation.payload.label}</strong></p>}
                  {observation.payload?.confidence !== undefined && <p>Confidence <strong>{(observation.payload.confidence * 100).toFixed(1)}%</strong></p>}
                  {observation.payload?.text && <p className="observation-text">{observation.payload.text}</p>}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="panel assistant-panel" id="assistant">
        <div className="panel-heading">
          <div className="panel-title"><span className="panel-icon"><Icon name="assistant" size={20} /></span><div><h2>AI Investigation Assistant</h2><p>Ask questions about the evidence in this case.</p></div></div>
          <span className="assistant-label">CASE-GROUNDED CHAT</span>
        </div>
        <div className="chat-history" aria-live="polite">
          {chatHistory.length === 0 && (
            <div className="chat-empty">
              <span className="chat-empty-icon"><Icon name="assistant" size={24} /></span>
              <strong>Start with a question</strong>
              <p>Ask about detected objects, transcribed audio, or observations available in this case.</p>
            </div>
          )}
          {chatHistory.map((message, index) => (
            <div key={index} className={`chat-message ${message.role === "user" ? "chat-user" : "chat-ai"}`}>
              <span className="chat-role">{message.role === "user" ? "YOU" : "CRIMEVISION AI"}</span>
              <div className="chat-bubble">{message.text}</div>
            </div>
          ))}
          {isChatting && <div className="chat-thinking"><span className="loading-indicator" />Preparing a response...</div>}
        </div>
        <form onSubmit={handleChat} className="chat-form">
          <input
            value={chatQuery}
            onChange={(event) => setChatQuery(event.target.value)}
            placeholder="Ask a question about this case..."
            aria-label="Question for AI assistant"
          />
          <button className="button button-primary" type="submit" disabled={isChatting || !chatQuery.trim()}><Icon name="send" size={16} /> Send</button>
        </form>
        <p className="assistant-disclaimer">AI responses are investigative aids. Review all outputs against the original source evidence.</p>
      </section>
    </AppShell>
  );
}

function Protected({ children }: { children: React.ReactNode }) {
  return localStorage.getItem("token") ? <>{children}</> : <Navigate to="/" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="/case/:id" element={<Protected><CaseDetail /></Protected>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
