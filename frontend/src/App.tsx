import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Bell,
  Building2,
  CalendarClock,
  ClipboardList,
  Cpu,
  FileText,
  KeyRound,
  LayoutGrid,
  LogOut,
  Megaphone,
  Moon,
  Package,
  Plus,
  Repeat,
  Search,
  Shield,
  ShieldAlert,
  ShoppingCart,
  Sun,
  X,
} from "lucide-react";
import { api } from "./api";
import { AdminControlView } from "./components/AdminControlView";
import { AssetsView } from "./components/AssetsView";
import { CommandCenter } from "./components/CommandCenter";
import { CreateModal } from "./components/CreateModal";
import { GeminiCommandBar } from "./components/GeminiCommandBar";
import { HandoversView } from "./components/HandoversView";
import { LoginPage } from "./components/LoginPage";
import { NotificationPanel } from "./components/NotificationPanel";
import { PortalSelector } from "./components/PortalSelector";
import { PartsView } from "./components/PartsView";
import { PermitsView } from "./components/PermitsView";
import { PurchaseOrdersView } from "./components/PurchaseOrdersView";
import {
  BreakdownsView,
  DocumentsView,
  SchedulesView,
} from "./components/VaultScheduleRcaViews";
import { VendorsView } from "./components/VendorsView";
import { WorkOrdersView } from "./components/WorkOrdersView";
import type {
  ActivityItem,
  Asset,
  BreakdownLog,
  DashboardSummary,
  DocumentItem,
  MaintenanceSchedule,
  PurchaseOrder,
  ReliabilityAnalytics,
  SafetyPermit,
  ShiftHandover,
  SparePart,
  SystemConfig,
  UserProfile,
  Vendor,
  WorkOrder,
} from "./types";
import type { Tab } from "./utils";

