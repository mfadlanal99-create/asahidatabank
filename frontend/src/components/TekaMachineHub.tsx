import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Compass,
  LayoutGrid,
  Play,
  RotateCcw,
} from "lucide-react";
import { ChaoticFerrofluid } from "./ChaoticFerrofluid";

type HubLang = "id" | "en";

const LANG_STORAGE_KEY = "asahi3d_lang";

function getInitialHubLang(): HubLang {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("lang");
    if (q === "en" || q === "id") return q;
    if (window.localStorage.getItem(LANG_STORAGE_KEY) === "en") return "en";
  } catch {
    // ignore storage access issues
  }
  return "id";
}

interface FocusAngle {
  focusKey: "drive" | "gear" | "gate" | "safety";
  label: Record<HubLang, string>;
}

interface MachineModelSpec {
  id: "teka-thz-4500a" | "rotex-gearbox" | "shuttle-conveyor";
  name: string;
  shortName: string;
  category: Record<HubLang, string>;
  summary: Record<HubLang, string>;
  specs: { value: string; label: Record<HubLang, string> }[];
  focuses: FocusAngle[];
}

const HUB_COPY: Record<
  HubLang,
  {
    home: string;
    portal: string;
    databank: string;
    welcomeTab: string;
    machinesTab: string;
    workspaceBadge: string;
    heroLine1: string;
    heroLine2: string;
    heroDescPrefix: string;
    heroDescSuffix: string;
    startExploring: string;
    quickFocus: string;
    reset: string;
    resetTitle: string;
    openWorkspace: string;
    solid: string;
    xray: string;
    explode: string;
    machinesBack: string;
    langTitle: string;
  }
> = {
  id: {
    home: "Beranda",
    portal: "Portal",
    databank: "Data Bank",
    welcomeTab: "Beranda",
    machinesTab: "Daftar Mesin",
    workspaceBadge: "Ruang Kerja Maint. Float RMBP",
    heroLine1: "Model Mesin 3D",
    heroLine2: "Realistis",
    heroDescPrefix:
      "Jelajahi kembaran digital (digital twin) industri skala 1:1 yang dirancang khusus untuk ",
    heroDescSuffix:
      ". Inspeksi sistem penggerak, potongan penampang, serta simulasi fisika kerusakan secara langsung pada 60 fps.",
    startExploring: "Mulai Jelajahi",
    quickFocus: "Fokus Cepat",
    reset: "Atur Ulang",
    resetTitle: "Atur Ulang Tampilan (R)",
    openWorkspace: "Buka Ruang Kerja 3D",
    solid: "Padat",
    xray: "Sinar-X",
    explode: "Bongkar",
    machinesBack: "Daftar Mesin",
    langTitle: "Ganti Bahasa (Bahasa Indonesia / English)",
  },
  en: {
    home: "Home",
    portal: "Portal",
    databank: "Data Bank",
    welcomeTab: "Welcome",
    machinesTab: "Machines",
    workspaceBadge: "Maint. Float RMBP Workspace",
    heroLine1: "Realistic 3D",
    heroLine2: "Machine Models",
    heroDescPrefix: "Explore interactive 1:1 industrial digital twins crafted for ",
    heroDescSuffix:
      ". Inspect drivetrains, cross-sections, and live failure physics at 60 fps.",
    startExploring: "Start Exploring",
    quickFocus: "Quick Focus",
    reset: "Reset",
    resetTitle: "Reset Overview (R)",
    openWorkspace: "Open 3D Workspace",
    solid: "Solid",
    xray: "X-Ray",
    explode: "Explode",
    machinesBack: "Machines",
    langTitle: "Switch Language (Bahasa Indonesia / English)",
  },
};

