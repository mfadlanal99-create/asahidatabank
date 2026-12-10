import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Cog,
  Crosshair,
  LayoutGrid,
  Lock,
  Play,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Zap,
} from "lucide-react";
import { ChaoticFerrofluid } from "./ChaoticFerrofluid";
import { LockedMachinePreview } from "./LockedMachinePreview";

interface SubsystemAbility {
  key: string;
  focusKey: "drive" | "gear" | "gate" | "safety";
  name: string;
  spec: string;
  detail: string;
  icon: "drive" | "gear" | "gate" | "safety";
}

interface MachineModelSpec {
  id: string;
  slot: string;
  name: string;
  shortName: string;
  code: string;
  role: string;
  status: "ready" | "locked";
  summary: string;
  specs: { label: string; value: string }[];
  abilities: SubsystemAbility[];
}

const MACHINES: MachineModelSpec[] = [
  {
    id: "teka-thz-4500a",
    slot: "01",
    name: "TEKA THZ 4500 A",
    shortName: "THZ 4500 A",
    code: "UNIT // 01",
    role: "TURBINE PAN MIXER",
    status: "ready",
    summary:
      "Full-scale realistic 3D equipment twin. Inspect the 110 kW drive train, planetary mixing stars, hydraulic discharge gate, and safety interlocks.",
    specs: [
      { label: "CAPACITY", value: "4,500 L" },
      { label: "MOTOR", value: "110 kW" },
      { label: "PARTS", value: "18 UNITS" },
    ],
    abilities: [
      {
        key: "Q",
        focusKey: "drive",
        name: "110 kW DRIVE",
        spec: "400V / 50Hz",
        detail: "110 kW drive motor, fluid coupling, and cardan power transmission assembly.",
        icon: "drive",
      },
      {
        key: "E",
        focusKey: "gear",
        name: "PLANETARY ROTOR",
        spec: "Bevel-Planetary",
        detail: "Open folding hood to inspect counter-rotating mixing stars and wall scrapers.",
        icon: "gear",
      },
      {
        key: "C",
        focusKey: "gate",
        name: "HYDRAULIC GATE",
        spec: "Bottom Discharge",
        detail: "Actuated rotary discharge door with limit switches and hydraulic cylinder.",
        icon: "gate",
      },
      {
        key: "X",
        focusKey: "safety",
        name: "INTERLOCKS",
        spec: "LOTO + Interlock",
        detail: "Hood safety switches, inspection hatch cutout, and mechanical lockout.",
        icon: "safety",
      },
    ],
  },
  {
    id: "rotex-gearbox",
    slot: "02",
    name: "ROTEX GEARBOX",
    shortName: "ROTEX 2D-3D",
    code: "UNIT // 02",
    role: "GYRATORY DRIVE",
    status: "ready",
    summary:
      "1:1 SS41 CAD twin from PT. Asahimas SECTION A-A (1:5) & 2D Assy Rotex (1:20). 316 mm × Ø459 drum with open belt portal, mid-deck NF410, Ø277.62 sheave, +20.73 mm eccentric turret & L-skids.",
    specs: [
      { label: "PULLEY", value: "Ø277.62 MM" },
      { label: "DRUM / SHAFT", value: "316 H · 344 L" },
      { label: "BOM PARTS", value: "15 UNITS" },
    ],
    abilities: [
      {
        key: "Q",
        focusKey: "drive",
        name: "PULLEY Ø277.62",
        spec: "5-Groove · 47 mm Base",
        detail: "5-groove Ø277.62 mm V-sheave seated on Ø24.63 shaft behind the open 280×150 mm belt portal.",
        icon: "drive",
      },
      {
        key: "E",
        focusKey: "gear",
        name: "SECTION A-A CUTAWAY",
        spec: "NF410 · 6410Z · 1310Z",
        detail: "1:1 hatched Section A-A across mid-deck Flange Modifikasi, Ø90 collar, Housing 2 & +20.73 mm eccentric turret.",
        icon: "gear",
      },
      {
        key: "C",
        focusKey: "gate",
        name: "SHAFT TAPPER",
        spec: "Ø50 → 36.84 + Pin",
        detail: "Conical orbital taper spindle (+20.73 mm throw) with Ø60 seal collar & Ø36.84 threaded cotter-pin stud.",
        icon: "gate",
      },
      {
        key: "X",
        focusKey: "safety",
        name: "ULIR KIRI & L-SKIDS",
        spec: "Ø115.7 Bore · 2× L50",
        detail: "Underside view of dual 280×50 L-angle skids, Ø115.7 mm circular bore, Stopper Plate & LH thread.",
        icon: "safety",
      },
    ],
  },
  {
    id: "weigh-hopper",
    slot: "03",
    name: "WEIGH HOPPER",
    shortName: "HOPPER",
    code: "UNIT // 03",
    role: "PRECISION DOSING",
    status: "locked",
    summary:
      "Upcoming realistic 3D machine model slot. Shear-beam load cell frame, pneumatic butterfly gate, and dust seal collar.",
    specs: [
      { label: "CAPACITY", value: "5,000 KG" },
      { label: "SENSORS", value: "4x LOAD CELL" },
      { label: "STATUS", value: "IN QUEUE" },
    ],
    abilities: [
      {
        key: "Q",
        focusKey: "drive",
        name: "LOAD CELLS",
        spec: "4-Point Shear",
        detail: "Corner-mounted tension/compression weighing transducers.",
        icon: "drive",
      },
      {
        key: "E",
        focusKey: "gear",
        name: "VIBRATOR",
        spec: "Pneumatic",
        detail: "Wall-mounted flow aid for bridging prevention.",
        icon: "gear",
      },
      {
        key: "C",
        focusKey: "gate",
        name: "BUTTERFLY VALVE",
        spec: "Actuated Gate",
        detail: "Pneumatic rotary actuator with limit-switch feedback.",
        icon: "gate",
      },
      {
        key: "X",
        focusKey: "safety",
        name: "CALIBRATION",
        spec: "Test Weights",
        detail: "Span & zero verification workflow for maintenance teams.",
        icon: "safety",
      },
    ],
  },
  {
    id: "belt-conveyor",
    slot: "04",
    name: "BELT CONVEYOR",
    shortName: "CONVEYOR",
    code: "UNIT // 04",
    role: "BULK TRANSPORT",
    status: "locked",
    summary:
      "Upcoming realistic 3D machine model slot. Lagged head-pulley gearbox, screw take-up tensioner, and pull-cord safety line.",
    specs: [
      { label: "BELT WIDTH", value: "1,200 MM" },
      { label: "MOTOR", value: "30 kW" },
      { label: "STATUS", value: "IN QUEUE" },
    ],
    abilities: [
      {
        key: "Q",
        focusKey: "drive",
        name: "HEAD DRIVE",
        spec: "30 kW Geared",
        detail: "Shaft-mounted helical bevel reducer with backstop.",
        icon: "drive",
      },
      {
        key: "E",
        focusKey: "gear",
        name: "IDLER FRAMES",
        spec: "35° Trough",
        detail: "Impact & carrying rollers with belt tracking alignment.",
        icon: "gear",
      },
      {
        key: "C",
        focusKey: "gate",
        name: "TAKE-UP",
        spec: "Screw Tension",
        detail: "Tail pulley tensioning frame and primary belt scraper.",
        icon: "gate",
      },
      {
        key: "X",
        focusKey: "safety",
        name: "PULL-CORD",
        spec: "E-Stop Line",
        detail: "Full-length emergency trip wire & misalignment switches.",
        icon: "safety",
      },
    ],
  },
];

