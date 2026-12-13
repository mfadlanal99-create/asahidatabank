import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Archive,
  Check,
  Database,
  Download,
  Globe,
  History,
  KeyRound,
  Megaphone,
  Plus,
  RefreshCw,
  Save,
  Shield,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  X,
} from "lucide-react";
import { api } from "../api";
import type {
  AdminOverview,
  AuditLogItem,
  BackupEntry,
  SystemConfig,
  UserProfile,
} from "../types";
import { chipClass, formatLabel } from "../utils";

type AdminSection = "users" | "site" | "data" | "audit" | "backups";

const ACCESS_LEVELS = ["admin", "manager", "engineer", "operator", "viewer"] as const;

const PORTAL_OPTIONS = [
  { id: "databank", label: "Data Bank (CMMS)" },
  { id: "smts", label: "Asahi SMTS (Simulators)" },
  { id: "tools", label: "All-in-One Tools (PDF)" },
  { id: "teka", label: "Asahi 3D Machine World" },
];

const PERMISSION_OPTIONS = [
  { id: "manage_users", label: "Manage Users" },
  { id: "manage_settings", label: "System Settings" },
  { id: "delete_records", label: "Delete Records" },
  { id: "approve_permits", label: "Approve Permits" },
  { id: "approve_pos", label: "Approve POs" },
  { id: "edit_assets", label: "Edit Assets" },
  { id: "create_work_orders", label: "Create Work Orders" },
  { id: "export_data", label: "Export Data" },
  { id: "trigger_backups", label: "Trigger Backups" },
];

const MODULE_LINKS: Array<{ key: string; label: string; tab: string }> = [
  { key: "assets", label: "Asset Registry", tab: "assets" },
  { key: "work_orders", label: "Work Orders", tab: "work_orders" },
  { key: "parts", label: "Spare Parts (MRO)", tab: "parts" },
  { key: "vendors", label: "Vendors & CRM", tab: "vendors" },
  { key: "purchase_orders", label: "Purchase Orders", tab: "purchase_orders" },
  { key: "permits", label: "Safety & LOTO Permits", tab: "permits" },
  { key: "handovers", label: "Shift Handover Logs", tab: "handovers" },
  { key: "documents", label: "Document Vault", tab: "documents" },
  { key: "schedules", label: "PM Schedules", tab: "schedules" },
  { key: "breakdowns", label: "Breakdown & RCA Logs", tab: "breakdowns" },
];

interface AdminControlViewProps {
  currentUser: UserProfile;
  systemConfig: SystemConfig;
  onConfigUpdated: (cfg: SystemConfig) => void;
  onNavigateTab: (tab: string) => void;
  onRefreshAll: () => void;
  onToast: (msg: string) => void;
}