const MACHINES: MachineModelSpec[] = [
  {
    id: "teka-thz-4500a",
    name: "TEKA THZ 4500 A",
    shortName: "TEKA THZ 4500 A",
    category: { id: "Mixer Turbin Pan", en: "Turbine Pan Mixer" },
    summary: {
      id: "Kembaran digital 3D skala penuh mixer planetary 4.500 L dengan penutup lipat, sistem penggerak 110 kW, dan pintu pengeluaran hidraulis.",
      en: "Full-scale 3D twin of the 4,500 L planetary mixer with folding hood, 110 kW drive train, and hydraulic gate.",
    },
    specs: [
      { value: "4.500 L", label: { id: "Kapasitas", en: "Capacity" } },
      { value: "110 kW", label: { id: "Penggerak", en: "Drive" } },
      { value: "18", label: { id: "Rakitan", en: "Assemblies" } },
    ],
    focuses: [
      { focusKey: "drive", label: { id: "Sistem Penggerak", en: "Drive Train" } },
      { focusKey: "gear", label: { id: "Planetary", en: "Planetary" } },
      { focusKey: "gate", label: { id: "Pintu Keluaran", en: "Discharge" } },
      { focusKey: "safety", label: { id: "Interlock K3", en: "Interlocks" } },
    ],
  },
  {
    id: "rotex-gearbox",
    name: "Rotex Gearbox",
    shortName: "Rotex Gearbox",
    category: { id: "Penggerak Giratori", en: "Gyratory Drive" },
    summary: {
      id: "Rakitan CAD baja SS41 presisi 1:1 dilengkapi tampilan potongan Section A-A, V-pulley Ø277,62 mm, dan turet eksentrik +20,73 mm.",
      en: "Precision 1:1 SS41 CAD assembly featuring Section A-A cutaway, Ø277.62 V-pulley, and +20.73 mm eccentric turret.",
    },
    specs: [
      { value: "Ø277,6", label: { id: "Pulley (mm)", en: "Pulley (mm)" } },
      { value: "316 × Ø459", label: { id: "Drum (mm)", en: "Drum (mm)" } },
      { value: "15", label: { id: "Komponen BOM", en: "BOM Parts" } },
    ],
    focuses: [
      { focusKey: "drive", label: { id: "Portal Sabuk", en: "Belt Portal" } },
      { focusKey: "gear", label: { id: "Potongan A-A", en: "Section A-A" } },
      { focusKey: "gate", label: { id: "Poros Tirus", en: "Taper Shaft" } },
      { focusKey: "safety", label: { id: "Rangka Dasar", en: "Base Skids" } },
    ],
  },
  {
    id: "shuttle-conveyor",
    name: "Shuttle Conveyor",
    shortName: "Shuttle Conveyor",
    category: { id: "Konveyor Sabuk Bolak-Balik", en: "Reversible Belt Twin" },
    summary: {
      id: "Kembaran digital CAD SP81515010 interaktif dengan idler trough 35°, penggerak ganda SEW, peta termal FLIR, simulasi kerusakan, dan SOP penggantian 3D.",
      en: "Interactive SP81515010 CAD conveyor with 35° trough idlers, twin SEW drives, FLIR thermal map, and fault simulator.",
    },
    specs: [
      { value: "1.480 mm", label: { id: "Lebar Rel", en: "Rail Gauge" } },
      { value: "800 mm", label: { id: "Lebar Sabuk", en: "Belt Width" } },
      { value: "10", label: { id: "Simulasi Fault", en: "Fault Sims" } },
    ],
    focuses: [
      { focusKey: "drive", label: { id: "Penggerak SEW", en: "SEW Drives" } },
      { focusKey: "gear", label: { id: "Trough 35°", en: "35° Trough" } },
      { focusKey: "gate", label: { id: "Termal FLIR", en: "Thermal" } },
      { focusKey: "safety", label: { id: "Sakelar TRC", en: "TRC Switch" } },
    ],
  },
];

const DISPLAY_FONT =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', 'Segoe UI', system-ui, sans-serif";
const BODY_FONT =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', 'Segoe UI', system-ui, sans-serif";

const APPLE_GLASS: React.CSSProperties = {
  background: "rgba(255, 255, 255, 0.74)",
  backdropFilter: "blur(18px) saturate(180%)",
  WebkitBackdropFilter: "blur(18px) saturate(180%)",
  border: "1px solid rgba(255, 255, 255, 0.88)",
  boxShadow:
    "0 12px 32px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.95)",
};

interface TekaMachineHubProps {
  onBackPortal: () => void;
  onGoDatabank: () => void;
}

interface MachinePreviewConfig {
  folder: string;
  devPort: number;
  msgPrefix: string;
  middleView: { id: "open_hood" | "section_aa" | "thermal"; label: Record<HubLang, string> };
}

const MACHINE_PREVIEW_MAP: Record<MachineModelSpec["id"], MachinePreviewConfig> = {
  "teka-thz-4500a": {
    folder: "teka",
    devPort: 5175,
    msgPrefix: "teka-preview",
    middleView: { id: "open_hood", label: { id: "Buka Tutup", en: "Open Hood" } },
  },
  "rotex-gearbox": {
    folder: "rotex",
    devPort: 5176,
    msgPrefix: "rotex-preview",
    middleView: { id: "section_aa", label: { id: "Potongan A-A", en: "Section A-A" } },
  },
  "shuttle-conveyor": {
    folder: "shuttle",
    devPort: 5177,
    msgPrefix: "shuttle-preview",
    middleView: { id: "thermal", label: { id: "Termal", en: "Thermal" } },
  },
};

const MACHINE_IDS = MACHINES.map((m) => m.id);