const DISPLAY_FONT = "'Barlow Condensed', 'DIN Condensed', 'Bahnschrift', 'Impact', sans-serif";
const MONO_FONT = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

interface TekaMachineHubProps {
  onBackPortal: () => void;
  onGoDatabank: () => void;
}

interface MachinePreviewConfig {
  folder: string;
  devPort: number;
  msgPrefix: string;
  middleView: { id: "open_hood" | "section_aa"; label: string };
}

const MACHINE_PREVIEW_MAP: Record<string, MachinePreviewConfig> = {
  "teka-thz-4500a": {
    folder: "teka",
    devPort: 5175,
    msgPrefix: "teka-preview",
    middleView: { id: "open_hood", label: "OPEN HOOD" },
  },
  "rotex-gearbox": {
    folder: "rotex",
    devPort: 5176,
    msgPrefix: "rotex-preview",
    middleView: { id: "section_aa", label: "SECTION A-A" },
  },
};

function getMachineIframeUrl(machineId: string, embedSelect = false): string {
  const cfg = MACHINE_PREVIEW_MAP[machineId] ?? MACHINE_PREVIEW_MAP["teka-thz-4500a"];
  const query = embedSelect ? "?embed=select" : "";
  if (window.location.pathname.startsWith("/asahidatabank")) {
    return `/asahidatabank/${cfg.folder}/${query}`;
  }
  if (window.location.port === "5180") {
    return `${window.location.protocol}//${window.location.hostname}:${cfg.devPort}/${query}`;
  }
  return `/${cfg.folder}/${query}`;
}

function AbilityIcon({ kind }: { kind: SubsystemAbility["icon"] }) {
  if (kind === "drive") return <Zap size={17} />;
  if (kind === "gear") return <Cog size={17} />;
  if (kind === "gate") return <Sliders size={17} />;
  return <ShieldAlert size={17} />;
}

function ValorantCornerBrackets({ color = "rgba(236,232,225,0.34)" }: { color?: string }) {
  const size = 11;
  const weight = "1.5px solid";
  return (
    <>
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: size,
          height: size,
          borderTop: `${weight} ${color}`,
          borderLeft: `${weight} ${color}`,
          pointerEvents: "none",
          zIndex: 8,
        }}
      />
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: size,
          height: size,
          borderTop: `${weight} ${color}`,
          borderRight: `${weight} ${color}`,
          pointerEvents: "none",
          zIndex: 8,
        }}
      />
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: size,
          height: size,
          borderBottom: `${weight} ${color}`,
          borderLeft: `${weight} ${color}`,
          pointerEvents: "none",
          zIndex: 8,
        }}
      />
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 0,
          right: 0,
          width: size,
          height: size,
          borderBottom: `${weight} ${color}`,
          borderRight: `${weight} ${color}`,
          pointerEvents: "none",
          zIndex: 8,
        }}
      />
    </>
  );
}

