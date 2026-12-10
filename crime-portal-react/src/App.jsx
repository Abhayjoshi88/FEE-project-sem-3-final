import React, { useState, useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./index.css";

// 4) IMAGES THROUGH ARRAY (Rapid Response Divisions & Safety Units)
const emergencyUnits = [
  {
    id: 1,
    title: "Cyber Crime & UPI Fraud Cell",
    helpline: "1930",
    image: "https://cdn-icons-png.flaticon.com/512/2092/2092663.png",
    desc: "24/7 digital forensics, phishing & financial scam response.",
  },
  {
    id: 2,
    title: "Women & Child Safety Wing",
    helpline: "1091",
    image: "https://cdn-icons-png.flaticon.com/512/3062/3062634.png",
    desc: "Dedicated rapid dispatch and confidential legal aid.",
  },
  {
    id: 3,
    title: "Municipal Police Dispatch",
    helpline: "112",
    image: "https://cdn-icons-png.flaticon.com/512/1022/1022331.png",
    desc: "Immediate precinct patrol and emergency SOS response.",
  },
  {
    id: 4,
    title: "Traffic & Highway Patrol",
    helpline: "1073",
    image: "https://cdn-icons-png.flaticon.com/512/2554/2554936.png",
    desc: "Live highway accident response and vehicle recovery.",
  },
];

const initialCases = [
  {
    trackingId: "CS-849201",
    citizenName: "Anonymous Citizen",
    category: "Cyber Fraud / Online Scam",
    location: "Sector 17 Plaza, Precinct 1",
    details: "Unauthorized UPI payment request link reported.",
    status: "Under Investigation",
    time: "10:42 AM",
  },
  {
    trackingId: "CS-731904",
    citizenName: "Rohan Sharma",
    category: "Vehicle Theft",
    location: "Sector 9 Market Parking",
    details: "Two-wheeler reported missing near North Gate.",
    status: "Patrol Dispatched",
    time: "11:15 AM",
  },
];

export default function App() {
  // 1) useState: Loader, Countdown, Active Tab, Officer Auth, Form & Cases
  const [isLoading, setIsLoading] = useState(true);
  const [countdown, setCountdown] = useState(3);
  const [activeTab, setActiveTab] = useState("overview");

  // Officer Login States
  const [showOfficerModal, setShowOfficerModal] = useState(false);
  const [badgeId, setBadgeId] = useState("");
  const [officerPasscode, setOfficerPasscode] = useState("");
  const [authStatus, setAuthStatus] = useState("");
  const [authError, setAuthError] = useState(false);
  const [loggedInOfficer, setLoggedInOfficer] = useState(null);
  const [dispatchLogs, setDispatchLogs] = useState([
    "[10:45 AM] Precinct 1 Cyber Node synced with Central Registry.",
    "[11:16 AM] Patrol Unit Alpha-4 assigned to Case CS-731904.",
  ]);

  // Citizen Report States
  const [citizenName, setCitizenName] = useState("");
  const [category, setCategory] = useState("Cyber Fraud / Online Scam");
  const [location, setLocation] = useState("");
  const [details, setDetails] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const [reports, setReports] = useState(initialCases);
  const [searchQuery, setSearchQuery] = useState("");

  // 2) useRef: Direct DOM references
  const reportInputRef = useRef(null);
  const searchInputRef = useRef(null);
  const badgeInputRef = useRef(null);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  // 3) useEffect #1: 3-second loader with 3 -> 2 -> 1 countdown
  useEffect(() => {
    if (!isLoading) return;
    setCountdown(3);

    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 1));
    }, 1000);

    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [isLoading]);

  // 3) useEffect #2: Free OpenStreetMap Leaflet Heatmap (Zero API Key Errors)
  useEffect(() => {
    if (isLoading || !mapContainerRef.current) return;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current).setView([30.7333, 76.7794], 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    const hotspots = [
      { coords: [30.7415, 76.7827], label: "Precinct 1 (Sector 17): Cyber & Retail Patrol Active" },
      { coords: [30.6942, 76.8606], label: "Precinct 4 (Panchkula): Highway Dispatch Ready" },
      { coords: [30.7046, 76.7179], label: "Precinct 7 (Mohali IT Park): 24/7 Cyber Cell" },
    ];

    hotspots.forEach((spot) => {
      L.circleMarker(spot.coords, {
        radius: 11,
        fillColor: "#10b981",
        color: "#34d399",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.5,
      })
        .addTo(map)
        .bindPopup(spot.label);
    });

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isLoading, activeTab]);

  const openOfficerModal = () => {
    setAuthStatus("");
    setAuthError(false);
    setShowOfficerModal(true);
    setTimeout(() => {
      if (badgeInputRef.current) badgeInputRef.current.focus();
    }, 100);
  };

  const fillDemoOfficer = () => {
    setBadgeId("OFF-409");
    setOfficerPasscode("SHIELD2026");
    setAuthError(false);
    setAuthStatus("Demo Precinct Credentials Loaded. Click Authenticate.");
  };

  // 5) PROMISE #1: Async Officer Credential Verification
  const verifyOfficerPromise = (badge, pass) => {
    return new Promise((resolve, reject) => {
      setAuthError(false);
      setAuthStatus("Verifying Badge Signature with Precinct Server...");
      setTimeout(() => {
        if (badge.trim().length < 3 || pass.trim().length < 4) {
          reject("Access Denied: Invalid Badge ID or Passcode (min 4 chars).");
        } else {
          resolve({
            badge: badge.trim().toUpperCase(),
            name: badge.trim().toUpperCase() === "OFF-409" ? "Insp. Vikramaditya Rao" : `Duty Officer (${badge.trim().toUpperCase()})`,
            precinct: "Central Command Precinct-01",
            clearance: "LEVEL-4 TACTICAL",
          });
        }
      }, 900);
    });
  };

  const handleOfficerLogin = (e) => {
    e.preventDefault();
    verifyOfficerPromise(badgeId, officerPasscode)
      .then((officerProfile) => {
        setLoggedInOfficer(officerProfile);
        setShowOfficerModal(false);
        setBadgeId("");
        setOfficerPasscode("");
        setActiveTab("officer-hq"); // Directly opens Officer HQ Dashboard!
        const timeNow = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        setDispatchLogs((prev) => [
          `[${timeNow}] ${officerProfile.name} (${officerProfile.badge}) authenticated into Officer HQ.`,
          ...prev,
        ]);
      })
      .catch((err) => {
        setAuthError(true);
        setAuthStatus(err);
      });
  };

  const handleOfficerAction = (trackingId, newStatus) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setReports((prev) =>
      prev.map((item) =>
        item.trackingId === trackingId ? { ...item, status: newStatus } : item
      )
    );
    setDispatchLogs((prev) => [
      `[${timeNow}] ${loggedInOfficer.badge} updated ${trackingId} -> "${newStatus}"`,
      ...prev,
    ]);
  };

  const handleDeleteCase = (trackingId) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setReports((prev) => prev.filter((item) => item.trackingId !== trackingId));
    setDispatchLogs((prev) => [
      `[${timeNow}] ${loggedInOfficer.badge} archived/closed ${trackingId}`,
      ...prev,
    ]);
  };

  const handleJumpToReport = () => {
    setActiveTab("file-report");
    setTimeout(() => {
      if (reportInputRef.current) reportInputRef.current.focus();
    }, 100);
  };

  const handleJumpToTrack = () => {
    setActiveTab("track-cases");
    setTimeout(() => {
      if (searchInputRef.current) searchInputRef.current.focus();
    }, 100);
  };

  // 5) PROMISE #2: Simulates async complaint encryption & server registration
  const submitReportPromise = (payload) => {
    return new Promise((resolve, reject) => {
      setIsError(false);
      setStatusMsg("Encrypting evidence packet & routing to municipal precinct...");
      setTimeout(() => {
        if (!payload.citizenName.trim() || !payload.location.trim()) {
          reject("Validation Error: Please enter Citizen Name (or Anonymous) and Location.");
        } else {
          const trackingId = "CS-" + Math.floor(100000 + Math.random() * 900000);
          resolve({
            ...payload,
            trackingId,
            status: "Active Investigation",
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          });
        }
      }, 1200);
    });
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    submitReportPromise({ citizenName, category, location, details })
      .then((saved) => {
        setIsError(false);
        setReports((prev) => [saved, ...prev]);
        setStatusMsg(`Success! Encrypted Case Registered with ID: ${saved.trackingId}`);
        setCitizenName("");
        setLocation("");
        setDetails("");
      })
      .catch((err) => {
        setIsError(true);
        setStatusMsg(err);
      });
  };

  const filteredReports = reports.filter(
    (r) =>
      r.trackingId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ==================== 3-SECOND LOADER SCREEN ====================
  if (isLoading) {
    return (
      <div className="loader-overlay" role="status" aria-live="polite">
        <div className="loader-radar">
          <div className="loader-shield-inner">🛡️</div>
        </div>
        <h2 style={{ marginTop: "22px", fontSize: "1.45rem", letterSpacing: "0.6px" }}>
          CITIZEN<span style={{ color: "#34d399" }}>SHIELD</span> GOV-PORTAL
        </h2>
        <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginTop: "6px" }}>
          Initializing TLS 1.3 encrypted citizen gateway &amp; precinct nodes...
        </p>
        <div className="loader-countdown">Launching in {countdown}s...</div>
        <div className="loader-track">
          <div className="loader-fill" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="cyber-grid-overlay" />

      {/* TIER 1: TOP LIVE TELEMETRY & OFFICER LOGIN BAR */}
      <div className="top-status-bar">
        <div className="status-left">
          <span className="live-badge">
            <span className="live-pulse" /> LIVE FEED
          </span>
          <span>
            SYSTEM STATUS: Encrypted anonymous reporting gateway operating at 99.99% uptime.
          </span>
        </div>

        <div className="status-right">
          <span className="tls-tag">🔒 TLS 1.3 SECURE</span>
          {loggedInOfficer ? (
            <span className="officer-pill">
              👮 {loggedInOfficer.badge} ({loggedInOfficer.clearance})
              <button
                onClick={() => {
                  setLoggedInOfficer(null);
                  if (activeTab === "officer-hq") setActiveTab("overview");
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#fda4af",
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                Logout
              </button>
            </span>
          ) : (
            <button className="btn-officer-login" onClick={openOfficerModal}>
              👮 Officer Login
            </button>
          )}
        </div>
      </div>

      {/* TIER 2: MULTI-NAVIGATION FUTURISTIC NAVBAR */}
      <nav className="main-navbar">
        <div className="brand-group">
          <div className="brand-icon">🛡️</div>
          <div>
            <div className="brand-name">
              CITIZEN<span>SHIELD</span> <span className="gov-badge">GOV-PORTAL</span>
            </div>
            <div className="brand-tagline">
              Municipal Crime Reporting &amp; Public Safety
            </div>
          </div>
        </div>

        {/* Multiple Navigation Tabs */}
        <div className="nav-tabs-bar">
          <button
            className={`nav-tab ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            Command Center
          </button>
          <button
            className={`nav-tab ${activeTab === "file-report" ? "active" : ""}`}
            onClick={handleJumpToReport}
          >
            File e-FIR
          </button>
          <button
            className={`nav-tab ${activeTab === "track-cases" ? "active" : ""}`}
            onClick={handleJumpToTrack}
          >
            Track Cases ({reports.length})
          </button>
          <button
            className={`nav-tab ${activeTab === "live-map" ? "active" : ""}`}
            onClick={() => setActiveTab("live-map")}
          >
            Crime Heatmap
          </button>
          <button
            className={`nav-tab ${activeTab === "helplines" ? "active" : ""}`}
            onClick={() => setActiveTab("helplines")}
          >
            Safety Units
          </button>

          {/* UNLOCKS WHEN OFFICER LOGS IN */}
          {loggedInOfficer && (
            <button
              className={`nav-tab ${activeTab === "officer-hq" ? "active" : ""}`}
              onClick={() => setActiveTab("officer-hq")}
              style={{ borderColor: "rgba(52, 211, 153, 0.5)" }}
            >
              🛡️ Officer HQ
            </button>
          )}
        </div>

        <div className="nav-right-actions">
          <button
            className="btn-replay"
            onClick={() => setIsLoading(true)}
            title="Replay 3-Second Loader"
          >
            ↻ 3s Loader
          </button>
          <button
            className="btn-sos"
            onClick={() =>
              alert("🚨 EMERGENCY SOS DISPATCHED: Nearest Precinct Patrol Notified (Dial 112)")
            }
          >
            🚨 SOS / 112
          </button>
        </div>
      </nav>

      {/* MAIN CONTENT AREA */}
      <main className="page-container">
        {/* DEDICATED OFFICER HQ VIEW (Visible when Officer logs in) */}
        {loggedInOfficer && (activeTab === "officer-hq" || activeTab === "overview") && (
          <section className="officer-hq-banner">
            <div className="officer-id-card">
              <div className="officer-avatar">👮‍♂️</div>
              <div>
                <span className="clearance-chip">{loggedInOfficer.clearance}</span>
                <h2 style={{ fontSize: "1.2rem" }}>
                  Welcome, {loggedInOfficer.name} ({loggedInOfficer.badge})
                </h2>
                <p style={{ color: "#94a3b8", fontSize: "0.84rem", marginTop: "2px" }}>
                  {loggedInOfficer.precinct} • Live Case Control &amp; Dispatch Console Unlocked
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button
                className="btn-emerald"
                onClick={() => setActiveTab("officer-hq")}
              >
                Open Officer Dispatch Console
              </button>
            </div>
          </section>
        )}

        {/* OFFICER HQ FULL CONSOLE TAB */}
        {loggedInOfficer && activeTab === "officer-hq" && (
          <section className="workspace-grid">
            <div className="panel-card">
              <h2 className="section-label">
                Active Precinct Cases — Command Control ({reports.length})
              </h2>
              {reports.map((rep) => (
                <div key={rep.trackingId} className="case-item">
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <strong style={{ color: "#34d399", fontFamily: "JetBrains Mono, monospace" }}>
                      {rep.trackingId}
                    </strong>
                    <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{rep.time}</span>
                  </div>
                  <div style={{ fontWeight: 700, marginTop: "4px" }}>
                    {rep.category} — {rep.location}
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "#94a3b8", marginTop: "4px" }}>
                    Citizen: <strong>{rep.citizenName}</strong> • Current Status:{" "}
                    <span style={{ color: "#34d399", fontWeight: 600 }}>{rep.status}</span>
                  </div>

                  {/* Officer Tactical Action Buttons */}
                  <div className="officer-action-row">
                    <button
                      className="btn-mini"
                      onClick={() => handleOfficerAction(rep.trackingId, "Patrol Unit Dispatched")}
                    >
                      🚓 Dispatch Patrol
                    </button>
                    <button
                      className="btn-mini"
                      onClick={() => handleOfficerAction(rep.trackingId, "Resolved & Closed")}
                    >
                      ✅ Mark Resolved
                    </button>
                    <button
                      className="btn-mini danger"
                      onClick={() => handleDeleteCase(rep.trackingId)}
                    >
                      🗑️ Close Case
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="panel-card">
              <h2 className="section-label">Live Precinct Radio &amp; Audit Log</h2>
              <p style={{ color: "#94a3b8", fontSize: "0.84rem", marginBottom: "12px" }}>
                Every officer dispatch or case update is recorded with badge timestamp.
              </p>
              <div className="dispatch-log-box">
                {dispatchLogs.map((entry, idx) => (
                  <div key={idx} style={{ marginBottom: "8px" }}>
                    &gt; {entry}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* HERO BANNER (Command Center) */}
        {activeTab === "overview" && (
          <section className="hero-card">
            <div>
              <div className="hero-pill">
                🛡️ 24/7 Encrypted Citizen Reporting &amp; Dispatch
              </div>
              <h1 className="hero-title">
                Report Incidents Rapidly. <span className="highlight">Protect Your Community.</span>
              </h1>
              <p className="hero-desc">
                Submit non-emergency crime reports, upload digital evidence, submit 100% anonymous tips, and monitor live investigation progress across all municipal precincts.
              </p>
              <div className="hero-actions">
                <button className="btn-emerald" onClick={handleJumpToReport}>
                  📄 File Incident Report
                </button>
                <button className="btn-secondary" onClick={handleJumpToTrack}>
                  🔍 Track Existing ({reports.length})
                </button>
              </div>
            </div>

            <div className="telemetry-grid">
              <div className="stat-tile">
                <div className="stat-value">99.99%</div>
                <div className="stat-label">Gateway Uptime</div>
              </div>
              <div className="stat-tile">
                <div className="stat-value">&lt; 4 min</div>
                <div className="stat-label">Avg Dispatch Time</div>
              </div>
              <div className="stat-tile">
                <div className="stat-value">{reports.length}</div>
                <div className="stat-label">Active Case Files</div>
              </div>
              <div className="stat-tile">
                <div className="stat-value">AES-256</div>
                <div className="stat-label">Anonymous Encryption</div>
              </div>
            </div>
          </section>
        )}

        {/* 4) IMAGES THROUGH ARRAY */}
        {(activeTab === "overview" || activeTab === "helplines") && (
          <section>
            <h2 className="section-label">Rapid Response Divisions &amp; Helplines</h2>
            <div className="units-grid">
              {emergencyUnits.map((unit) => (
                <div key={unit.id} className="unit-card">
                  <div className="unit-img-wrap">
                    <img src={unit.image} alt={unit.title} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: "0.98rem", fontWeight: 700 }}>{unit.title}</h3>
                    <span className="unit-dial">HELPLINE: {unit.helpline}</span>
                    <p style={{ fontSize: "0.8rem", color: "#94a3b8" }}>{unit.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FORM + LIVE CASE TRACKER */}
        {(activeTab === "overview" ||
          activeTab === "file-report" ||
          activeTab === "track-cases") && (
          <section className="workspace-grid">
            {(activeTab === "overview" || activeTab === "file-report") && (
              <div className="panel-card">
                <h2 className="section-label">Lodge Encrypted Incident Report</h2>
                <form onSubmit={handleReportSubmit} className="form-stack">
                  <div>
                    <label className="field-label">
                      Complainant Name (or Type &quot;Anonymous&quot;)
                    </label>
                    <input
                      ref={reportInputRef}
                      type="text"
                      className="portal-input"
                      placeholder="Enter full name or Anonymous..."
                      value={citizenName}
                      onChange={(e) => setCitizenName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="field-label">Incident Classification</label>
                    <select
                      className="portal-input"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option value="Cyber Fraud / Online Scam">Cyber Fraud / Online Scam</option>
                      <option value="Theft & Burglary">Theft &amp; Burglary</option>
                      <option value="Vehicle Theft">Vehicle Theft</option>
                      <option value="Suspicious Activity / Tip">Suspicious Activity / Tip</option>
                    </select>
                  </div>

                  <div>
                    <label className="field-label">Precinct / Incident Location</label>
                    <input
                      type="text"
                      className="portal-input"
                      placeholder="e.g., Sector 17 Market, Precinct 1"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="field-label">Evidence &amp; Incident Summary</label>
                    <textarea
                      rows="3"
                      className="portal-input"
                      placeholder="Describe incident details, timestamps, or evidence..."
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                    />
                  </div>

                  <button type="submit" className="btn-emerald" style={{ width: "100%" }}>
                    Submit Encrypted Report
                  </button>
                </form>

                {statusMsg && (
                  <div className={`alert-box ${isError ? "err" : ""}`}>{statusMsg}</div>
                )}
              </div>
            )}

            {(activeTab === "overview" || activeTab === "track-cases") && (
              <div className="panel-card">
                <h2 className="section-label">
                  Live Investigation Progress ({filteredReports.length})
                </h2>

                <input
                  ref={searchInputRef}
                  type="text"
                  className="portal-input"
                  style={{ marginBottom: "14px" }}
                  placeholder="🔍 Search by Case ID (e.g., CS-849201), Category, or Location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />

                {filteredReports.map((rep) => (
                  <div key={rep.trackingId} className="case-item">
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <strong
                        style={{
                          color: "#34d399",
                          fontFamily: "JetBrains Mono, monospace",
                        }}
                      >
                        {rep.trackingId}
                      </strong>
                      <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{rep.time}</span>
                    </div>

                    <div style={{ fontWeight: 700, marginTop: "4px" }}>
                      {rep.category} — {rep.location}
                    </div>

                    {rep.details && (
                      <div style={{ fontSize: "0.82rem", color: "#cbd5e1", marginTop: "4px" }}>
                        {rep.details}
                      </div>
                    )}

                    <div style={{ fontSize: "0.8rem", color: "#94a3b8", marginTop: "8px" }}>
                      By: <strong>{rep.citizenName}</strong> • Status:{" "}
                      <span style={{ color: "#34d399", fontWeight: 600 }}>{rep.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* INTERACTIVE LEAFLET CRIME HEATMAP */}
        {(activeTab === "overview" || activeTab === "live-map") && (
          <section className="panel-card">
            <h2 className="section-label">Live Municipal Precinct &amp; Patrol Heatmap</h2>
            <p style={{ color: "#94a3b8", fontSize: "0.85rem", marginBottom: "14px" }}>
              Click on any glowing precinct node on the map to inspect active patrol units.
            </p>
            <div ref={mapContainerRef} className="map-frame" />
          </section>
        )}
      </main>

      <footer className="portal-footer">
        CITIZENSHIELD GOV-PORTAL • Encrypted Municipal Crime Reporting &amp; Dispatch System • Emergency Dial: 112
      </footer>

      {/* UPGRADED OFFICER LOGIN MODAL */}
      {showOfficerModal && (
        <div className="modal-backdrop" onClick={() => setShowOfficerModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
              <span style={{ fontSize: "1.4rem" }}>🛡️</span>
              <h3 style={{ fontSize: "1.15rem" }}>Precinct Officer Authentication</h3>
            </div>
            <p style={{ color: "#94a3b8", fontSize: "0.82rem", marginBottom: "14px" }}>
              Enter your Municipal Badge ID or use 1-Click Demo Credentials for live evaluation.
            </p>

            <button type="button" className="demo-fill-btn" onClick={fillDemoOfficer}>
              ⚡ 1-Click Fill Demo Credentials (OFF-409)
            </button>

            <form onSubmit={handleOfficerLogin} className="form-stack">
              <div>
                <label className="field-label">OFFICER BADGE ID</label>
                <input
                  ref={badgeInputRef}
                  type="text"
                  className="portal-input"
                  placeholder="e.g., OFF-409"
                  value={badgeId}
                  onChange={(e) => setBadgeId(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="field-label">TACTICAL PASSCODE</label>
                <input
                  type="password"
                  className="portal-input"
                  placeholder="••••••••"
                  value={officerPasscode}
                  onChange={(e) => setOfficerPasscode(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
                <button type="submit" className="btn-emerald" style={{ flex: 1 }}>
                  Verify &amp; Enter HQ
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowOfficerModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>

            {authStatus && (
              <div className={`alert-box ${authError ? "err" : ""}`}>{authStatus}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}