function getMachineIframeUrl(
  machineId: MachineModelSpec["id"],
  embedSelect = false,
  lang: HubLang = "id"
): string {
  const cfg = MACHINE_PREVIEW_MAP[machineId];
  const params = new URLSearchParams();
  if (embedSelect) params.set("embed", "select");
  params.set("lang", lang);
  const query = `?${params.toString()}`;
  if (window.location.pathname.startsWith("/asahidatabank")) {
    return `/asahidatabank/${cfg.folder}/${query}`;
  }
  if (window.location.port === "5180") {
    return `${window.location.protocol}//${window.location.hostname}:${cfg.devPort}/${query}`;
  }
  return `/${cfg.folder}/${query}`;
}

export function TekaMachineHub({ onBackPortal, onGoDatabank }: TekaMachineHubProps) {
  const [lang, setLang] = useState<HubLang>(getInitialHubLang);
  const [stage, setStage] = useState<"welcome" | "select" | "launched">("welcome");
  const [selectedId, setSelectedId] = useState<MachineModelSpec["id"]>(MACHINES[0].id);
  const [activeFocusKey, setActiveFocusKey] = useState<FocusAngle["focusKey"] | null>(null);
  const [previewView, setPreviewView] = useState<"solid" | "open_hood" | "section_aa" | "thermal" | "xray">("solid");
  const [previewExplode, setPreviewExplode] = useState<boolean>(false);
  const [readyMachines, setReadyMachines] = useState<Record<string, boolean>>({});
  const [mountedPreviews, setMountedPreviews] = useState<Record<string, boolean>>({
    "teka-thz-4500a": true,
  });

  const previewRefs = useRef<Record<string, HTMLIFrameElement | null>>({});
  const launchedRef = useRef<HTMLIFrameElement | null>(null);
  const shortcutHandlerRef = useRef<(rawKey: string) => void>(() => {});
  const t = HUB_COPY[lang];

  const handleSetLang = (nextLang: HubLang) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore
    }
    document.documentElement.lang = nextLang;
    for (const mId of MACHINE_IDS) {
      previewRefs.current[mId]?.contentWindow?.postMessage(
        { type: "asahi3d:setLang", lang: nextLang },
        "*"
      );
    }
    launchedRef.current?.contentWindow?.postMessage(
      { type: "asahi3d:setLang", lang: nextLang },
      "*"
    );
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const selected = MACHINES.find((m) => m.id === selectedId) ?? MACHINES[0];
  const activePreviewCfg = MACHINE_PREVIEW_MAP[selected.id];

  const sendPreviewMessage = (
    machineId: MachineModelSpec["id"],
    suffix: string,
    payload: Record<string, unknown> = {}
  ) => {
    const cfg = MACHINE_PREVIEW_MAP[machineId];
    const win = previewRefs.current[machineId]?.contentWindow;
    if (cfg && win) {
      win.postMessage({ type: `${cfg.msgPrefix}-${suffix}`, ...payload }, "*");
    }
  };

  // Preload all 3 machine overviews quietly in the background right after Welcome paints
  // so switching to Machine Selection or cycling machines is instant with zero wait.
  useEffect(() => {
    const t1 = window.setTimeout(() => {
      setMountedPreviews((prev) => ({ ...prev, "rotex-gearbox": true }));
    }, 180);
    const t2 = window.setTimeout(() => {
      setMountedPreviews((prev) => ({ ...prev, "shuttle-conveyor": true }));
    }, 420);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  // Ensure all 3 are mounted immediately if user enters select before background stagger completes
  useEffect(() => {
    if (stage === "select") {
      setMountedPreviews({
        "teka-thz-4500a": true,
        "rotex-gearbox": true,
        "shuttle-conveyor": true,
      });
    }
  }, [stage]);

  // Keep GPU at 60 FPS: only the currently visible preview renders; all hidden ones pause completely
  useEffect(() => {
    for (const mId of MACHINE_IDS) {
      const shouldRun = stage === "select" && selectedId === mId;
      sendPreviewMessage(mId, "active", { active: shouldRun });
    }
  }, [stage, selectedId, readyMachines]);

  // Listen for preview ready + keyboard shortcuts for the entire Hub lifetime
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      const data = ev.data;
      if (!data || typeof data !== "object") return;
      if (data.type === "asahi3d:langChanged" && (data.lang === "id" || data.lang === "en")) {
        setLang(data.lang);
        try {
          window.localStorage.setItem(LANG_STORAGE_KEY, data.lang);
        } catch {
          // ignore
        }
        return;
      }
      for (const mId of MACHINE_IDS) {
        const cfg = MACHINE_PREVIEW_MAP[mId];
        if (data.type === `${cfg.msgPrefix}-ready`) {
          setReadyMachines((prev) => (prev[mId] ? prev : { ...prev, [mId]: true }));
          return;
        }
        if (data.type === `${cfg.msgPrefix}-keydown` && typeof data.key === "string") {
          shortcutHandlerRef.current(data.key);
          return;
        }
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const handleSelectMachine = (machineId: MachineModelSpec["id"]) => {
    setSelectedId(machineId);
    setActiveFocusKey(null);
    setPreviewView("solid");
    setPreviewExplode(false);
    sendPreviewMessage(machineId, "focus", { focus: "overview" });
  };

  const handleSelectFocus = (focusKey: FocusAngle["focusKey"]) => {
    setActiveFocusKey(focusKey);
    if (selected.id === "teka-thz-4500a") {
      setPreviewView(focusKey === "gear" ? "open_hood" : "solid");
    } else if (selected.id === "rotex-gearbox") {
      setPreviewView(focusKey === "gear" ? "section_aa" : "solid");
    } else if (selected.id === "shuttle-conveyor") {
      setPreviewView(focusKey === "gate" ? "thermal" : "solid");
    }
    setPreviewExplode(false);
    sendPreviewMessage(selected.id, "focus", { focus: focusKey });
  };

  const handlePreviewView = (view: "solid" | "open_hood" | "section_aa" | "thermal" | "xray") => {
    setPreviewView(view);
    setActiveFocusKey(null);
    sendPreviewMessage(selected.id, "view", { view });
  };

  const handleToggleExplode = () => {
    const next = !previewExplode;
    setPreviewExplode(next);
    sendPreviewMessage(selected.id, "explode", { ratio: next ? 0.55 : 0 });
  };

  const handleResetCamera = () => {
    setPreviewView("solid");
    setPreviewExplode(false);
    setActiveFocusKey(null);
    sendPreviewMessage(selected.id, "focus", { focus: "overview" });
  };

  shortcutHandlerRef.current = (rawKey: string) => {
    if (stage !== "select") return;
    const k = rawKey.toUpperCase();
    if (k === "R") {
      handleResetCamera();
      return;
    }
    if (k === "ARROWLEFT" || k === "ARROWRIGHT") {
      const curIdx = MACHINES.findIndex((m) => m.id === selected.id);
      const step = k === "ARROWRIGHT" ? 1 : -1;
      const nextIdx = (curIdx + step + MACHINES.length) % MACHINES.length;
      handleSelectMachine(MACHINES[nextIdx].id);
      return;
    }
    if (k >= "1" && k <= String(MACHINES.length)) {
      handleSelectMachine(MACHINES[Number(k) - 1].id);
      return;
    }
    if (k === "ENTER") {
      setStage("launched");
    }
  };

  useEffect(() => {
    if (stage !== "select") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      shortcutHandlerRef.current(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage]);

  return (
    <div
      className="teka-hub-root"
      style={{
        minHeight: "100vh",
        height: "100vh",
        width: "100%",
        backgroundColor: "#edf2f9",
        backgroundImage:
          "radial-gradient(circle at 16% 18%, rgba(191, 219, 254, 0.55) 0%, transparent 44%), radial-gradient(circle at 84% 22%, rgba(221, 214, 254, 0.44) 0%, transparent 42%), radial-gradient(circle at 66% 88%, rgba(187, 247, 208, 0.34) 0%, transparent 46%), linear-gradient(180deg, #f7faff 0%, #eaf0f8 100%)",
        color: "#1d1d1f",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
        fontFamily: BODY_FONT,
      }}
    >
      <style>{`
        .apple-btn {
          transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), background 0.16s ease, box-shadow 0.16s ease, color 0.16s ease;
        }
        .apple-btn:hover {
          transform: translateY(-1px);
          background: rgba(255, 255, 255, 0.94) !important;
        }
        .apple-btn:active {
          transform: scale(0.975);
        }
        .apple-cta {
          transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), filter 0.16s ease, box-shadow 0.16s ease;
        }
        .apple-cta:hover {
          transform: translateY(-1px);
          filter: brightness(1.04);
          box-shadow: 0 12px 28px rgba(0, 113, 227, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.4) !important;
        }
        .apple-cta:active {
          transform: scale(0.98);
        }
        .apple-focus-chip {
          transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
        }
        .apple-focus-chip:hover {
          background: rgba(255, 255, 255, 0.92);
          color: #1d1d1f;
        }
        @media (max-width: 1020px) {
          .teka-welcome-main,
          .teka-select-main {
            grid-template-columns: 1fr !important;
            padding: 12px 18px !important;
          }
          .teka-select-stage {
            min-height: 360px !important;
          }
        }
      `}</style>

      {/* TOP NAVIGATION BAR (HIDDEN WHEN FULL 3D WORKSPACE IS LAUNCHED) */}
      {stage !== "launched" && (
        <header
          style={{
            position: "relative",
            zIndex: 20,
            height: 62,
            flexShrink: 0,
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center",
            padding: "0 24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {stage === "select" && (
              <button
                type="button"
                className="apple-btn"
                onClick={() => setStage("welcome")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  height: 34,
                  padding: "0 14px",
                  borderRadius: 999,
                  ...APPLE_GLASS,
                  color: "#0071e3",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <ArrowLeft size={14} /> {t.home}
              </button>
            )}
            <button
              type="button"
              className="apple-btn"
              onClick={onBackPortal}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                height: 34,
                padding: "0 14px",
                borderRadius: 999,
                ...APPLE_GLASS,
                color: "#1d1d1f",
                fontSize: 12.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <LayoutGrid size={13} color="#0071e3" /> {t.portal}
            </button>
            <button
              type="button"
              className="apple-btn"
              onClick={onGoDatabank}
              style={{
                display: "inline-flex",
                alignItems: "center",
                height: 34,
                padding: "0 14px",
                borderRadius: 999,
                ...APPLE_GLASS,
                color: "#1d1d1f",
                fontSize: 12.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {t.databank}
            </button>
          </div>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              padding: 4,
              borderRadius: 999,
              ...APPLE_GLASS,
            }}
          >
            <button
              type="button"
              onClick={() => setStage("welcome")}
              style={{
                height: 30,
                padding: "0 20px",
                borderRadius: 999,
                border: "none",
                background: stage === "welcome" ? "#ffffff" : "transparent",
                color: stage === "welcome" ? "#1d1d1f" : "#6e6e73",
                boxShadow:
                  stage === "welcome" ? "0 2px 8px rgba(15, 23, 42, 0.08)" : "none",
                fontFamily: DISPLAY_FONT,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {t.welcomeTab}
            </button>
            <button
              type="button"
              onClick={() => setStage("select")}
              style={{
                height: 30,
                padding: "0 20px",
                borderRadius: 999,
                border: "none",
                background: stage === "select" ? "#ffffff" : "transparent",
                color: stage === "select" ? "#1d1d1f" : "#6e6e73",
                boxShadow:
                  stage === "select" ? "0 2px 8px rgba(15, 23, 42, 0.08)" : "none",
                fontFamily: DISPLAY_FONT,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {t.machinesTab}
            </button>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center" }}>
            <div
              title={t.langTitle}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 2,
                padding: 3,
                borderRadius: 999,
                ...APPLE_GLASS,
              }}
            >
              {(["id", "en"] as const).map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleSetLang(code)}
                    style={{
                      height: 28,
                      padding: "0 12px",
                      borderRadius: 999,
                      border: "none",
                      background: active ? "#0071e3" : "transparent",
                      color: active ? "#ffffff" : "#6e6e73",
                      fontFamily: DISPLAY_FONT,
                      fontSize: 11.5,
                      fontWeight: 700,
                      letterSpacing: "0.02em",
                      cursor: "pointer",
                      transition: "all 0.16s ease",
                    }}
                  >
                    {code.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>
        </header>
      )}

      {/* STAGE CONTAINER (PERSISTENT SELECT LAYER + WELCOME LAYER) */}
      <div
        style={{
          position: "relative",
          flex: 1,
          minHeight: 0,
          width: "100%",
        }}
      >
        {/* STAGE 1: WELCOME SCREEN WITH CALM ORBITING BLACK FERROFLUID */}
        {stage === "welcome" && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 10,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <motion.main
              className="teka-welcome-main"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              style={{
                flex: 1,
                minHeight: 0,
                maxWidth: 1300,
                width: "100%",
                margin: "0 auto",
                padding: "8px 40px",
                display: "grid",
                gridTemplateColumns: "minmax(340px, 1.05fr) minmax(360px, 0.95fr)",
                gap: 28,
                alignItems: "center",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      padding: "5px 12px",
                      borderRadius: 999,
                      background: "rgba(0, 113, 227, 0.1)",
                      color: "#0071e3",
                      fontSize: 12,
                      fontWeight: 600,
                      letterSpacing: "-0.01em",
                    }}
                  >
                    Asahi 3D World
                  </span>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "5px 12px",
                      borderRadius: 999,
                      ...APPLE_GLASS,
                      fontSize: 12,
                      fontWeight: 500,
                      color: "#6e6e73",
                    }}
                  >
                    <Compass size={13} color="#0071e3" /> {t.workspaceBadge}
                  </span>
                </div>

                <div>
                  <h1
                    style={{
                      margin: 0,
                      fontSize: "clamp(46px, 5.6vw, 72px)",
                      fontWeight: 700,
                      lineHeight: 1.03,
                      letterSpacing: "-0.038em",
                      color: "#1d1d1f",
                      fontFamily: DISPLAY_FONT,
                    }}
                  >
                    {t.heroLine1}
                    <br />
                    <span
                      style={{
                        background:
                          "linear-gradient(135deg, #0071e3 0%, #3b82f6 52%, #0ea5e9 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      {t.heroLine2}
                    </span>
                  </h1>
                  <p
                    style={{
                      margin: "16px 0 0",
                      fontSize: 16,
                      lineHeight: 1.58,
                      color: "#6e6e73",
                      maxWidth: 490,
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {t.heroDescPrefix}
                    <span style={{ color: "#1d1d1f", fontWeight: 500 }}>
                      PT Asahimas Flat Glass
                    </span>
                    {t.heroDescSuffix}
                  </p>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 4 }}>
                  <button
                    type="button"
                    className="apple-cta"
                    onClick={() => setStage("select")}
                    style={{
                      cursor: "pointer",
                      height: 52,
                      padding: "0 30px",
                      border: "none",
                      borderRadius: 999,
                      background: "linear-gradient(180deg, #1685ff 0%, #0071e3 100%)",
                      color: "#ffffff",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 9,
                      fontFamily: DISPLAY_FONT,
                      fontSize: 16,
                      fontWeight: 600,
                      letterSpacing: "-0.01em",
                      boxShadow:
                        "0 10px 24px rgba(0, 113, 227, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.35)",
                    }}
                  >
                    <Play size={15} fill="#ffffff" /> {t.startExploring}
                  </button>
                </div>
              </div>

              {/* FULL-SHAPE ORBITING BLACK FERROFLUID (NO BOUNDARIES) */}
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  minHeight: 460,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "visible",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: -44,
                    overflow: "visible",
                  }}
                >
                  <ChaoticFerrofluid />
                </div>
              </div>
            </motion.main>

            <footer
              style={{
                height: 42,
                flexShrink: 0,
                padding: "0 32px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: 11.5,
                color: "#86868b",
              }}
            >
              <span>Asahi 3D Machine World</span>
              <span>
                © 2026 PT Asahimas Flat Glass Tbk — M. Fadlan Alamsyah - Maintenance Float RMBP Engineering.{" "}
                {lang === "id" ? "Hak cipta dilindungi." : "All rights reserved."}
              </span>
            </footer>
          </div>
        )}

        {/* STAGE 2: PERSISTENT PRELOADED MACHINE SELECTION (APPLE CALIFORNIA LAYOUT) */}
        <div
          aria-hidden={stage !== "select"}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: stage === "select" ? 12 : 1,
            opacity: stage === "select" ? 1 : 0,
            pointerEvents: stage === "select" ? "auto" : "none",
            transition: "opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <main
            className="teka-select-main"
            style={{
              flex: 1,
              minHeight: 0,
              maxWidth: 1440,
              width: "100%",
              margin: "0 auto",
              padding: "6px 28px 10px",
              display: "grid",
              gridTemplateColumns: "338px minmax(0, 1fr)",
              gap: 22,
              alignItems: "center",
            }}
          >
            {/* LEFT SIDE: AIRY, UNCLUTTERED APPLE CALIFORNIA INSPECTOR CARD */}
            <aside
              style={{
                display: "flex",
                flexDirection: "column",
                padding: "28px 26px 26px",
                borderRadius: 28,
                ...APPLE_GLASS,
                contain: "layout style",
              }}
            >
              {/* Subtle Category Eyebrow */}
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#0071e3",
                  letterSpacing: "-0.005em",
                }}
              >
                {selected.category[lang]}
              </div>

              {/* Clean SF Pro Display Hero Title */}
              <h1
                style={{
                  margin: "6px 0 0",
                  fontSize: 31,
                  fontWeight: 700,
                  lineHeight: 1.08,
                  letterSpacing: "-0.032em",
                  color: "#1d1d1f",
                  fontFamily: DISPLAY_FONT,
                }}
              >
                {selected.name}
              </h1>

              {/* Concise Editorial Summary */}
              <p
                style={{
                  margin: "12px 0 0",
                  fontSize: 13.5,
                  lineHeight: 1.56,
                  color: "#6e6e73",
                  letterSpacing: "-0.005em",
                }}
              >
                {selected.summary[lang]}
              </p>

              {/* Hairline-Separated Open Key Specs (Apple.com Spec Row Style) */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                  gap: 10,
                  marginTop: 22,
                  padding: "16px 0",
                  borderTop: "1px solid rgba(15, 23, 42, 0.08)",
                  borderBottom: "1px solid rgba(15, 23, 42, 0.08)",
                }}
              >
                {selected.specs.map((sp) => (
                  <div key={sp.label.en} style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontFamily: DISPLAY_FONT,
                        fontSize: 15.5,
                        fontWeight: 600,
                        letterSpacing: "-0.02em",
                        color: "#1d1d1f",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {sp.value}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 500,
                        color: "#86868b",
                        marginTop: 3,
                      }}
                    >
                      {sp.label[lang]}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quiet, Tidy Quick-Focus Chips */}
              <div style={{ marginTop: 18 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 10,
                  }}
                >
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 600,
                      color: "#86868b",
                    }}
                  >
                    {t.quickFocus}
                  </span>
                  <button
                    type="button"
                    onClick={handleResetCamera}
                    title={t.resetTitle}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      padding: "3px 9px",
                      borderRadius: 999,
                      border: "none",
                      background: "rgba(15, 23, 42, 0.05)",
                      color: "#6e6e73",
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    <RotateCcw size={11} /> {t.reset}
                  </button>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 8,
                  }}
                >
                  {selected.focuses.map((f) => {
                    const active = activeFocusKey === f.focusKey;
                    return (
                      <button
                        key={f.focusKey}
                        type="button"
                        className="apple-focus-chip"
                        onClick={() => handleSelectFocus(f.focusKey)}
                        style={{
                          cursor: "pointer",
                          height: 36,
                          padding: "0 12px",
                          borderRadius: 12,
                          border: active
                            ? "1px solid rgba(0, 113, 227, 0.25)"
                            : "1px solid rgba(15, 23, 42, 0.06)",
                          background: active ? "#ffffff" : "rgba(255, 255, 255, 0.55)",
                          color: active ? "#0071e3" : "#3a3a3c",
                          boxShadow: active
                            ? "0 3px 10px rgba(0, 113, 227, 0.12)"
                            : "none",
                          fontSize: 12.5,
                          fontWeight: 600,
                          letterSpacing: "-0.01em",
                          textAlign: "left",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <span>{f.label[lang]}</span>
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            background: active ? "#0071e3" : "rgba(15, 23, 42, 0.14)",
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Signature Left-Side Apple Blue Primary CTA */}
              <button
                type="button"
                className="apple-cta"
                onClick={() => setStage("launched")}
                style={{
                  cursor: "pointer",
                  width: "100%",
                  height: 48,
                  marginTop: 24,
                  padding: "0 22px",
                  borderRadius: 999,
                  border: "none",
                  background: "linear-gradient(180deg, #1685ff 0%, #0071e3 100%)",
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  fontFamily: DISPLAY_FONT,
                  fontSize: 15,
                  fontWeight: 600,
                  letterSpacing: "-0.01em",
                  boxShadow:
                    "0 8px 22px rgba(0, 113, 227, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.35)",
                }}
              >
                {t.openWorkspace} <ArrowUpRight size={16} />
              </button>
            </aside>

            {/* RIGHT SIDE: VAST UNOBSTRUCTED PRELOADED 3D SHOWCASE STAGE */}
            <section
              className="teka-select-stage"
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                minHeight: 440,
                borderRadius: 30,
                border: "1px solid rgba(255, 255, 255, 0.85)",
                background: "#6e7e94",
                boxShadow:
                  "0 18px 46px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
                overflow: "hidden",
              }}
            >
              {/* Minimalist Floating View Mode Pill (Top-Right Only) */}
              <div
                style={{
                  position: "absolute",
                  top: 16,
                  right: 16,
                  zIndex: 8,
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  padding: 4,
                  borderRadius: 999,
                  ...APPLE_GLASS,
                }}
              >
                {(
                  [
                    { id: "solid", label: t.solid },
                    { id: activePreviewCfg.middleView.id, label: activePreviewCfg.middleView.label[lang] },
                    { id: "xray", label: t.xray },
                  ] as const
                ).map((mode) => {
                  const active = previewView === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => handlePreviewView(mode.id)}
                      style={{
                        cursor: "pointer",
                        height: 28,
                        padding: "0 13px",
                        borderRadius: 999,
                        border: "none",
                        background: active ? "#ffffff" : "transparent",
                        color: active ? "#1d1d1f" : "#6e6e73",
                        boxShadow: active ? "0 2px 7px rgba(15, 23, 42, 0.08)" : "none",
                        fontSize: 12,
                        fontWeight: 600,
                        transition: "all 0.16s ease",
                      }}
                    >
                      {mode.label}
                    </button>
                  );
                })}
                <span
                  style={{
                    width: 1,
                    height: 14,
                    background: "rgba(15, 23, 42, 0.1)",
                    margin: "0 3px",
                  }}
                />
                <button
                  type="button"
                  onClick={handleToggleExplode}
                  style={{
                    cursor: "pointer",
                    height: 28,
                    padding: "0 13px",
                    borderRadius: 999,
                    border: "none",
                    background: previewExplode ? "#1d1d1f" : "transparent",
                    color: previewExplode ? "#ffffff" : "#6e6e73",
                    fontSize: 12,
                    fontWeight: 600,
                    transition: "all 0.16s ease",
                  }}
                >
                  {t.explode}
                </button>
              </div>

              {/* PERSISTENT PRE-LOADED 3D SHOWCASE IFRAMES (ZERO RELOAD, ZERO SYNC WAIT) */}
              {MACHINE_IDS.map((mId) => {
                if (!mountedPreviews[mId]) return null;
                const visible = selected.id === mId;
                return (
                  <iframe
                    key={mId}
                    ref={(el) => {
                      previewRefs.current[mId] = el;
                    }}
                    src={getMachineIframeUrl(mId, true, lang)}
                    title={`${mId} 3D Showcase`}
                    onLoad={() => {
                      setReadyMachines((prev) => (prev[mId] ? prev : { ...prev, [mId]: true }));
                      sendPreviewMessage(mId, "active", {
                        active: stage === "select" && selectedId === mId,
                      });
                    }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      border: "none",
                      display: "block",
                      background: "#6e7e94",
                      zIndex: visible ? 3 : 1,
                      opacity: visible ? 1 : 0,
                      pointerEvents: visible ? "auto" : "none",
                      transition: "opacity 0.18s ease",
                    }}
                  />
                );
              })}
            </section>
          </main>

          {/* FLOATING APPLE LIQUID GLASS BOTTOM SWITCHER (3 REAL MODELS ONLY) */}
          <footer
            style={{
              flexShrink: 0,
              padding: "6px 24px 16px",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: 6,
                borderRadius: 999,
                ...APPLE_GLASS,
              }}
            >
              {MACHINES.map((machine) => {
                const active = machine.id === selected.id;
                return (
                  <button
                    key={machine.id}
                    type="button"
                    onClick={() => handleSelectMachine(machine.id)}
                    style={{
                      cursor: "pointer",
                      height: 46,
                      padding: "0 22px",
                      borderRadius: 999,
                      border: "none",
                      background: active ? "#ffffff" : "transparent",
                      color: active ? "#1d1d1f" : "#6e6e73",
                      boxShadow: active
                        ? "0 4px 14px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 1)"
                        : "none",
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      transition: "all 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: active ? "#0071e3" : "rgba(15, 23, 42, 0.18)",
                        transition: "background 0.2s ease",
                      }}
                    />
                    <span
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-start",
                        lineHeight: 1.15,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: DISPLAY_FONT,
                          fontSize: 13.5,
                          fontWeight: 600,
                          letterSpacing: "-0.015em",
                          color: active ? "#1d1d1f" : "#4b5563",
                        }}
                      >
                        {machine.shortName}
                      </span>
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 500,
                          color: active ? "#0071e3" : "#86868b",
                        }}
                      >
                        {machine.category[lang]}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </footer>
        </div>
      </div>

      {/* STAGE 3: FULL 3D WORKSPACE OVERLAY (ALL PREVIEW LOOPS PAUSED FOR FULL 60 FPS GPU) */}
      {stage === "launched" && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 60,
            background: "#6e7e94",
          }}
        >
          <div
            style={{
              position: "fixed",
              top: 64,
              left: 14,
              zIndex: 90,
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: 4,
              borderRadius: 999,
              ...APPLE_GLASS,
            }}
          >
            <button
              type="button"
              className="apple-cta"
              onClick={() => setStage("select")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                height: 28,
                padding: "0 13px",
                border: "none",
                borderRadius: 999,
                background: "#0071e3",
                color: "#ffffff",
                fontSize: 12,
                fontWeight: 600,
                fontFamily: BODY_FONT,
                cursor: "pointer",
              }}
            >
              <ArrowLeft size={13} /> {t.machinesBack}
            </button>
            <button
              type="button"
              className="apple-btn"
              onClick={onBackPortal}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                height: 28,
                padding: "0 11px",
                border: "none",
                borderRadius: 999,
                background: "transparent",
                color: "#3a3a3c",
                fontSize: 12,
                fontWeight: 600,
                fontFamily: BODY_FONT,
                cursor: "pointer",
              }}
            >
              <LayoutGrid size={12} /> {t.portal}
            </button>
          </div>
          <iframe
            ref={launchedRef}
            src={getMachineIframeUrl(selected.id, false, lang)}
            title={`${selected.name} 3D Workspace`}
            style={{ width: "100%", height: "100%", border: "none", display: "block" }}
          />
        </div>
      )}
    </div>
  );
}