const NAV_ITEMS: { id: Tab; label: string; icon: typeof Activity }[] = [
  { id: "dashboard", label: "Command Center", icon: Activity },
  { id: "work_orders", label: "Work Orders", icon: ClipboardList },
  { id: "assets", label: "Asset Registry", icon: Cpu },
  { id: "parts", label: "MRO Inventory", icon: Package },
  { id: "purchase_orders", label: "Purchase Orders", icon: ShoppingCart },
  { id: "vendors", label: "Vendors CRM", icon: Building2 },
  { id: "permits", label: "Safety & LOTO", icon: ShieldAlert },
  { id: "handovers", label: "Shift Log", icon: Repeat },
  { id: "schedules", label: "PM Schedule", icon: CalendarClock },
  { id: "breakdowns", label: "RCA Logs", icon: AlertTriangle },
  { id: "documents", label: "Document Vault", icon: FileText },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [dark, setDark] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const token = localStorage.getItem("adb_token");
      const raw = localStorage.getItem("adb_user");
      return token && raw ? (JSON.parse(raw) as UserProfile) : null;
    } catch {
      return null;
    }
  });
  const [platform, setPlatform] = useState<"portal" | "databank" | "smts" | "tools" | "teka">("portal");
  const [profileOpen, setProfileOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [acctName, setAcctName] = useState("");
  const [acctEmail, setAcctEmail] = useState("");
  const [acctPhone, setAcctPhone] = useState("");
  const [curPwd, setCurPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [systemConfig, setSystemConfig] = useState<SystemConfig>({
    site_name: "Asahimas Data Bank",
    plant_name: "Asahimas Flat Glass — Cikampek Plant",
    announcement_banner: "",
    announcement_level: "info",
    maintenance_mode: false,
    enable_smts_portal: true,
    enable_tools_portal: true,
    enable_teka_portal: true,
    allow_self_registration: false,
  });
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [parts, setParts] = useState<SparePart[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [schedules, setSchedules] = useState<MaintenanceSchedule[]>([]);
  const [breakdowns, setBreakdowns] = useState<BreakdownLog[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [permits, setPermits] = useState<SafetyPermit[]>([]);
  const [handovers, setHandovers] = useState<ShiftHandover[]>([]);
  const [analytics, setAnalytics] = useState<ReliabilityAnalytics | null>(null);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    api.getSystemConfig().then(setSystemConfig).catch(() => {});
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [tab]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setNotifOpen(false);
        setModalOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const loadAll = async (query = "") => {
    try {
      const [sum, a, wo, p, po, v, d, s, b, act, perm, ho, rel] = await Promise.all([
        api.getSummary(),
        api.getAssets(query),
        api.getWorkOrders(query),
        api.getParts(query),
        api.getPurchaseOrders(query),
        api.getVendors(query),
        api.getDocuments(query),
        api.getSchedules(),
        api.getBreakdowns(query),
        api.getActivity(20),
        api.getPermits(query),
        api.getHandovers(),
        api.getReliabilityAnalytics(),
      ]);
      setSummary(sum);
      setAssets(a);
      setWorkOrders(wo);
      setParts(p);
      setPurchaseOrders(po);
      setVendors(v);
      setDocuments(d);
      setSchedules(s);
      setBreakdowns(b);
      setActivity(act);
      setPermits(perm);
      setHandovers(ho);
      setAnalytics(rel);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to sync data");
    }
  };

  useEffect(() => {
    if (user) {
      loadAll();
    }
  }, [user]);

  const handleSignOut = () => {
    localStorage.removeItem("adb_token");
    localStorage.removeItem("adb_user");
    setProfileOpen(false);
    setUser(null);
  };

  const userInitials = user
    ? user.full_name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "AE";

  const fabLabel =
    tab === "work_orders"
      ? "New Work Order"
      : tab === "assets"
        ? "New Asset"
        : tab === "parts"
          ? "Add Spare Part"
          : tab === "purchase_orders"
            ? "New PO"
            : tab === "vendors"
              ? "Add Vendor"
              : tab === "permits"
                ? "Issue Permit"
                : tab === "handovers"
                  ? "New Handover"
                  : tab === "documents"
                  ? "Upload File"
                  : tab === "schedules"
                    ? "Add Schedule"
                    : tab === "breakdowns"
                      ? "Log Incident"
                      : null;

  const todayStr = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const isAdmin =
    (user?.access_level || (user?.username === "admin" ? "admin" : "operator")) === "admin";
  const visibleNavItems = isAdmin
    ? [...NAV_ITEMS, { id: "admin" as Tab, label: "Admin Control", icon: Shield }]
    : NAV_ITEMS;
  const activeNavLabel = visibleNavItems.find((n) => n.id === tab)?.label ?? "Command Center";

  return (
    <AnimatePresence mode="wait">
      {!user ? (
        <LoginPage
          key="login"
          dark={dark}
          onToggleDark={() => setDark(!dark)}
          onSuccess={(res) => {
            localStorage.setItem("adb_token", res.access_token);
            localStorage.setItem("adb_user", JSON.stringify(res.user));
            setUser(res.user);
            setPlatform("portal");
          }}
        />
      ) : platform === "portal" ? (
        <PortalSelector
          key="portal"
          user={user}
          summary={summary}
          systemConfig={systemConfig}
          dark={dark}
          onToggleDark={() => setDark(!dark)}
          onSelect={(next) => {
            if (next === "tools" && window.location.pathname.startsWith("/asahidatabank")) {
              window.location.assign("/asahidatabank/tools/");
              return;
            }
            setPlatform(next);
          }}
          onLogout={() => {
            localStorage.removeItem("adb_token");
            localStorage.removeItem("adb_user");
            setUser(null);
            setPlatform("portal");
          }}
        />
      ) : platform === "smts" ? (
        <motion.div
          key="smts"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          style={{ width: "100vw", height: "100vh", position: "relative", overflow: "hidden", background: "var(--bg-canvas)" }}
        >
          <div
            style={{
              position: "fixed",
              bottom: 18,
              right: 20,
              zIndex: 90,
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 10px",
              borderRadius: 999,
              background: "var(--bg-surface)",
              boxShadow: "var(--shadow-float)",
              border: "1px solid var(--border-card)",
            }}
          >
            <button type="button" className="gm-btn gm-btn-tonal gm-btn-sm" onClick={() => setPlatform("portal")}>
              <LayoutGrid size={14} /> Portal
            </button>
            <button type="button" className="gm-btn gm-btn-aurora gm-btn-sm" onClick={() => setPlatform("databank")}>
              Switch to Data Bank
            </button>
          </div>
          <iframe src={window.location.pathname.startsWith("/asahidatabank") ? "/asahidatabank/smts/" : "/smts/"} title="Asahi SMTS" style={{ width: "100%", height: "100%", border: "none", display: "block" }} />
        </motion.div>
      ) : platform === "tools" ? (
        <motion.div
          key="tools"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          style={{ width: "100vw", height: "100vh", position: "relative", overflow: "hidden", background: "var(--bg-canvas)" }}
        >
          <div
            style={{
              position: "fixed",
              bottom: 18,
              right: 20,
              zIndex: 90,
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 10px",
              borderRadius: 999,
              background: "var(--bg-surface)",
              boxShadow: "var(--shadow-float)",
              border: "1px solid var(--border-card)",
            }}
          >
            <button type="button" className="gm-btn gm-btn-tonal gm-btn-sm" onClick={() => setPlatform("portal")}>
              <LayoutGrid size={14} /> Portal
            </button>
            <button type="button" className="gm-btn gm-btn-aurora gm-btn-sm" onClick={() => setPlatform("databank")}>
              Switch to Data Bank
            </button>
          </div>
          <iframe src={window.location.pathname.startsWith("/asahidatabank") ? "/asahidatabank/tools/" : window.location.port === "5180" ? `${window.location.protocol}//${window.location.hostname}:5191/` : "/tools/"} title="Asahi All-in-One Tools" style={{ width: "100%", height: "100%", border: "none", display: "block" }} />
        </motion.div>
      ) : platform === "teka" ? (
        <motion.div
          key="teka"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          style={{ width: "100vw", height: "100vh", position: "relative", overflow: "hidden", background: "#14171c" }}
        >
          <div
            style={{
              position: "fixed",
              top: 56,
              left: 16,
              zIndex: 90,
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 6px",
              borderRadius: 6,
              background: "#181c22",
              border: "1px solid #2a303a",
              boxShadow: "0 6px 20px rgba(0, 0, 0, 0.45)",
            }}
          >
            <button
              type="button"
              onClick={() => setPlatform("portal")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                height: 24,
                padding: "0 9px",
                borderRadius: 4,
                border: "1px solid #3a4250",
                background: "#222730",
                color: "#f1f5f9",
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <LayoutGrid size={12} /> Portal
            </button>
            <button
              type="button"
              onClick={() => setPlatform("databank")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                height: 24,
                padding: "0 9px",
                borderRadius: 4,
                border: "none",
                background: "#e05e12",
                color: "#ffffff",
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Data Bank
            </button>
          </div>
          <iframe
            src={
              window.location.pathname.startsWith("/asahidatabank")
                ? "/asahidatabank/teka/"
                : window.location.port === "5180"
                  ? `${window.location.protocol}//${window.location.hostname}:5175/`
                  : "/teka/"
            }
            title="TEKA THZ 4500 A 3D Trainer"
            style={{ width: "100%", height: "100%", border: "none", display: "block" }}
          />
        </motion.div>
      ) : (
        <motion.div
          key="workspace"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <div className="th-shell">
        {/* Restored Floating Left Icon Rail */}
        <aside className="th-rail" aria-label="Primary Navigation">
          <div className="th-rail-top">
            <div className="th-brand-mark" onClick={() => setTab("dashboard")} title="Asahimas Data Bank">
              ADB
            </div>

            <div className="th-rail-pill">
              {visibleNavItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  className={`th-rail-btn ${tab === id ? "active" : ""}`}
                  onClick={() => setTab(id)}
                  aria-label={label}
                >
                  <Icon size={17} />
                  <span className="th-rail-tooltip">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="th-rail-pill">
            <button
              className="th-rail-btn"
              onClick={() => setNotifOpen(true)}
              aria-label="Notifications"
            >
              <Bell size={17} />
              {activity.length > 0 && <span className="th-unread-dot" />}
              <span className="th-rail-tooltip">Notifications</span>
            </button>
            <button
              className="th-rail-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="AI Search (Ctrl+K)"
            >
              <Search size={17} />
              <span className="th-rail-tooltip">AI Search (Ctrl+K)</span>
            </button>
            <button
              className="th-rail-btn"
              onClick={() => setDark(!dark)}
              aria-label="Toggle Theme"
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
              <span className="th-rail-tooltip">{dark ? "Light Mode" : "Dark Mode"}</span>
            </button>
            <div style={{ position: "relative" }}>
              <button
                className="th-avatar-btn"
                onClick={() => setProfileOpen(!profileOpen)}
                title={user.full_name}
              >
                {userInitials}
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 6 }}
                    transition={{ duration: 0.16 }}
                    style={{
                      position: "fixed",
                      left: 96,
                      bottom: 20,
                      width: 240,
                      padding: 16,
                      borderRadius: 16,
                      background: "var(--bg-surface)",
                      boxShadow: "var(--shadow-float)",
                      border: "1px solid var(--border-card)",
                      zIndex: 85,
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{user.full_name}</div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>{user.role}</div>
                      <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>{user.department}</div>
                    </div>
                    {isAdmin && (
                      <button
                        className="gm-btn gm-btn-aurora gm-btn-sm"
                        style={{ width: "100%" }}
                        onClick={() => {
                          setTab("admin");
                          setProfileOpen(false);
                        }}
                      >
                        <Shield size={13} /> Admin Control
                      </button>
                    )}
                    <button
                      className="gm-btn gm-btn-tonal gm-btn-sm"
                      style={{ width: "100%" }}
                      onClick={() => {
                        setAcctName(user.full_name);
                        setAcctEmail(user.email || "");
                        setAcctPhone(user.phone || "");
                        setCurPwd("");
                        setNewPwd("");
                        setProfileOpen(false);
                        setAccountModalOpen(true);
                      }}
                    >
                      <KeyRound size={13} /> Account &amp; Password
                    </button>
                    <button
                      className="gm-btn gm-btn-err gm-btn-sm"
                      style={{ width: "100%" }}
                      onClick={handleSignOut}
                    >
                      <LogOut size={13} /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="th-main">
          {systemConfig.announcement_banner.trim() && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 16px",
                borderRadius: 14,
                marginBottom: 16,
                fontSize: 13,
                fontWeight: 500,
                background:
                  systemConfig.announcement_level === "critical"
                    ? "rgba(239, 68, 68, 0.12)"
                    : systemConfig.announcement_level === "warning"
                      ? "rgba(245, 158, 11, 0.14)"
                      : "rgba(37, 99, 235, 0.10)",
                color:
                  systemConfig.announcement_level === "critical"
                    ? "var(--pill-err-fg)"
                    : "var(--text-primary)",
                border: "1px solid var(--border-card)",
              }}
            >
              <Megaphone size={15} style={{ flexShrink: 0 }} />
              <span>{systemConfig.announcement_banner}</span>
            </div>
          )}
          <header className="th-header">
            <div>
              <div className="th-date">{todayStr} · Shift A</div>
              <h1 className="th-greeting">
                {tab === "dashboard" ? `Good morning, ${user.full_name}` : activeNavLabel}
              </h1>
            </div>

            <div className="th-header-right">
              <div className="th-plant-pill">
                <span className="th-plant-circle">AS</span>
                <div style={{ lineHeight: 1.2 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Asahimas Plant</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Line 1 &amp; Utilities</div>
                </div>
              </div>

              <button
                className="gm-btn gm-btn-tonal gm-btn-sm"
                onClick={() => setPlatform("portal")}
                title="Switch between Data Bank & Asahi SMTS"
              >
                <LayoutGrid size={14} />
                <span>Switch App</span>
              </button>

              <button
                className="gm-btn gm-btn-tonal gm-btn-sm"
                onClick={() => setNotifOpen(true)}
                aria-label="Open Notifications"
              >
                <Bell size={15} />
                <span>Alerts</span>
              </button>

              {fabLabel && (
                <button className="gm-btn gm-btn-aurora gm-btn-sm" onClick={() => setModalOpen(true)}>
                  <Plus size={14} />
                  <span>{fabLabel}</span>
                </button>
              )}
            </div>
          </header>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              style={{ display: "flex", flexDirection: "column", gap: 18 }}
            >
              {tab === "dashboard" && summary && (
                <CommandCenter
                  summary={summary}
                  assets={assets}
                  schedules={schedules}
                  breakdowns={breakdowns}
                  workOrders={workOrders}
                  parts={parts}
                  purchaseOrders={purchaseOrders}
                  permits={permits}
                  activity={activity}
                  analytics={analytics}
                  onNavigate={setTab}
                  onRefresh={() => loadAll(search)}
                  onToast={showToast}
                />
              )}

              {tab === "work_orders" && (
                <WorkOrdersView
                  workOrders={workOrders}
                  assets={assets}
                  vendors={vendors}
                  onRefresh={() => loadAll(search)}
                  onToast={showToast}
                />
              )}

              {tab === "assets" && (
                <AssetsView
                  assets={assets}
                  documents={documents}
                  schedules={schedules}
                  breakdowns={breakdowns}
                  workOrders={workOrders}
                  onRefresh={() => loadAll(search)}
                  onToast={showToast}
                />
              )}

              {tab === "parts" && (
                <PartsView
                  parts={parts}
                  assets={assets}
                  vendors={vendors}
                  onRefresh={() => loadAll(search)}
                  onToast={showToast}
                />
              )}

              {tab === "purchase_orders" && (
                <PurchaseOrdersView
                  purchaseOrders={purchaseOrders}
                  vendors={vendors}
                  parts={parts}
                  onRefresh={() => loadAll(search)}
                  onToast={showToast}
                />
              )}

              {tab === "vendors" && (
                <VendorsView
                  vendors={vendors}
                  onRefresh={() => loadAll(search)}
                  onToast={showToast}
                />
              )}

              {tab === "permits" && (
                <PermitsView
                  permits={permits}
                  assets={assets}
                  workOrders={workOrders}
                  onRefresh={() => loadAll(search)}
                  onToast={showToast}
                />
              )}

              {tab === "handovers" && (
                <HandoversView
                  handovers={handovers}
                  user={user}
                  onRefresh={() => loadAll(search)}
                  onToast={showToast}
                />
              )}

              {tab === "documents" && (
                <DocumentsView
                  documents={documents}
                  assets={assets}
                  onRefresh={() => loadAll(search)}
                  onToast={showToast}
                />
              )}

              {tab === "schedules" && (
                <SchedulesView
                  schedules={schedules}
                  assets={assets}
                  onRefresh={() => loadAll(search)}
                  onToast={showToast}
                />
              )}

              {tab === "breakdowns" && (
                <BreakdownsView
                  breakdowns={breakdowns}
                  assets={assets}
                  onRefresh={() => loadAll(search)}
                  onToast={showToast}
                />
              )}

              {tab === "admin" && isAdmin && (
                <AdminControlView
                  currentUser={user}
                  systemConfig={systemConfig}
                  onConfigUpdated={setSystemConfig}
                  onNavigateTab={(nextTab) => setTab(nextTab as Tab)}
                  onRefreshAll={() => loadAll(search)}
                  onToast={showToast}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {accountModalOpen && (
          <motion.div
            className="gm-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAccountModalOpen(false)}
          >
            <motion.div
              className="gm-dialog"
              style={{ maxWidth: 460 }}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>Account &amp; Security</h3>
                <button type="button" className="gm-icon-btn" onClick={() => setAccountModalOpen(false)}>
                  <X size={16} />
                </button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const updated = await api.updateProfile({
                      full_name: acctName,
                      email: acctEmail,
                      phone: acctPhone,
                    });
                    localStorage.setItem("adb_user", JSON.stringify(updated));
                    setUser(updated);
                    if (curPwd && newPwd) {
                      await api.changePassword(curPwd, newPwd);
                    }
                    setAccountModalOpen(false);
                    showToast("Account settings updated");
                  } catch (err) {
                    showToast(err instanceof Error ? err.message : "Failed to update account");
                  }
                }}
                style={{ display: "flex", flexDirection: "column", gap: 12 }}
              >
                <div className="field">
                  <label>Full Name</label>
                  <input className="gm-input" value={acctName} onChange={(e) => setAcctName(e.target.value)} required />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div className="field">
                    <label>Email</label>
                    <input className="gm-input" value={acctEmail} onChange={(e) => setAcctEmail(e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Phone</label>
                    <input className="gm-input" value={acctPhone} onChange={(e) => setAcctPhone(e.target.value)} />
                  </div>
                </div>
                <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 12, marginTop: 4 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 8 }}>
                    Change Password (optional)
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <div className="field">
                      <label>Current Password</label>
                      <input type="password" className="gm-input" value={curPwd} onChange={(e) => setCurPwd(e.target.value)} />
                    </div>
                    <div className="field">
                      <label>New Password</label>
                      <input type="password" className="gm-input" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} minLength={4} />
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
                  <button type="button" className="gm-btn gm-btn-tonal" onClick={() => setAccountModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="gm-btn gm-btn-aurora">
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <NotificationPanel
        open={notifOpen}
        activity={activity}
        onClose={() => setNotifOpen(false)}
        onNavigate={setTab}
      />

      <GeminiCommandBar
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={setTab}
        onError={showToast}
      />

      {fabLabel && (
        <CreateModal
          open={modalOpen}
          tab={tab}
          label={fabLabel}
          assets={assets}
          vendors={vendors}
          parts={parts}
          workOrders={workOrders}
          onClose={() => setModalOpen(false)}
          onCreated={(msg) => {
            setModalOpen(false);
            showToast(msg);
            loadAll(search);
          }}
        />
      )}

      {toast && <div className="gm-toast">{toast}</div>}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