function parsePerms(raw?: string): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function parsePortals(raw?: string): string[] {
  if (!raw) return ["databank", "smts", "tools", "teka"];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function backupName(b?: BackupEntry | null): string {
  return b?.filename || b?.file_name || "backup.zip";
}

function initials(name?: string): string {
  return (
    (name || "U")
      .split(" ")
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U"
  );
}

export function AdminControlView({
  currentUser,
  systemConfig,
  onConfigUpdated,
  onNavigateTab,
  onRefreshAll,
  onToast,
}: AdminControlViewProps) {
  const [section, setSection] = useState<AdminSection>("users");
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [backups, setBackups] = useState<BackupEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // User management state
  const [levelFilter, setLevelFilter] = useState("All");
  const [userSearch, setUserSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Inspector edit draft for selected user
  const [editFullName, setEditFullName] = useState("");
  const [editRole, setEditRole] = useState("");
  const [editDept, setEditDept] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editLevel, setEditLevel] = useState("operator");
  const [editActive, setEditActive] = useState(true);
  const [editPortals, setEditPortals] = useState<string[]>([]);
  const [editPerms, setEditPerms] = useState<string[]>([]);
  const [resetPwd, setResetPwd] = useState("");
  const [savingUser, setSavingUser] = useState(false);

  // New user form state
  const [newUser, setNewUser] = useState({
    username: "",
    full_name: "",
    role: "Maintenance Engineer",
    department: "Plant Reliability",
    access_level: "engineer",
    email: "",
    phone: "",
    password: "",
  });

  // Site settings draft
  const [cfgDraft, setCfgDraft] = useState<SystemConfig>(systemConfig);
  const [savingCfg, setSavingCfg] = useState(false);

  // Audit filter
  const [auditFilter, setAuditFilter] = useState("All");

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [ov, us, logs, bk, cfg] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminUsers(),
        api.getAdminAuditLogs(),
        api.getAdminBackups(),
        api.getAdminSettings(),
      ]);
      setOverview(ov);
      setUsers(us);
      setAuditLogs(logs);
      setBackups(bk.backups ?? []);
      setCfgDraft(cfg);
      onConfigUpdated(cfg);
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (levelFilter === "inactive") {
        if (u.is_active !== false) return false;
      } else if (levelFilter !== "All" && (u.access_level || "operator") !== levelFilter) {
        return false;
      }
      if (userSearch.trim()) {
        const q = userSearch.trim().toLowerCase();
        return (
          u.username.toLowerCase().includes(q) ||
          u.full_name.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q) ||
          u.department.toLowerCase().includes(q) ||
          (u.email || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, levelFilter, userSearch]);

  useEffect(() => {
    if (filteredUsers.length > 0 && !filteredUsers.some((u) => u.id === selectedUserId)) {
      setSelectedUserId(filteredUsers[0].id);
    }
  }, [filteredUsers, selectedUserId]);

  const activeUser = filteredUsers.find((u) => u.id === selectedUserId) ?? filteredUsers[0] ?? null;

  useEffect(() => {
    if (!activeUser) return;
    setEditFullName(activeUser.full_name);
    setEditRole(activeUser.role);
    setEditDept(activeUser.department);
    setEditEmail(activeUser.email || "");
    setEditPhone(activeUser.phone || "");
    setEditLevel(activeUser.access_level || "operator");
    setEditActive(activeUser.is_active !== false);
    setEditPortals(parsePortals(activeUser.allowed_portals));
    setEditPerms(parsePerms(activeUser.permissions));
    setResetPwd("");
  }, [activeUser?.id, activeUser?.full_name, activeUser?.access_level, activeUser?.is_active]);

  const toggleItem = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const handleSaveUser = async () => {
    if (!activeUser) return;
    setSavingUser(true);
    try {
      await api.updateAdminUser(activeUser.id, {
        full_name: editFullName,
        role: editRole,
        department: editDept,
        email: editEmail,
        phone: editPhone,
        access_level: editLevel,
        is_active: editActive,
        allowed_portals: editPortals.join(","),
        permissions: JSON.stringify(editPerms),
      });
      onToast(`Updated account @${activeUser.username}`);
      await loadAdminData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Failed to update user");
    } finally {
      setSavingUser(false);
    }
  };

  const handleResetPassword = async () => {
    if (!activeUser || resetPwd.length < 4) {
      onToast("New password must be at least 4 characters");
      return;
    }
    try {
      await api.resetAdminUserPassword(activeUser.id, resetPwd);
      setResetPwd("");
      onToast(`Password reset for @${activeUser.username}`);
      await loadAdminData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Failed to reset password");
    }
  };

  const handleDeleteUser = async (u: UserProfile) => {
    try {
      await api.deleteAdminUser(u.id);
      onToast(`Deleted user @${u.username}`);
      await loadAdminData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Cannot delete user");
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await api.createAdminUser({
        ...newUser,
        allowed_portals: "databank,smts,tools,teka",
      });
      setCreateOpen(false);
      setNewUser({
        username: "",
        full_name: "",
        role: "Maintenance Engineer",
        department: "Plant Reliability",
        access_level: "engineer",
        email: "",
        phone: "",
        password: "",
      });
      setSelectedUserId(created.id);
      onToast(`Created user @${created.username}`);
      await loadAdminData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Failed to create user");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCfg(true);
    try {
      const updated = await api.updateAdminSettings(cfgDraft);
      setCfgDraft(updated);
      onConfigUpdated(updated);
      onToast("Website settings saved and applied live");
      await loadAdminData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSavingCfg(false);
    }
  };

  const handleTriggerBackup = async () => {
    try {
      const res = await api.triggerAdminBackup();
      setBackups(res.backups ?? []);
      onToast(`Backup created: ${backupName(res.backup)}`);
      await loadAdminData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Backup failed");
    }
  };

  const handleReseed = async () => {
    try {
      const res = await api.reseedDatabase();
      onToast(res.message);
      onRefreshAll();
      await loadAdminData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Reseed failed");
    }
  };

  const handlePurge = async (target: string, label: string) => {
    try {
      const res = await api.purgeModule(target);
      onToast(`Purged ${res.removed} ${label}`);
      onRefreshAll();
      await loadAdminData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Purge failed");
    }
  };

  const handleExportSnapshot = async () => {
    try {
      const token = localStorage.getItem("adb_token");
      const res = await fetch("/api/admin/export-json", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Snapshot export unavailable in static demo mode");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `asahimas_databank_snapshot_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      onToast("Full JSON database snapshot downloaded");
      await loadAdminData();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Export failed");
    }
  };

  const filteredAudit = useMemo(() => {
    if (auditFilter === "All") return auditLogs;
    return auditLogs.filter((l) => l.action === auditFilter);
  }, [auditLogs, auditFilter]);

  const auditActions = useMemo(
    () => ["All", ...Array.from(new Set(auditLogs.map((l) => l.action)))],
    [auditLogs]
  );

  return (
    <>
      {/* Admin Summary KPI Strip */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: 14,
          marginBottom: 18,
        }}
      >
        <div className="ks-card" style={{ padding: "16px 18px" }}>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Total Accounts</div>
          <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{overview?.total_users ?? users.length}</div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
            {overview?.active_users ?? 0} active · {overview?.admin_users ?? 1} admin
          </div>
        </div>
        <div className="ks-card" style={{ padding: "16px 18px" }}>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Database Engine</div>
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>
            {formatLabel(overview?.db_engine || "sqlite")}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
            {Object.values(overview?.counts || {}).reduce((a, b) => a + b, 0)} total records
          </div>
        </div>
        <div className="ks-card" style={{ padding: "16px 18px" }}>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>System Mode</div>
          <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4, color: cfgDraft.maintenance_mode ? "var(--pill-err-fg)" : "var(--text-primary)" }}>
            {cfgDraft.maintenance_mode ? "Maintenance Lock" : "Live Operations"}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
            SMTS {cfgDraft.enable_smts_portal ? "On" : "Off"} · Tools {cfgDraft.enable_tools_portal ? "On" : "Off"} · TEKA {cfgDraft.enable_teka_portal ? "On" : "Off"}
          </div>
        </div>
        <div className="ks-card" style={{ padding: "16px 18px" }}>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Backup Archives</div>
          <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{overview?.backup_count ?? backups.length}</div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
            {overview?.latest_backup ? backupName(overview.latest_backup).slice(0, 24) : "No backups yet"}
          </div>
        </div>
      </div>

      {/* Section Navigation Toolbar */}
      <div className="gm-toolbar" style={{ marginBottom: 16 }}>
        <div className="gm-chips">
          {(
            [
              { id: "users", label: "Users & Roles", icon: Users },
              { id: "site", label: "Site & Portals", icon: Globe },
              { id: "data", label: "Data & Modules", icon: Database },
              { id: "audit", label: "Audit Trail", icon: History },
              { id: "backups", label: "Backups & System", icon: Archive },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`gm-chip ${section === id ? "active" : ""}`}
              onClick={() => setSection(id)}
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {section === "users" && (
            <button type="button" className="gm-btn gm-btn-aurora gm-btn-sm" onClick={() => setCreateOpen(true)}>
              <UserPlus size={14} /> Add User
            </button>
          )}
          <button type="button" className="gm-btn gm-btn-tonal gm-btn-sm" onClick={loadAdminData} disabled={loading}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* TAB 1: USERS & ROLES */}
      {section === "users" && (
        <>
          <div className="gm-toolbar" style={{ marginBottom: 14 }}>
            <div className="gm-chips">
              {["All", ...ACCESS_LEVELS, "inactive"].map((lv) => (
                <button
                  key={lv}
                  type="button"
                  className={`gm-chip ${levelFilter === lv ? "active" : ""}`}
                  onClick={() => setLevelFilter(lv)}
                >
                  {lv === "All" ? `All Users (${users.length})` : formatLabel(lv)}
                </button>
              ))}
            </div>
            <input
              className="gm-input"
              placeholder="Search username, name, email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              style={{ width: 240, height: 34 }}
            />
          </div>

          <div className="ag-split-view">
            <div className="ks-cards-2col">
              {filteredUsers.length === 0 && (
                <div className="ks-item-card" style={{ gridColumn: "1 / -1", alignItems: "center", padding: "36px 20px", color: "var(--text-muted)" }}>
                  No user accounts match this filter.
                </div>
              )}
              {filteredUsers.map((u) => {
                const portals = parsePortals(u.allowed_portals);
                return (
                  <div
                    key={u.id}
                    className={`ks-item-card clickable ${activeUser?.id === u.id ? "selected" : ""}`}
                    onClick={() => setSelectedUserId(u.id)}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div
                          className="ks-avatar-circle"
                          style={{
                            background: u.access_level === "admin" ? "var(--accent-coral-soft)" : "var(--bg-tonal)",
                            color: u.access_level === "admin" ? "#E84D28" : "var(--text-primary)",
                          }}
                        >
                          {initials(u.full_name)}
                        </div>
                        <span className="gm-tag">@{u.username}</span>
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <span className={chipClass(u.access_level === "admin" ? "critical" : u.access_level === "manager" ? "high" : "info")}>
                          {formatLabel(u.access_level || "operator")}
                        </span>
                        {u.is_active === false && <span className="status-chip chip-err">Suspended</span>}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontWeight: 600, fontSize: 15 }}>{u.full_name}</div>
                      <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 2 }}>
                        {u.role} · {u.department}
                      </div>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: 6, fontSize: 11.5, color: "var(--text-muted)" }}>
                      <span>{portals.length} / 3 portals</span>
                      <span className="mono-nowrap">
                        {u.last_login_at ? `Last login ${new Date(u.last_login_at).toLocaleDateString()}` : "Never signed in"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              {activeUser && (
                <motion.aside
                  key={activeUser.id}
                  className="ag-inspector"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="gm-tag">@{activeUser.username}</span>
                    <span className={activeUser.is_active === false ? "status-chip chip-err" : "status-chip chip-ok"}>
                      {activeUser.is_active === false ? "Suspended" : "Active"}
                    </span>
                  </div>

                  <div>
                    <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{activeUser.full_name}</h3>
                    <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 2 }}>
                      {activeUser.id === currentUser.id ? "Current signed-in administrator" : `Account ID #${activeUser.id}`}
                    </div>
                  </div>

                  <div className="ag-inspector-section" style={{ gap: 10 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>Account Profile</div>
                    <div className="field">
                      <label>Full Name</label>
                      <input className="gm-input" value={editFullName} onChange={(e) => setEditFullName(e.target.value)} />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      <div className="field">
                        <label>Job Role</label>
                        <input className="gm-input" value={editRole} onChange={(e) => setEditRole(e.target.value)} />
                      </div>
                      <div className="field">
                        <label>Department</label>
                        <input className="gm-input" value={editDept} onChange={(e) => setEditDept(e.target.value)} />
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      <div className="field">
                        <label>Email</label>
                        <input className="gm-input" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} placeholder="name@asahimas.co.id" />
                      </div>
                      <div className="field">
                        <label>Phone</label>
                        <input className="gm-input" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} placeholder="+62-..." />
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      <div className="field">
                        <label>Access Level</label>
                        <select className="gm-select" value={editLevel} onChange={(e) => setEditLevel(e.target.value)}>
                          {ACCESS_LEVELS.map((lv) => (
                            <option key={lv} value={lv}>
                              {formatLabel(lv)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="field">
                        <label>Account Status</label>
                        <button
                          type="button"
                          className={`gm-btn gm-btn-sm ${editActive ? "gm-btn-tonal" : "gm-btn-err"}`}
                          style={{ height: 36, justifyContent: "center" }}
                          onClick={() => setEditActive(!editActive)}
                        >
                          {editActive ? <><UserCheck size={14} /> Active</> : <><UserX size={14} /> Suspended</>}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="ag-inspector-section" style={{ gap: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>Allowed Portals</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {PORTAL_OPTIONS.map((p) => {
                        const on = editPortals.includes(p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            className={`gm-chip ${on ? "active" : ""}`}
                            onClick={() => setEditPortals(toggleItem(editPortals, p.id))}
                            style={{ fontSize: 11.5 }}
                          >
                            {on && <Check size={11} style={{ marginRight: 4 }} />}
                            {p.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="ag-inspector-section" style={{ gap: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>Granular Permissions</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {PERMISSION_OPTIONS.map((perm) => {
                        const on = editPerms.includes(perm.id);
                        return (
                          <button
                            key={perm.id}
                            type="button"
                            className={`gm-chip ${on ? "active" : ""}`}
                            onClick={() => setEditPerms(toggleItem(editPerms, perm.id))}
                            style={{ fontSize: 11 }}
                          >
                            {perm.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="gm-btn gm-btn-aurora"
                    style={{ width: "100%", justifyContent: "center" }}
                    onClick={handleSaveUser}
                    disabled={savingUser}
                  >
                    <Save size={14} /> {savingUser ? "Saving..." : "Save User Changes"}
                  </button>

                  <div className="ag-inspector-section" style={{ gap: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>Admin Password Reset</div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <input
                        type="password"
                        className="gm-input"
                        placeholder="New password (min 4 chars)"
                        value={resetPwd}
                        onChange={(e) => setResetPwd(e.target.value)}
                      />
                      <button type="button" className="gm-btn gm-btn-tonal gm-btn-sm" onClick={handleResetPassword}>
                        <KeyRound size={13} /> Reset
                      </button>
                    </div>
                  </div>

                  {activeUser.id !== currentUser.id && (
                    <button
                      type="button"
                      className="gm-btn gm-btn-err gm-btn-sm"
                      style={{ justifyContent: "center" }}
                      onClick={() => handleDeleteUser(activeUser)}
                    >
                      <Trash2 size={13} /> Delete User Account
                    </button>
                  )}
                </motion.aside>
              )}
            </AnimatePresence>
          </div>
        </>
      )}

      {/* TAB 2: SITE & PORTALS */}
      {section === "site" && (
        <form onSubmit={handleSaveSettings} className="ks-cards-2col">
          <div className="ks-item-card" style={{ gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Globe size={18} color="#E84D28" />
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Identity &amp; Global Banner</h3>
            </div>
            <div className="field">
              <label>Website Brand Name</label>
              <input
                className="gm-input"
                value={cfgDraft.site_name}
                onChange={(e) => setCfgDraft({ ...cfgDraft, site_name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Plant / Facility Title</label>
              <input
                className="gm-input"
                value={cfgDraft.plant_name}
                onChange={(e) => setCfgDraft({ ...cfgDraft, plant_name: e.target.value })}
              />
            </div>
            <div className="field">
              <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Megaphone size={13} /> Global Announcement Banner (blank = hidden)
              </label>
              <textarea
                className="gm-textarea"
                rows={3}
                placeholder="e.g. Scheduled Furnace #1 turnaround begins Friday 22:00 WIB..."
                value={cfgDraft.announcement_banner}
                onChange={(e) => setCfgDraft({ ...cfgDraft, announcement_banner: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Banner Severity Level</label>
              <select
                className="gm-select"
                value={cfgDraft.announcement_level}
                onChange={(e) => setCfgDraft({ ...cfgDraft, announcement_level: e.target.value })}
              >
                <option value="info">Info (Neutral Blue)</option>
                <option value="warning">Warning (Amber)</option>
                <option value="critical">Critical Alert (Red)</option>
              </select>
            </div>
          </div>

          <div className="ks-item-card" style={{ gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Shield size={18} color="#E84D28" />
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Portal Modules &amp; Access Lock</h3>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 12, borderBottom: "1px solid var(--border-subtle)" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Asahi SMTS Portal</div>
                <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>Enable 3D &amp; Physics Simulators on the unified portal</div>
              </div>
              <button
                type="button"
                className={`gm-chip ${cfgDraft.enable_smts_portal ? "active" : ""}`}
                onClick={() => setCfgDraft({ ...cfgDraft, enable_smts_portal: !cfgDraft.enable_smts_portal })}
              >
                {cfgDraft.enable_smts_portal ? "Enabled" : "Disabled"}
              </button>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 12, borderBottom: "1px solid var(--border-subtle)" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Asahi All-in-One Tools Portal</div>
                <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>Enable PDF &amp; Office Document Tools on the unified portal</div>
              </div>
              <button
                type="button"
                className={`gm-chip ${cfgDraft.enable_tools_portal ? "active" : ""}`}
                onClick={() => setCfgDraft({ ...cfgDraft, enable_tools_portal: !cfgDraft.enable_tools_portal })}
              >
                {cfgDraft.enable_tools_portal ? "Enabled" : "Disabled"}
              </button>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 12, borderBottom: "1px solid var(--border-subtle)" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Asahi 3D Machine World Portal</div>
                <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>Enable interactive 3D Machine World (TEKA THZ 4500 A, Rotex Gearbox, Shuttle Conveyor) on the unified portal</div>
              </div>
              <button
                type="button"
                className={`gm-chip ${cfgDraft.enable_teka_portal ? "active" : ""}`}
                onClick={() => setCfgDraft({ ...cfgDraft, enable_teka_portal: !cfgDraft.enable_teka_portal })}
              >
                {cfgDraft.enable_teka_portal ? "Enabled" : "Disabled"}
              </button>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 12, borderBottom: "1px solid var(--border-subtle)" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, color: cfgDraft.maintenance_mode ? "var(--pill-err-fg)" : "var(--text-primary)" }}>
                  Maintenance Mode Lockout
                </div>
                <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>Block non-admin logins during database maintenance</div>
              </div>
              <button
                type="button"
                className={`gm-btn gm-btn-sm ${cfgDraft.maintenance_mode ? "gm-btn-err" : "gm-btn-tonal"}`}
                onClick={() => setCfgDraft({ ...cfgDraft, maintenance_mode: !cfgDraft.maintenance_mode })}
              >
                {cfgDraft.maintenance_mode ? "Locked (Admin Only)" : "Off (Open)"}
              </button>
            </div>

            <button
              type="submit"
              className="gm-btn gm-btn-aurora"
              style={{ marginTop: "auto", justifyContent: "center" }}
              disabled={savingCfg}
            >
              <Save size={14} /> {savingCfg ? "Applying..." : "Save Website Configuration"}
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: DATA & MODULES */}
      {section === "data" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="ks-cards-3col">
            {MODULE_LINKS.map((mod) => (
              <div key={mod.key} className="ks-item-card" style={{ gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontWeight: 600, fontSize: 14.5 }}>{mod.label}</span>
                  <span className="gm-tag">{overview?.counts?.[mod.key] ?? 0}</span>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                  Full read, edit, and delete access enabled for Administrators.
                </div>
                <button
                  type="button"
                  className="gm-btn gm-btn-tonal gm-btn-sm"
                  style={{ marginTop: "auto", alignSelf: "flex-start" }}
                  onClick={() => onNavigateTab(mod.tab)}
                >
                  Open Module
                </button>
              </div>
            ))}
          </div>

          <div className="ks-cards-2col">
            <div className="ks-item-card" style={{ gap: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Database Snapshot &amp; Seeding</h3>
              <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                Export every table (excluding password hashes) to JSON, or idempotently restore any missing baseline Asahimas plant records.
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: "auto" }}>
                <button type="button" className="gm-btn gm-btn-aurora gm-btn-sm" onClick={handleExportSnapshot}>
                  <Download size={14} /> Export Full JSON Snapshot
                </button>
                <button type="button" className="gm-btn gm-btn-tonal gm-btn-sm" onClick={handleReseed}>
                  <RefreshCw size={14} /> Restore Baseline Sample Data
                </button>
              </div>
            </div>

            <div className="ks-item-card" style={{ gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <ShieldAlert size={17} color="#E84D28" />
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Bulk Archive Cleanup</h3>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                Permanently remove closed historical records from specific modules. Every purge is logged in the Audit Trail.
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: "auto" }}>
                <button type="button" className="gm-btn gm-btn-err gm-btn-sm" onClick={() => handlePurge("completed_work_orders", "completed work orders")}>
                  Purge Completed WOs
                </button>
                <button type="button" className="gm-btn gm-btn-err gm-btn-sm" onClick={() => handlePurge("resolved_breakdowns", "resolved breakdowns")}>
                  Purge Resolved RCAs
                </button>
                <button type="button" className="gm-btn gm-btn-err gm-btn-sm" onClick={() => handlePurge("cleared_permits", "cleared permits")}>
                  Purge Cleared Permits
                </button>
                <button type="button" className="gm-btn gm-btn-err gm-btn-sm" onClick={() => handlePurge("acknowledged_handovers", "acknowledged handovers")}>
                  Purge Ack'd Shift Logs
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: AUDIT TRAIL */}
      {section === "audit" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="gm-toolbar">
            <div className="gm-chips">
              {auditActions.map((act) => (
                <button
                  key={act}
                  type="button"
                  className={`gm-chip ${auditFilter === act ? "active" : ""}`}
                  onClick={() => setAuditFilter(act)}
                >
                  {act === "All" ? `All Events (${auditLogs.length})` : formatLabel(act.toLowerCase())}
                </button>
              ))}
            </div>
          </div>

          <div className="ks-card" style={{ padding: 0, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-subtle)", textAlign: "left", color: "var(--text-muted)", fontSize: 12 }}>
                  <th style={{ padding: "12px 16px" }}>Timestamp</th>
                  <th style={{ padding: "12px 16px" }}>Actor</th>
                  <th style={{ padding: "12px 16px" }}>Action</th>
                  <th style={{ padding: "12px 16px" }}>Target</th>
                  <th style={{ padding: "12px 16px" }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredAudit.map((log) => (
                  <tr key={log.id} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                    <td className="mono-nowrap" style={{ padding: "11px 16px", fontSize: 11.5, color: "var(--text-muted)" }}>
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td style={{ padding: "11px 16px", fontWeight: 500 }}>
                      {log.actor_name} <span style={{ color: "var(--text-muted)", fontSize: 11.5 }}>@{log.actor_username}</span>
                    </td>
                    <td style={{ padding: "11px 16px" }}>
                      <span className="gm-tag">{formatLabel(log.action.toLowerCase())}</span>
                    </td>
                    <td className="mono-nowrap" style={{ padding: "11px 16px", fontSize: 12 }}>{log.target}</td>
                    <td style={{ padding: "11px 16px", color: "var(--text-secondary)" }}>{log.details}</td>
                  </tr>
                ))}
                {filteredAudit.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ padding: 28, textAlign: "center", color: "var(--text-muted)" }}>
                      No audit events recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: BACKUPS & SYSTEM */}
      {section === "backups" && (
        <div className="ks-cards-2col">
          <div className="ks-item-card" style={{ gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>On-Premise Backup Archives</h3>
              <button type="button" className="gm-btn gm-btn-aurora gm-btn-sm" onClick={handleTriggerBackup}>
                <Plus size={14} /> Create Backup Now
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {backups.length === 0 && (
                <div style={{ fontSize: 13, color: "var(--text-muted)" }}>No backup archives found yet.</div>
              )}
              {backups.map((b, idx) => (
                <div
                  key={`${backupName(b)}-${idx}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <div>
                    <div className="mono-nowrap" style={{ fontSize: 12.5, fontWeight: 600 }}>{backupName(b)}</div>
                    <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                      {b.created_at ? new Date(b.created_at).toLocaleString() : "—"}
                    </div>
                  </div>
                  <span className="gm-tag">{Math.max(1, Math.round((b.size_bytes || 0) / 1024))} KB</span>
                </div>
              ))}
            </div>
          </div>

          <div className="ks-item-card" style={{ gap: 12 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Role-Based Access Tiers</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
              <div style={{ paddingBottom: 8, borderBottom: "1px solid var(--border-subtle)" }}>
                <strong>Admin</strong> — Full control over users, roles, site settings, portal toggles, database purges, backups, and all CMMS modules.
              </div>
              <div style={{ paddingBottom: 8, borderBottom: "1px solid var(--border-subtle)" }}>
                <strong>Manager</strong> — Approve LOTO permits &amp; purchase orders, manage assets, export data, and oversee reliability KPIs.
              </div>
              <div style={{ paddingBottom: 8, borderBottom: "1px solid var(--border-subtle)" }}>
                <strong>Engineer</strong> — Edit assets, log RCA breakdowns, manage PM schedules, and execute work orders.
              </div>
              <div style={{ paddingBottom: 8, borderBottom: "1px solid var(--border-subtle)" }}>
                <strong>Operator</strong> — Create work orders, submit shift handover logs, and access assigned training portals.
              </div>
              <div>
                <strong>Viewer</strong> — Read-only access to dashboards, asset registry, and approved documentation.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create New User Modal */}
      <AnimatePresence>
        {createOpen && (
          <motion.div
            className="gm-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCreateOpen(false)}
          >
            <motion.div
              className="gm-dialog"
              style={{ maxWidth: 520 }}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>Create New User Account</h3>
                <button type="button" className="gm-icon-btn" onClick={() => setCreateOpen(false)}>
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleCreateUser} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div className="field">
                    <label>Username *</label>
                    <input
                      className="gm-input"
                      required
                      value={newUser.username}
                      onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                      placeholder="e.g. ahmad.r"
                    />
                  </div>
                  <div className="field">
                    <label>Initial Password *</label>
                    <input
                      type="password"
                      className="gm-input"
                      required
                      minLength={4}
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      placeholder="Min 4 characters"
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Full Name *</label>
                  <input
                    className="gm-input"
                    required
                    value={newUser.full_name}
                    onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                    placeholder="e.g. Ahmad Rizky"
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div className="field">
                    <label>Job Role</label>
                    <input
                      className="gm-input"
                      value={newUser.role}
                      onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Department</label>
                    <input
                      className="gm-input"
                      value={newUser.department}
                      onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                    />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div className="field">
                    <label>Email</label>
                    <input
                      className="gm-input"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      placeholder="name@asahimas.co.id"
                    />
                  </div>
                  <div className="field">
                    <label>Access Level</label>
                    <select
                      className="gm-select"
                      value={newUser.access_level}
                      onChange={(e) => setNewUser({ ...newUser, access_level: e.target.value })}
                    >
                      {ACCESS_LEVELS.map((lv) => (
                        <option key={lv} value={lv}>
                          {formatLabel(lv)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
                  <button type="button" className="gm-btn gm-btn-tonal" onClick={() => setCreateOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="gm-btn gm-btn-aurora">
                    <UserPlus size={14} /> Create Account
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
