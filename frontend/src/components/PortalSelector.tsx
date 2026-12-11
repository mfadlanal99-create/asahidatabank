import { motion } from "framer-motion";
import { ArrowRight, Cog, Cpu, Database, FileText, Layers, LogOut, Moon, ShieldCheck, Sun, Wrench } from "lucide-react";
import type { DashboardSummary, SystemConfig, UserProfile } from "../types";

interface PortalSelectorProps {
  user: UserProfile;
  summary: DashboardSummary | null;
  systemConfig: SystemConfig;
  dark: boolean;
  onToggleDark: () => void;
  onSelect: (platform: "databank" | "smts" | "tools" | "teka") => void;
  onLogout: () => void;
}

export function PortalSelector({
  user,
  summary,
  systemConfig,
  dark,
  onToggleDark,
  onSelect,
  onLogout,
}: PortalSelectorProps) {
  const allowed = (user.allowed_portals || "databank,smts,tools,teka")
    .split(",")
    .map((s) => s.trim().toLowerCase());
  const isAdmin = (user.access_level || (user.username === "admin" ? "admin" : "operator")) === "admin";
  const canDatabank = isAdmin || allowed.includes("databank");
  const canSmts = (systemConfig.enable_smts_portal && allowed.includes("smts")) || (isAdmin && systemConfig.enable_smts_portal);
  const canTools = (systemConfig.enable_tools_portal && allowed.includes("tools")) || (isAdmin && systemConfig.enable_tools_portal);
  const canTeka = (systemConfig.enable_teka_portal !== false && allowed.includes("teka")) || (isAdmin && systemConfig.enable_teka_portal !== false);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24 }}
      style={{
        minHeight: "100vh",
        background: "var(--bg-canvas)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 24px",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "fixed",
          top: 20,
          left: 28,
          right: 28,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div className="th-brand-mark" style={{ width: 38, height: 38, fontSize: 12 }}>
            ADB
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14.5 }}>Asahimas Unified Platform</div>
            <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
              {user.full_name} · {user.role}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button type="button" className="gm-btn gm-btn-tonal gm-btn-sm" onClick={onToggleDark}>
            {dark ? <Sun size={15} /> : <Moon size={15} />}
            <span>{dark ? "Light" : "Dark"}</span>
          </button>
          <button type="button" className="gm-btn gm-btn-tonal gm-btn-sm" onClick={onLogout}>
            <LogOut size={14} />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      <div style={{ width: "100%", maxWidth: 1240, marginTop: 32 }}>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          style={{ textAlign: "center", marginBottom: 32 }}
        >
          <span className="status-chip chip-ok" style={{ marginBottom: 12 }}>
            Signed in as {user.full_name}
          </span>
          <h1 style={{ margin: "10px 0 8px", fontSize: "clamp(26px, 3vw, 36px)", fontWeight: 700, letterSpacing: "-0.025em" }}>
            Choose your workspace
          </h1>
          <p style={{ margin: 0, color: "var(--text-muted)", fontSize: 14.5 }}>
            Enter plant reliability operations, launch 3D mechanical simulators, explore Asahi 3D Machine World, or use All-in-One PDF Tools.
          </p>
        </motion.div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 18,
          }}
        >
          {canDatabank && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.28, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => onSelect("databank")}
            className="ks-card"
            style={{
              textAlign: "left",
              cursor: "pointer",
              padding: 22,
              display: "flex",
              flexDirection: "column",
              gap: 18,
              border: "1px solid var(--border-card)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: "var(--accent-coral)",
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Database size={22} />
              </div>
              <span className="status-chip chip-info">CMMS &amp; CRM</span>
            </div>

            <div>
              <h2 style={{ margin: "0 0 6px", fontSize: 21, fontWeight: 700 }}>Asahimas Data Bank</h2>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.55 }}>
                Centralized plant reliability OS: Work Orders, Asset Registry, MRO Inventory, Purchase Orders, Vendors, Safety &amp; LOTO, PM Schedules, RCA Logs, and Document Vault.
              </p>
            </div>

            <div className="ks-subtile" style={{ flexDirection: "row", justifyContent: "space-between", gap: 8, padding: "11px 12px", marginTop: "auto" }}>
              <div>
                <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>Assets</div>
                <div style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap" }}>{summary?.total_assets ?? 11}</div>
              </div>
              <div>
                <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>Open WOs</div>
                <div style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap" }}>{summary?.open_work_orders ?? 6}</div>
              </div>
              <div>
                <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>PM Compliance</div>
                <div style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap" }}>{summary?.pm_compliance_pct ?? 66.7}%</div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                <ShieldCheck size={14} /> Live Telemetry
              </span>
              <span className="gm-btn gm-btn-aurora gm-btn-sm">
                Enter Data Bank <ArrowRight size={14} />
              </span>
            </div>
          </motion.button>
          )}

          {canSmts && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.28, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => onSelect("smts")}
            className="ks-card"
            style={{
              textAlign: "left",
              cursor: "pointer",
              padding: 22,
              display: "flex",
              flexDirection: "column",
              gap: 18,
              border: "1px solid var(--border-card)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: "var(--ink-900)",
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Cpu size={22} />
              </div>
              <span className="status-chip chip-ok">3D Lab &amp; Training</span>
            </div>

            <div>
              <h2 style={{ margin: "0 0 6px", fontSize: 21, fontWeight: 700 }}>Asahi SMTS</h2>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.55 }}>
                Interactive 3D Mechanical Simulator &amp; Training System: centrifugal pumps, compressors, valves, bearings, physics troubleshooting, and competency handbooks.
              </p>
            </div>

            <div className="ks-subtile" style={{ flexDirection: "row", justifyContent: "space-between", gap: 8, padding: "11px 12px", marginTop: "auto" }}>
              <div>
                <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>Engine</div>
                <div style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap" }}>Three.js</div>
              </div>
              <div>
                <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>Languages</div>
                <div style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap" }}>EN · ID · JP</div>
              </div>
              <div>
                <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>Modules</div>
                <div style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap" }}>Interactive</div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                <Wrench size={14} /> Physics &amp; 3D
              </span>
              <span className="gm-btn gm-btn-aurora gm-btn-sm">
                Enter Asahi SMTS <ArrowRight size={14} />
              </span>
            </div>
          </motion.button>
          )}

          {canTools && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.28, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => onSelect("tools")}
            className="ks-card"
            style={{
              textAlign: "left",
              cursor: "pointer",
              padding: 22,
              display: "flex",
              flexDirection: "column",
              gap: 18,
              border: "1px solid var(--border-card)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: "#2563EB",
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FileText size={22} />
              </div>
              <span className="status-chip chip-info">PDF &amp; Office Suite</span>
            </div>

            <div>
              <h2 style={{ margin: "0 0 6px", fontSize: 21, fontWeight: 700 }}>Asahi All-in-One Tools</h2>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.55 }}>
                Private, offline-first PDF &amp; document studio: Merge, Split, Compress, OCR, Word/Excel/PPT conversion, Sign, Watermark, Redact, and multi-step Workflows.
              </p>
            </div>

            <div className="ks-subtile" style={{ flexDirection: "row", justifyContent: "space-between", gap: 8, padding: "11px 12px", marginTop: "auto" }}>
              <div>
                <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>Processing</div>
                <div style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap" }}>100% Local</div>
              </div>
              <div>
                <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>OCR Engine</div>
                <div style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap" }}>Tesseract</div>
              </div>
              <div>
                <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>Pipelines</div>
                <div style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap" }}>Workflows</div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                <Layers size={14} /> PDF Utilities
              </span>
              <span className="gm-btn gm-btn-aurora gm-btn-sm">
                Open Tools <ArrowRight size={14} />
              </span>
            </div>
          </motion.button>
          )}

          {canTeka && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.28, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => onSelect("teka")}
            className="ks-card"
            style={{
              textAlign: "left",
              cursor: "pointer",
              padding: 22,
              display: "flex",
              flexDirection: "column",
              gap: 18,
              border: "1px solid var(--border-card)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: "#E05E12",
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Cog size={22} />
              </div>
              <span className="status-chip chip-ok">3D Machine World</span>
            </div>

            <div>
              <h2 style={{ margin: "0 0 6px", fontSize: 21, fontWeight: 700 }}>Asahi 3D Machine World</h2>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.55 }}>
                Interactive 3D machine twins & Section A-A cutaways: TEKA THZ 4500 A turbine pan mixer, Rotex Gearbox, and plant equipment.
              </p>
            </div>

            <div className="ks-subtile" style={{ flexDirection: "row", justifyContent: "space-between", gap: 8, padding: "11px 12px", marginTop: "auto" }}>
              <div>
                <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>Machines</div>
                <div style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap" }}>2 Active</div>
              </div>
              <div>
                <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>Models</div>
                <div style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap" }}>3D CAD</div>
              </div>
              <div>
                <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>Inspection</div>
                <div style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap" }}>Section A-A</div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                <Wrench size={14} /> 3D Inspection
              </span>
              <span className="gm-btn gm-btn-aurora gm-btn-sm">
                Enter 3D World <ArrowRight size={14} />
              </span>
            </div>
          </motion.button>
          )}
        </div>

        <footer
          style={{
            marginTop: 32,
            paddingTop: 16,
            borderTop: "1px solid var(--border-subtle)",
            textAlign: "center",
            fontSize: 12,
            color: "var(--text-muted)",
            letterSpacing: "0.01em",
          }}
        >
          © {new Date().getFullYear()} PT Asahimas Flat Glass Tbk — M. Fadlan Alamsyah - Maintenance Float RMBP Engineering. All rights reserved.
        </footer>
      </div>
    </motion.div>
  );
}