export function TekaMachineHub({ onBackPortal, onGoDatabank }: TekaMachineHubProps) {
  const [stage, setStage] = useState<"welcome" | "select" | "launched">("welcome");
  const [selectedId, setSelectedId] = useState<string>(MACHINES[0].id);
  const [activeAbilityIdx, setActiveAbilityIdx] = useState<number>(0);
  const [previewView, setPreviewView] = useState<"solid" | "open_hood" | "section_aa" | "xray">("solid");
  const [previewExplode, setPreviewExplode] = useState<boolean>(false);
  const [readyMachines, setReadyMachines] = useState<Record<string, boolean>>({});

  const previewRefs = useRef<Record<string, HTMLIFrameElement | null>>({});
  const shortcutHandlerRef = useRef<(rawKey: string) => void>(() => {});

  const selected = MACHINES.find((m) => m.id === selectedId) ?? MACHINES[0];
  const activeAbility = selected.abilities[activeAbilityIdx] ?? selected.abilities[0];
  const isReady = selected.status === "ready";
  const activePreviewCfg = MACHINE_PREVIEW_MAP[selected.id];
  const isActivePreviewReady = Boolean(readyMachines[selected.id]);

  const sendPreviewMessage = (machineId: string, suffix: string, payload: Record<string, unknown> = {}) => {
    const cfg = MACHINE_PREVIEW_MAP[machineId];
    const win = previewRefs.current[machineId]?.contentWindow;
    if (cfg && win) {
      win.postMessage({ type: `${cfg.msgPrefix}-${suffix}`, ...payload }, "*");
    }
  };

  const handleSelectMachine = (machineId: string) => {
    setSelectedId(machineId);
    setActiveAbilityIdx(0);
    setPreviewView("solid");
    setPreviewExplode(false);
    if (MACHINE_PREVIEW_MAP[machineId]) {
      sendPreviewMessage(machineId, "focus", { focus: "overview" });
    }
  };

  const handleSelectAbility = (idx: number) => {
    setActiveAbilityIdx(idx);
    if (activePreviewCfg) {
      const ab = selected.abilities[idx];
      if (selected.id === "teka-thz-4500a") {
        setPreviewView(ab.focusKey === "gear" ? "open_hood" : "solid");
      } else if (selected.id === "rotex-gearbox") {
        setPreviewView(ab.focusKey === "gear" ? "section_aa" : "solid");
      }
      setPreviewExplode(false);
      sendPreviewMessage(selected.id, "focus", { focus: ab.focusKey });
    }
  };

  const handlePreviewView = (view: "solid" | "open_hood" | "section_aa" | "xray") => {
    setPreviewView(view);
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
    setActiveAbilityIdx(0);
    sendPreviewMessage(selected.id, "focus", { focus: "overview" });
  };

  shortcutHandlerRef.current = (rawKey: string) => {
    const k = rawKey.toUpperCase();
    const idx = selected.abilities.findIndex((a) => a.key === k);
    if (idx >= 0) {
      handleSelectAbility(idx);
      return;
    }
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
      const slotIdx = Number(k) - 1;
      handleSelectMachine(MACHINES[slotIdx].id);
      return;
    }
    if (k === "ENTER" && isReady) {
      setStage("launched");
    }
  };

  useEffect(() => {
    if (stage !== "select") {
      setReadyMachines({});
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      shortcutHandlerRef.current(e.key);
    };
    const onMessage = (ev: MessageEvent) => {
      const data = ev.data;
      if (!data || typeof data !== "object") return;
      for (const [mId, cfg] of Object.entries(MACHINE_PREVIEW_MAP)) {
        if (data.type === `${cfg.msgPrefix}-ready`) {
          setReadyMachines((prev) => ({ ...prev, [mId]: true }));
          return;
        }
        if (data.type === `${cfg.msgPrefix}-keydown` && typeof data.key === "string") {
          shortcutHandlerRef.current(data.key);
          return;
        }
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("message", onMessage);
    };
  }, [stage]);

  if (stage === "launched") {
    return (
      <div
        style={{
          width: "100vw",
          height: "100vh",
          position: "relative",
          overflow: "hidden",
          background: "#0f1923",
        }}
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
            padding: 4,
            background: "#0f1923",
            border: "1px solid rgba(236,232,225,0.22)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.55)",
          }}
        >
          <button
            type="button"
            onClick={() => setStage("select")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              height: 26,
              padding: "0 10px",
              border: "none",
              background: "#ff4655",
              color: "#ece8e1",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            <ArrowLeft size={12} /> Select Machine
          </button>
          <button
            type="button"
            onClick={onBackPortal}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              height: 26,
              padding: "0 10px",
              border: "1px solid rgba(236,232,225,0.22)",
              background: "transparent",
              color: "#ece8e1",
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            <LayoutGrid size={12} /> Portal
          </button>
          <button
            type="button"
            onClick={onGoDatabank}
            style={{
              display: "inline-flex",
              alignItems: "center",
              height: 26,
              padding: "0 10px",
              border: "1px solid rgba(236,232,225,0.22)",
              background: "#1c2733",
              color: "#ece8e1",
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Data Bank
          </button>
        </div>
        <iframe
          src={getMachineIframeUrl(selected.id, false)}
          title={`${selected.name} 3D Trainer`}
          style={{ width: "100%", height: "100%", border: "none", display: "block" }}
        />
      </div>
    );
  }

  return (
    <div
      className="teka-hub-root"
      style={{
        minHeight: "100vh",
        height: "100vh",
        width: "100%",
        backgroundColor: "#0f1923",
        backgroundImage:
          "radial-gradient(circle at 68% 42%, rgba(30,48,66,0.52) 0%, rgba(15,25,35,0.95) 56%, #080e15 100%), linear-gradient(rgba(236,232,225,0.028) 1px, transparent 1px), linear-gradient(90deg, rgba(236,232,225,0.028) 1px, transparent 1px)",
        backgroundSize: "100% 100%, 56px 56px, 56px 56px",
        color: "#ece8e1",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden",
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      }}
    >
      <style>{`
        @keyframes tekaScanSweep {
          0% { transform: translateY(-20%); opacity: 0; }
          15% { opacity: 0.9; }
          85% { opacity: 0.9; }
          100% { transform: translateY(420%); opacity: 0; }
        }
        @media (max-height: 820px) {
          .teka-select-aside {
            overflow-y: auto !important;
            padding: 14px 18px !important;
          }
          .teka-select-title {
            font-size: 40px !important;
          }
          .teka-roster-footer {
            padding: 8px 20px 12px !important;
          }
          .teka-roster-card {
            height: 60px !important;
            padding: 7px 11px !important;
          }
        }
        @media (max-width: 960px) {
          .teka-hub-root {
            height: auto !important;
            min-height: 100vh !important;
            overflow-y: auto !important;
          }
          .teka-welcome-main,
          .teka-select-main {
            grid-template-columns: 1fr !important;
            padding: 16px 18px !important;
          }
          .teka-select-stage {
            min-height: 360px !important;
            height: 400px !important;
          }
          .teka-roster-grid {
            grid-template-columns: repeat(2, minmax(140px, 1fr)) !important;
            width: 100%;
          }
        }
      `}</style>
      {/* Valorant Architectural Diagonal Shards */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -120,
          right: -60,
          width: 620,
          height: 620,
          background: "linear-gradient(135deg, rgba(255,70,85,0.16), transparent 60%)",
          clipPath: "polygon(28% 0, 100% 0, 72% 100%, 0 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: -140,
          left: -100,
          width: 480,
          height: 480,
          background: "linear-gradient(45deg, rgba(255,70,85,0.09), transparent 64%)",
          clipPath: "polygon(0 20%, 82% 0, 100% 80%, 18% 100%)",
          pointerEvents: "none",
        }}
      />

      {/* TOP VALORANT NAVIGATION BAR */}
      <header
        style={{
          position: "relative",
          zIndex: 20,
          height: 52,
          flexShrink: 0,
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          padding: "0 28px",
          borderBottom: "1px solid rgba(236,232,225,0.14)",
          background: "rgba(10,16,23,0.94)",
          backdropFilter: "blur(8px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {stage === "select" && (
            <button
              type="button"
              onClick={() => setStage("welcome")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                height: 30,
                padding: "0 13px",
                background: "rgba(255,70,85,0.16)",
                border: "1px solid #ff4655",
                color: "#ece8e1",
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              <ArrowLeft size={13} /> Lobby
            </button>
          )}
          <button
            type="button"
            onClick={onBackPortal}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              height: 30,
              padding: "0 13px",
              background: "transparent",
              border: "1px solid rgba(236,232,225,0.22)",
              color: "#ece8e1",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            <LayoutGrid size={13} /> Portal
          </button>
          <button
            type="button"
            onClick={onGoDatabank}
            style={{
              display: "inline-flex",
              alignItems: "center",
              height: 30,
              padding: "0 13px",
              background: "#182430",
              border: "1px solid rgba(236,232,225,0.16)",
              color: "#ece8e1",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Data Bank
          </button>
        </div>

        {/* Center Valorant Mode Tabs */}
        <div style={{ display: "flex", alignItems: "center", gap: 32, height: 52 }}>
          <button
            type="button"
            onClick={() => setStage("welcome")}
            style={{
              height: "100%",
              padding: "0 8px",
              background: "transparent",
              border: "none",
              borderBottom: stage === "welcome" ? "2.5px solid #ff4655" : "2.5px solid transparent",
              color: stage === "welcome" ? "#ece8e1" : "#768079",
              fontFamily: DISPLAY_FONT,
              fontSize: 17,
              fontWeight: 800,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            PLAY // LOBBY
          </button>
          <button
            type="button"
            onClick={() => setStage("select")}
            style={{
              height: "100%",
              padding: "0 8px",
              background: "transparent",
              border: "none",
              borderBottom: stage === "select" ? "2.5px solid #ff4655" : "2.5px solid transparent",
              color: stage === "select" ? "#ece8e1" : "#768079",
              fontFamily: DISPLAY_FONT,
              fontSize: 17,
              fontWeight: 800,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            MACHINE SELECT
          </button>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 8,
            fontFamily: MONO_FONT,
            fontSize: 11,
            letterSpacing: "0.12em",
            color: "#9ba6a0",
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              background: "#2ee59d",
              display: "inline-block",
              boxShadow: "0 0 8px #2ee59d",
            }}
          />
          0{MACHINES.filter((m) => m.status === "ready").length} / 0{MACHINES.length} ACTIVE
        </div>
      </header>

      <AnimatePresence mode="wait">
        {stage === "welcome" ? (
          /* STAGE 1: VALORANT LOBBY WELCOME SCREEN WITH INTERACTIVE 3D CHAOTIC FERROFLUID */
          <motion.main
            key="welcome-stage"
            className="teka-welcome-main"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24 }}
            style={{
              position: "relative",
              zIndex: 5,
              flex: 1,
              minHeight: 0,
              maxWidth: 1320,
              width: "100%",
              margin: "0 auto",
              padding: "16px 36px",
              display: "grid",
              gridTemplateColumns: "minmax(340px, 1.05fr) minmax(360px, 0.95fr)",
              gap: 28,
              alignItems: "center",
            }}
          >
            {/* Giant Faint Architectural Watermark */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "clamp(92px, 13.5vw, 180px)",
                fontWeight: 900,
                letterSpacing: "0.05em",
                color: "rgba(236,232,225,0.03)",
                textTransform: "uppercase",
                userSelect: "none",
                pointerEvents: "none",
                fontFamily: DISPLAY_FONT,
                whiteSpace: "nowrap",
              }}
            >
              ASAHI 3D WORLD
            </div>

            {/* LEFT HERO COMMAND STACK */}
            <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{
                    padding: "3px 9px",
                    background: "#ff4655",
                    color: "#0f1923",
                    fontFamily: MONO_FONT,
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: "0.16em",
                  }}
                >
                  ASAHI // 3D
                </span>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontFamily: MONO_FONT,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.2em",
                    color: "#ff4655",
                    textTransform: "uppercase",
                  }}
                >
                  <Crosshair size={13} /> MAINT. FLOAT RMBP WORKSPACE
                </span>
              </div>

              <div>
                <h1
                  style={{
                    margin: 0,
                    fontSize: "clamp(64px, 7.8vw, 108px)",
                    fontWeight: 900,
                    lineHeight: 0.86,
                    letterSpacing: "-0.01em",
                    textTransform: "uppercase",
                    color: "#ece8e1",
                    fontFamily: DISPLAY_FONT,
                  }}
                >
                  REALISTIC 3D
                  <br />
                  <span style={{ color: "#ff4655" }}>MACHINE MODEL</span>
                </h1>
                <div
                  style={{
                    marginTop: 10,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <span style={{ width: 64, height: 3, background: "#ff4655" }} />
                  <span style={{ width: 12, height: 3, background: "#ece8e1" }} />
                  <span
                    style={{
                      fontFamily: MONO_FONT,
                      fontSize: 10,
                      letterSpacing: "0.2em",
                      color: "#768079",
                    }}
                  >
                    INDUSTRIAL EQUIPMENT SIMULATOR
                  </span>
                </div>
              </div>

              <div
                style={{
                  borderLeft: "3px solid #ff4655",
                  paddingLeft: 18,
                  fontSize: 14.5,
                  lineHeight: 1.65,
                  color: "#c4ccc7",
                  maxWidth: 560,
                }}
              >
                Welcome to the <strong style={{ color: "#ece8e1" }}>Realistic 3D Machine Model</strong> workspace.
                Select any engineering unit from the active machine roster, inspect live mechanical drivetrains and
                cutaways in real time, and deploy into the full interactive 3D inspection suite.
              </div>

              {/* Crisp 3-Column Spec Telemetry Bar */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(110px, 1fr))",
                  background: "rgba(15,25,35,0.72)",
                  border: "1px solid rgba(236,232,225,0.14)",
                  maxWidth: 540,
                }}
              >
                {[
                  { k: "FIDELITY // SCALE", v: "1:1 CAD TWIN" },
                  { k: "FLEET SLOTS", v: "01 READY / 04 MAX" },
                  { k: "WORKBENCH", v: "3D INSPECTION" },
                ].map((item, idx) => (
                  <div
                    key={item.k}
                    style={{
                      padding: "11px 14px",
                      borderRight: idx < 2 ? "1px solid rgba(236,232,225,0.12)" : "none",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: MONO_FONT,
                        fontSize: 9.5,
                        letterSpacing: "0.16em",
                        color: "#768079",
                        fontWeight: 700,
                      }}
                    >
                      {item.k}
                    </div>
                    <div
                      style={{
                        fontFamily: MONO_FONT,
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#ece8e1",
                        marginTop: 3,
                      }}
                    >
                      {item.v}
                    </div>
                  </div>
                ))}
              </div>

              {/* Iconic Valorant Skewed & Double-Bordered START Button */}
              <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 4 }}>
                <div
                  style={{
                    position: "relative",
                    padding: 5,
                    border: "1px solid rgba(255,70,85,0.75)",
                  }}
                >
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02, backgroundColor: "#ff5a67" }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setStage("select")}
                    style={{
                      cursor: "pointer",
                      minWidth: 256,
                      height: 56,
                      padding: "0 38px",
                      border: "none",
                      background: "#ff4655",
                      color: "#ece8e1",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 12,
                      fontFamily: DISPLAY_FONT,
                      fontSize: 22,
                      fontWeight: 800,
                      letterSpacing: "0.24em",
                      textTransform: "uppercase",
                      clipPath:
                        "polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)",
                      boxShadow: "0 12px 32px rgba(255, 70, 85, 0.35)",
                    }}
                  >
                    <Play size={16} fill="#ece8e1" /> START
                  </motion.button>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span
                    style={{
                      fontFamily: MONO_FONT,
                      fontSize: 10.5,
                      fontWeight: 700,
                      letterSpacing: "0.14em",
                      color: "#ece8e1",
                    }}
                  >
                    ENTER MACHINE SELECT
                  </span>
                  <span
                    style={{
                      fontFamily: MONO_FONT,
                      fontSize: 10,
                      letterSpacing: "0.1em",
                      color: "#768079",
                    }}
                  >
                    CHOOSE &amp; INSPECT LIVE 3D UNITS
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT CENTERPIECE: FULL-SHAPE ORBITING BLACK FERROFLUID (NO BOUNDARIES) */}
            <div
              style={{
                position: "relative",
                zIndex: 2,
                width: "100%",
                height: "100%",
                minHeight: 460,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "visible",
              }}
            >
              {/* Diffuse Ambient Red Backglow (no sharp perimeter) */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  width: 480,
                  height: 480,
                  background: "radial-gradient(circle, rgba(255,70,85,0.16) 0%, transparent 56%)",
                  pointerEvents: "none",
                }}
              />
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
        ) : (
          /* STAGE 2: STUNNING & ALIGNED VALORANT AGENT SELECT (LOCK IN BUTTON ON LEFT SIDE + LIVE 3D TEKA MODEL) */
          <motion.div
            key="select-stage"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            style={{
              flex: 1,
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <main
              className="teka-select-main"
              style={{
                position: "relative",
                zIndex: 5,
                flex: 1,
                minHeight: 0,
                maxWidth: 1400,
                width: "100%",
                margin: "0 auto",
                padding: "16px 28px 12px",
                display: "grid",
                gridTemplateColumns: "392px minmax(0, 1fr)",
                gap: 24,
                alignItems: "stretch",
              }}
            >
              {/* LEFT SIDE: ALIGNED VALORANT DOSSIER + SUBSYSTEMS + LOCK-IN BUTTON */}
              <AnimatePresence mode="wait">
                <motion.aside
                  key={selected.id}
                  className="teka-select-aside"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.16 }}
                  style={{
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: "20px 22px",
                    background: "linear-gradient(180deg, rgba(11,18,26,0.92), rgba(11,18,26,0.78))",
                    borderTop: "1px solid rgba(236,232,225,0.14)",
                    borderRight: "1px solid rgba(236,232,225,0.1)",
                    borderBottom: "1px solid rgba(236,232,225,0.14)",
                    borderLeft: "3px solid #ff4655",
                    clipPath: "polygon(0 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%)",
                  }}
                >
                  {/* Top Dossier Block */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 7,
                          fontFamily: MONO_FONT,
                          fontSize: 10.5,
                          fontWeight: 700,
                          letterSpacing: "0.18em",
                          color: "#ff4655",
                          textTransform: "uppercase",
                        }}
                      >
                        <Crosshair size={13} /> {selected.code} // {selected.role}
                      </span>
                      <span
                        style={{
                          fontFamily: MONO_FONT,
                          fontSize: 9.5,
                          fontWeight: 800,
                          letterSpacing: "0.12em",
                          padding: "2px 7px",
                          background: isReady ? "rgba(46,229,157,0.14)" : "rgba(236,232,225,0.08)",
                          color: isReady ? "#2ee59d" : "#8b978f",
                          border: isReady
                            ? "1px solid rgba(46,229,157,0.45)"
                            : "1px solid rgba(236,232,225,0.18)",
                        }}
                      >
                        {isReady ? "ONLINE" : "LOCKED"}
                      </span>
                    </div>

                    <div>
                      <h1
                        className="teka-select-title"
                        style={{
                          margin: 0,
                          fontSize: 52,
                          fontWeight: 900,
                          lineHeight: 0.9,
                          letterSpacing: "0.01em",
                          textTransform: "uppercase",
                          color: "#ece8e1",
                          fontFamily: DISPLAY_FONT,
                        }}
                      >
                        {selected.name}
                      </h1>
                      <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                        <span style={{ width: 44, height: 2.5, background: "#ff4655" }} />
                        <span style={{ width: 10, height: 2.5, background: "#ece8e1" }} />
                      </div>
                    </div>

                    <p
                      style={{
                        margin: 0,
                        fontSize: 12.5,
                        lineHeight: 1.55,
                        color: "#b7c0ba",
                      }}
                    >
                      {selected.summary}
                    </p>

                    {/* Aligned 3-Column Spec Readout */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, 1fr)",
                        background: "rgba(15,25,35,0.82)",
                        border: "1px solid rgba(236,232,225,0.14)",
                      }}
                    >
                      {selected.specs.map((sp, idx) => (
                        <div
                          key={sp.label}
                          style={{
                            padding: "9px 10px",
                            borderRight: idx < 2 ? "1px solid rgba(236,232,225,0.12)" : "none",
                          }}
                        >
                          <div
                            style={{
                              fontFamily: MONO_FONT,
                              fontSize: 9,
                              letterSpacing: "0.14em",
                              color: "#768079",
                              fontWeight: 700,
                            }}
                          >
                            {sp.label}
                          </div>
                          <div
                            style={{
                              fontSize: 13.5,
                              fontWeight: 800,
                              color: "#ece8e1",
                              marginTop: 2,
                              fontFamily: MONO_FONT,
                            }}
                          >
                            {sp.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Valorant [Q] [E] [C] [X] Subsystem Controls */}
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          marginBottom: 8,
                        }}
                      >
                        <span
                          style={{
                            fontFamily: MONO_FONT,
                            fontSize: 10,
                            letterSpacing: "0.16em",
                            color: "#8b978f",
                            fontWeight: 700,
                            textTransform: "uppercase",
                          }}
                        >
                          Subsystems // Inspect 3D
                        </span>
                        {isReady && (
                          <button
                            type="button"
                            onClick={handleResetCamera}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              padding: "2px 8px",
                              background: "transparent",
                              border: "1px solid rgba(236,232,225,0.24)",
                              color: "#ece8e1",
                              fontFamily: MONO_FONT,
                              fontSize: 9.5,
                              letterSpacing: "0.08em",
                              cursor: "pointer",
                            }}
                          >
                            <RotateCcw size={10} /> RESET [R]
                          </button>
                        )}
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                        {selected.abilities.map((ab, idx) => {
                          const active = idx === activeAbilityIdx;
                          return (
                            <button
                              key={ab.key}
                              type="button"
                              onClick={() => handleSelectAbility(idx)}
                              style={{
                                cursor: "pointer",
                                height: 56,
                                background: active ? "#ece8e1" : "rgba(21,32,44,0.88)",
                                color: active ? "#0f1923" : "#ece8e1",
                                border: active
                                  ? "1.5px solid #ece8e1"
                                  : "1px solid rgba(236,232,225,0.18)",
                                clipPath:
                                  "polygon(0 0, 100% 0, 100% calc(100% - 7px), calc(100% - 7px) 100%, 0 100%)",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 4,
                                transition: "all 0.14s ease",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: 9.5,
                                  fontWeight: 800,
                                  fontFamily: MONO_FONT,
                                  color: active ? "#ff4655" : "#8b978f",
                                }}
                              >
                                [{ab.key}]
                              </span>
                              <AbilityIcon kind={ab.icon} />
                            </button>
                          );
                        })}
                      </div>

                      <div
                        style={{
                          position: "relative",
                          marginTop: 8,
                          padding: "10px 12px",
                          minHeight: 72,
                          background: "rgba(15,25,35,0.92)",
                          border: "1px solid rgba(236,232,225,0.14)",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: 4,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 11.5,
                              fontWeight: 800,
                              letterSpacing: "0.08em",
                              color: "#ff4655",
                            }}
                          >
                            {activeAbility.name}
                          </span>
                          <span
                            style={{
                              fontSize: 10,
                              fontFamily: MONO_FONT,
                              color: "#8b978f",
                            }}
                          >
                            {activeAbility.spec}
                          </span>
                        </div>
                        <div style={{ fontSize: 11.5, color: "#c4ccc7", lineHeight: 1.42 }}>
                          {activeAbility.detail}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* LOCK IN BUTTON POSITIONED ON THE LEFT SIDE */}
                  <div style={{ paddingTop: 14 }}>
                    <div
                      style={{
                        padding: 4,
                        border: isReady
                          ? "1px solid rgba(255,70,85,0.78)"
                          : "1px solid rgba(236,232,225,0.2)",
                      }}
                    >
                      {isReady ? (
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.015, backgroundColor: "#ff5a67" }}
                          whileTap={{ scale: 0.985 }}
                          onClick={() => setStage("launched")}
                          style={{
                            cursor: "pointer",
                            width: "100%",
                            height: 48,
                            padding: "0 24px",
                            border: "none",
                            background: "#ff4655",
                            color: "#ece8e1",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 10,
                            fontFamily: DISPLAY_FONT,
                            fontSize: 20,
                            fontWeight: 800,
                            letterSpacing: "0.22em",
                            textTransform: "uppercase",
                            clipPath:
                              "polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)",
                            boxShadow: "0 10px 28px rgba(255,70,85,0.34)",
                          }}
                        >
                          LOCK IN // DEPLOY 3D
                        </motion.button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          style={{
                            cursor: "not-allowed",
                            width: "100%",
                            height: 48,
                            padding: "0 24px",
                            border: "none",
                            background: "#1c2733",
                            color: "#768079",
                            fontFamily: DISPLAY_FONT,
                            fontSize: 18,
                            fontWeight: 800,
                            letterSpacing: "0.18em",
                            textTransform: "uppercase",
                            clipPath:
                              "polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)",
                          }}
                        >
                          LOCKED // COMING SOON
                        </button>
                      )}
                    </div>
                  </div>
                </motion.aside>
              </AnimatePresence>

              {/* RIGHT / CENTER SEAMLESS 3D MODEL STAGE (PRE-LOADED LIVE 3D + HOLOGRAM WIREFRAMES FOR LOCKED SLOTS) */}
              <section
                className="teka-select-stage"
                style={{
                  position: "relative",
                  minHeight: 380,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                {/* Giant Stencil Background Title */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "clamp(90px, 12vw, 176px)",
                    fontWeight: 900,
                    letterSpacing: "0.04em",
                    color: "rgba(236,232,225,0.036)",
                    textTransform: "uppercase",
                    userSelect: "none",
                    pointerEvents: "none",
                    fontFamily: DISPLAY_FONT,
                    whiteSpace: "nowrap",
                    zIndex: 1,
                  }}
                >
                  {selected.shortName}
                </div>

                {/* PERSISTENT PRE-LOADED LIVE 3D STAGES HUD OVERLAY FOR READY UNITS (TEKA + ROTEX) */}
                {activePreviewCfg && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      zIndex: 6,
                      pointerEvents: "none",
                    }}
                  >
                    <ValorantCornerBrackets color="rgba(255,70,85,0.75)" />

                    {/* Top-Left Live 3D Model Telemetry Tag */}
                    <div
                      style={{
                        position: "absolute",
                        top: 14,
                        left: 16,
                        zIndex: 7,
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "6px 12px",
                        background: "rgba(10,16,23,0.84)",
                        borderLeft: "2.5px solid #ff4655",
                        borderTop: "1px solid rgba(236,232,225,0.12)",
                        borderRight: "1px solid rgba(236,232,225,0.12)",
                        borderBottom: "1px solid rgba(236,232,225,0.12)",
                        pointerEvents: "none",
                      }}
                    >
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          background: isActivePreviewReady ? "#2ee59d" : "#ff4655",
                          boxShadow: isActivePreviewReady ? "0 0 8px #2ee59d" : "0 0 8px #ff4655",
                        }}
                      />
                      <span
                        style={{
                          fontFamily: MONO_FONT,
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: "0.14em",
                          color: "#ece8e1",
                        }}
                      >
                        {isActivePreviewReady
                          ? "LIVE 3D MODEL // DRAG TO ORBIT · SCROLL TO ZOOM"
                          : `INITIALIZING 3D CAD SCENE // ${selected.shortName}...`}
                      </span>
                    </div>

                    {/* Top-Right Quick Cutaway & X-Ray Controls */}
                    <div
                      style={{
                        position: "absolute",
                        top: 14,
                        right: 16,
                        zIndex: 7,
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        padding: 4,
                        background: "rgba(10,16,23,0.88)",
                        border: "1px solid rgba(236,232,225,0.18)",
                        pointerEvents: "auto",
                      }}
                    >
                      {(
                        [
                          { id: "solid", label: "SOLID" },
                          activePreviewCfg.middleView,
                          { id: "xray", label: "X-RAY" },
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
                              padding: "5px 11px",
                              border: "none",
                              background: active ? "#ff4655" : "transparent",
                              color: active ? "#ece8e1" : "#9ba6a0",
                              fontFamily: MONO_FONT,
                              fontSize: 10,
                              fontWeight: 700,
                              letterSpacing: "0.1em",
                            }}
                          >
                            {mode.label}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={handleToggleExplode}
                        style={{
                          cursor: "pointer",
                          padding: "5px 11px",
                          border: "none",
                          borderLeft: "1px solid rgba(236,232,225,0.16)",
                          background: previewExplode ? "#ece8e1" : "transparent",
                          color: previewExplode ? "#0f1923" : "#9ba6a0",
                          fontFamily: MONO_FONT,
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: "0.1em",
                        }}
                      >
                        EXPLODE
                      </button>
                    </div>

                    {/* Subtle Edge Vignette Blending 3D Viewport Seamlessly Into Obsidian Backdrop */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        inset: 0,
                        boxShadow: "inset 0 0 56px 14px #0f1923",
                        pointerEvents: "none",
                        zIndex: 5,
                      }}
                    />

                    {/* Tactical Scan-Line Loader Until First 3D Frame Renders */}
                    <AnimatePresence>
                      {!isActivePreviewReady && (
                        <motion.div
                          initial={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.28 }}
                          style={{
                            position: "absolute",
                            inset: 0,
                            zIndex: 6,
                            background: "rgba(11,18,26,0.92)",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 12,
                            overflow: "hidden",
                            pointerEvents: "none",
                          }}
                        >
                          <div
                            style={{
                              position: "absolute",
                              left: 0,
                              right: 0,
                              height: "24%",
                              background:
                                "linear-gradient(180deg, transparent, rgba(255,70,85,0.16), transparent)",
                              animation: "tekaScanSweep 1.6s linear infinite",
                            }}
                          />
                          <Crosshair size={28} color="#ff4655" />
                          <span
                            style={{
                              fontFamily: MONO_FONT,
                              fontSize: 11,
                              fontWeight: 700,
                              letterSpacing: "0.2em",
                              color: "#ece8e1",
                            }}
                          >
                            SYNCING 3D CAD GEOMETRY // {selected.shortName}
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* PRE-MOUNTED LIVE 3D SHOWCASE IFRAMES FOR ZERO-LATENCY SLOT SWITCHING */}
                {Object.keys(MACHINE_PREVIEW_MAP).map((mId) => {
                  const visible = selected.id === mId;
                  return (
                    <iframe
                      key={mId}
                      ref={(el) => {
                        previewRefs.current[mId] = el;
                      }}
                      src={getMachineIframeUrl(mId, true)}
                      title={`${mId} Live 3D Showcase`}
                      onLoad={() => {
                        window.setTimeout(
                          () => setReadyMachines((prev) => ({ ...prev, [mId]: true })),
                          600
                        );
                      }}
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        border: "none",
                        display: "block",
                        background: "#0f1923",
                        zIndex: visible ? 3 : 0,
                        opacity: visible ? 1 : 0,
                        pointerEvents: visible ? "auto" : "none",
                        transition: "opacity 0.18s ease",
                      }}
                    />
                  );
                })}

                {/* HOLOGRAPHIC WIREFRAME CAD STAGE FOR LOCKED SLOTS 03-04 */}
                {!isReady && (
                  <div
                    style={{
                      position: "relative",
                      zIndex: 4,
                      width: "100%",
                      height: "100%",
                      border: "1px solid rgba(236,232,225,0.12)",
                      background: "rgba(11,18,26,0.72)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      padding: 16,
                    }}
                  >
                    <ValorantCornerBrackets color="rgba(236,232,225,0.28)" />
                    <LockedMachinePreview machineId={selected.id} />

                    <div
                      style={{
                        position: "relative",
                        zIndex: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "6px 12px",
                          background: "rgba(10,16,23,0.84)",
                          borderLeft: "2.5px solid #ff4655",
                          borderTop: "1px solid rgba(236,232,225,0.12)",
                          borderRight: "1px solid rgba(236,232,225,0.12)",
                          borderBottom: "1px solid rgba(236,232,225,0.12)",
                        }}
                      >
                        <Lock size={12} color="#ff4655" />
                        <span
                          style={{
                            fontFamily: MONO_FONT,
                            fontSize: 10,
                            fontWeight: 700,
                            letterSpacing: "0.14em",
                            color: "#ece8e1",
                          }}
                        >
                          WIREFRAME BLUEPRINT // {selected.code} RESERVED
                        </span>
                      </div>

                      <span
                        style={{
                          padding: "5px 10px",
                          background: "rgba(10,16,23,0.84)",
                          border: "1px solid rgba(236,232,225,0.16)",
                          fontFamily: MONO_FONT,
                          fontSize: 9.5,
                          letterSpacing: "0.14em",
                          color: "#8b978f",
                        }}
                      >
                        CAD TWIN IN PIPELINE
                      </span>
                    </div>

                    <div
                      style={{
                        position: "relative",
                        zIndex: 2,
                        alignSelf: "flex-start",
                        padding: "10px 14px",
                        background: "rgba(10,16,23,0.86)",
                        border: "1px solid rgba(236,232,225,0.14)",
                        maxWidth: 390,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: MONO_FONT,
                          fontSize: 10.5,
                          letterSpacing: "0.16em",
                          color: "#ff4655",
                          fontWeight: 700,
                          marginBottom: 4,
                        }}
                      >
                        MODEL LOCKED // IN DEVELOPMENT
                      </div>
                      <div style={{ fontSize: 12, color: "#b7c0ba", lineHeight: 1.45 }}>
                        Schematic CAD ghost active. Select{" "}
                        <strong style={{ color: "#ece8e1" }}>THZ 4500 A</strong> [1] or{" "}
                        <strong style={{ color: "#ece8e1" }}>ROTEX 2D-3D</strong> [2] to inspect live 3D assemblies or deploy.
                      </div>
                    </div>
                  </div>
                )}
              </section>
            </main>

            {/* ALIGNED BOTTOM MACHINE ROSTER DOCK */}
            <footer
              className="teka-roster-footer"
              style={{
                position: "relative",
                zIndex: 10,
                flexShrink: 0,
                padding: "10px 28px 16px",
                borderTop: "1px solid rgba(236,232,225,0.1)",
                background: "linear-gradient(180deg, rgba(11,18,26,0.82), rgba(8,13,19,0.98))",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                className="teka-roster-grid"
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, minmax(150px, 210px))",
                  gap: 12,
                  justifyContent: "center",
                }}
              >
                {MACHINES.map((machine) => {
                  const active = machine.id === selected.id;
                  const ready = machine.status === "ready";
                  return (
                    <button
                      key={machine.id}
                      className="teka-roster-card"
                      type="button"
                      onClick={() => handleSelectMachine(machine.id)}
                      style={{
                        position: "relative",
                        cursor: "pointer",
                        height: 68,
                        padding: "9px 13px",
                        textAlign: "left",
                        background: active
                          ? "linear-gradient(135deg, rgba(255,70,85,0.2), rgba(20,30,42,0.95))"
                          : "rgba(15,25,35,0.9)",
                        border: active
                          ? "1.5px solid #ff4655"
                          : "1px solid rgba(236,232,225,0.18)",
                        color: "#ece8e1",
                        clipPath:
                          "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        transition: "border-color 0.14s ease, background 0.14s ease",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 800,
                            fontFamily: MONO_FONT,
                            color: active ? "#ff4655" : "#768079",
                          }}
                        >
                          {machine.slot} //
                        </span>
                        {ready ? (
                          <span
                            style={{
                              fontFamily: MONO_FONT,
                              fontSize: 9.5,
                              fontWeight: 800,
                              letterSpacing: "0.08em",
                              color: "#2ee59d",
                            }}
                          >
                            READY
                          </span>
                        ) : (
                          <Lock size={11} color="#768079" />
                        )}
                      </div>

                      <div>
                        <div
                          style={{
                            fontFamily: DISPLAY_FONT,
                            fontSize: 18,
                            fontWeight: 800,
                            letterSpacing: "0.06em",
                            textTransform: "uppercase",
                            lineHeight: 1.02,
                            color: ready || active ? "#ece8e1" : "#8b978f",
                          }}
                        >
                          {machine.shortName}
                        </div>
                        <div
                          style={{
                            fontFamily: MONO_FONT,
                            fontSize: 9,
                            letterSpacing: "0.08em",
                            color: "#768079",
                            textTransform: "uppercase",
                            marginTop: 2,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {machine.role}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BOTTOM VALORANT TELEMETRY STATUS BAR (WELCOME STAGE ONLY) */}
      {stage === "welcome" && (
        <footer
          style={{
            position: "relative",
            zIndex: 10,
            height: 36,
            flexShrink: 0,
            padding: "0 28px",
            borderTop: "1px solid rgba(236,232,225,0.1)",
            background: "rgba(9,14,20,0.92)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontFamily: MONO_FONT,
            fontSize: 10,
            letterSpacing: "0.14em",
            color: "#768079",
          }}
        >
          <span>ASAHI PLANT DIGITAL TWIN // WORKSPACE v4.5</span>
          <span style={{ color: "#9ba6a0" }}>REALISTIC 3D EQUIPMENT TWIN · ONLINE</span>
          <span>PRESS [START] TO DEPLOY</span>
        </footer>
      )}
    </div>
  );
}
