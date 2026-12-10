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
    id: "cullet-crusher",
    slot: "02",
    name: "CULLET CRUSHER",
    shortName: "CRUSHER",
    code: "UNIT // 02",
    role: "MATERIAL REDUCTION",
    status: "locked",
    summary:
      "Upcoming realistic 3D machine model slot. Heavy jaw & rotor assembly with wear-liner inspection and lockout procedures.",
    specs: [
      { label: "THROUGHPUT", value: "24 T/H" },
      { label: "MOTOR", value: "75 kW" },
      { label: "STATUS", value: "IN QUEUE" },
    ],
    abilities: [
      {
        key: "Q",
        focusKey: "drive",
        name: "ROTOR DRIVE",
        spec: "75 kW Planned",
        detail: "Twin-flywheel V-belt drive and eccentric shaft housing.",
        icon: "drive",
      },
      {
        key: "E",
        focusKey: "gear",
        name: "JAW LINERS",
        spec: "Manganese Steel",
        detail: "Replaceable corrugated crushing plates and gap adjustment.",
        icon: "gear",
      },
      {
        key: "C",
        focusKey: "gate",
        name: "CHUTE FEED",
        spec: "Damped Hopper",
        detail: "Acoustic-lined feed throat with tramp-iron bypass.",
        icon: "gate",
      },
      {
        key: "X",
        focusKey: "safety",
        name: "JAM LOTO",
        spec: "Zero-Energy",
        detail: "Step-by-step mechanical lockout & clearing procedure.",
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

function getTekaIframeUrl(embedSelect = false): string {
  const query = embedSelect ? "?embed=select" : "";
  if (window.location.pathname.startsWith("/asahidatabank")) {
    return `/asahidatabank/teka/${query}`;
  }
  if (window.location.port === "5180") {
    return `${window.location.protocol}//${window.location.hostname}:5175/${query}`;
  }
  return `/teka/${query}`;
}

function AbilityIcon({ kind }: { kind: SubsystemAbility["icon"] }) {
  if (kind === "drive") return <Zap size={17} />;
  if (kind === "gear") return <Cog size={17} />;
  if (kind === "gate") return <Sliders size={17} />;
  return <ShieldAlert size={17} />;
}

function ValorantCornerBrackets({ color = "rgba(236,232,225,0.34)" }: { color?: string }) {
  const size = 10;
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
        }}
      />
    </>
  );
}

function ValorantTacticalReticle() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 460,
        padding: 26,
        background: "linear-gradient(155deg, rgba(22,34,46,0.92), rgba(11,18,26,0.96))",
        border: "1px solid rgba(236,232,225,0.16)",
        clipPath: "polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 22px 100%, 0 calc(100% - 22px))",
        boxShadow: "0 28px 70px rgba(0, 0, 0, 0.55)",
      }}
    >
      <ValorantCornerBrackets color="#ff4655" />

      {/* Top Briefing Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingBottom: 14,
          borderBottom: "1px solid rgba(236,232,225,0.12)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 8,
              height: 8,
              background: "#ff4655",
              transform: "rotate(45deg)",
              display: "inline-block",
            }}
          />
          <span
            style={{
              fontFamily: MONO_FONT,
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: "0.2em",
              color: "#ece8e1",
            }}
          >
            SYSTEM BRIEFING // 03
          </span>
        </div>
        <span
          style={{
            fontFamily: MONO_FONT,
            fontSize: 10,
            letterSpacing: "0.14em",
            color: "#2ee59d",
            fontWeight: 700,
          }}
        >
          WEBGL2 ONLINE
        </span>
      </div>

      {/* Geometric Valorant Azimuth Radar Graphic (Pure HUD — No Machine Image) */}
      <div
        style={{
          position: "relative",
          height: 170,
          margin: "16px 0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at center, rgba(255,70,85,0.14) 0%, rgba(15,25,35,0.6) 58%, transparent 75%)",
          border: "1px solid rgba(236,232,225,0.08)",
          overflow: "hidden",
        }}
      >
        <motion.svg
          viewBox="0 0 260 170"
          style={{ width: "100%", height: "100%" }}
          initial={{ opacity: 0.85 }}
          animate={{ opacity: [0.82, 1, 0.82] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Precision horizontal & vertical crosshairs */}
          <line x1="12" y1="85" x2="248" y2="85" stroke="rgba(236,232,225,0.14)" strokeWidth="1" />
          <line x1="130" y1="10" x2="130" y2="160" stroke="rgba(236,232,225,0.14)" strokeWidth="1" />

          {/* Concentric calibration rings */}
          <circle cx="130" cy="85" r="64" fill="none" stroke="rgba(236,232,225,0.16)" strokeWidth="1" strokeDasharray="3 5" />
          <circle cx="130" cy="85" r="46" fill="none" stroke="rgba(255,70,85,0.48)" strokeWidth="1.2" />
          <circle cx="130" cy="85" r="24" fill="none" stroke="rgba(236,232,225,0.22)" strokeWidth="1" />

          {/* Valorant V-chevron center emblem */}
          <polygon points="130,69 144,85 130,101 116,85" fill="rgba(255,70,85,0.2)" stroke="#ff4655" strokeWidth="1.5" />
          <circle cx="130" cy="85" r="3.2" fill="#ece8e1" />

          {/* Corner HUD coordinate callouts */}
          <text x="16" y="24" fill="#768079" fontSize="8.5" fontFamily="monospace" letterSpacing="1.5">
            AZM // 000°
          </text>
          <text x="192" y="24" fill="#ff4655" fontSize="8.5" fontFamily="monospace" letterSpacing="1.5">
            SCALE 1:1
          </text>
          <text x="16" y="156" fill="#768079" fontSize="8.5" fontFamily="monospace" letterSpacing="1.5">
            RENDER // PBR
          </text>
          <text x="184" y="156" fill="#ece8e1" fontSize="8.5" fontFamily="monospace" letterSpacing="1.5">
            LOCK // READY
          </text>
        </motion.svg>

        {/* Rotating outer targeting ring overlay */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          style={{
            position: "absolute",
            width: 128,
            height: 128,
            borderRadius: "50%",
            borderTop: "2px solid #ff4655",
            borderRight: "1px solid transparent",
            borderBottom: "2px solid rgba(236,232,225,0.35)",
            borderLeft: "1px solid transparent",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* 3 Clean Protocol Pillars */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[
          {
            idx: "01",
            title: "LIVE 3D MACHINE MODELS",
            desc: "Inspect real multi-part mechanical assemblies directly inside the browser.",
          },
          {
            idx: "02",
            title: "KINEMATIC CUTAWAYS",
            desc: "Open hoods, cycle discharge gates, explode subassemblies, and trace drives.",
          },
          {
            idx: "03",
            title: "MODULAR PLANT FLEET",
            desc: "Expandable multi-machine roster engineered for maintenance and safety checks.",
          },
        ].map((row) => (
          <div
            key={row.idx}
            style={{
              display: "grid",
              gridTemplateColumns: "34px 1fr",
              gap: 10,
              alignItems: "start",
              padding: "9px 11px",
              background: "rgba(15,25,35,0.78)",
              borderLeft: "2px solid #ff4655",
            }}
          >
            <span
              style={{
                fontFamily: MONO_FONT,
                fontSize: 11,
                fontWeight: 700,
                color: "#ff4655",
                paddingTop: 1,
              }}
            >
              {row.idx} //
            </span>
            <div>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 800,
                  letterSpacing: "0.1em",
                  color: "#ece8e1",
                }}
              >
                {row.title}
              </div>
              <div style={{ fontSize: 11.5, color: "#9ba6a0", marginTop: 2, lineHeight: 1.4 }}>
                {row.desc}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TekaMachineHub({ onBackPortal, onGoDatabank }: TekaMachineHubProps) {
  const [stage, setStage] = useState<"welcome" | "select" | "launched">("welcome");
  const [selectedId, setSelectedId] = useState<string>(MACHINES[0].id);
  const [activeAbilityIdx, setActiveAbilityIdx] = useState<number>(0);
  const [previewView, setPreviewView] = useState<"solid" | "open_hood" | "xray">("solid");
  const [previewExplode, setPreviewExplode] = useState<boolean>(false);

  const previewIframeRef = useRef<HTMLIFrameElement | null>(null);

  const selected = MACHINES.find((m) => m.id === selectedId) ?? MACHINES[0];
  const activeAbility = selected.abilities[activeAbilityIdx] ?? selected.abilities[0];
  const isReady = selected.status === "ready";

  const sendPreviewMessage = (payload: Record<string, unknown>) => {
    const win = previewIframeRef.current?.contentWindow;
    if (win) {
      win.postMessage(payload, "*");
    }
  };

  const handleSelectAbility = (idx: number) => {
    setActiveAbilityIdx(idx);
    if (selected.id === "teka-thz-4500a") {
      const ab = selected.abilities[idx];
      setPreviewView(ab.focusKey === "gear" ? "open_hood" : "solid");
      setPreviewExplode(false);
      sendPreviewMessage({ type: "teka-preview-focus", focus: ab.focusKey });
    }
  };

  const handlePreviewView = (view: "solid" | "open_hood" | "xray") => {
    setPreviewView(view);
    sendPreviewMessage({ type: "teka-preview-view", view });
  };

  const handleToggleExplode = () => {
    const next = !previewExplode;
    setPreviewExplode(next);
    sendPreviewMessage({ type: "teka-preview-explode", ratio: next ? 0.55 : 0 });
  };

  const handleResetCamera = () => {
    setPreviewView("solid");
    setPreviewExplode(false);
    setActiveAbilityIdx(0);
    sendPreviewMessage({ type: "teka-preview-focus", focus: "overview" });
  };

  // Support Valorant-style keyboard shortcuts Q / E / C / X while in Machine Select
  useEffect(() => {
    if (stage !== "select") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toUpperCase();
      const idx = selected.abilities.findIndex((a) => a.key === k);
      if (idx >= 0) {
        handleSelectAbility(idx);
      } else if (k === "R") {
        handleResetCamera();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, selected]);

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
          src={getTekaIframeUrl(false)}
          title="TEKA THZ 4500 A 3D Trainer"
          style={{ width: "100%", height: "100%", border: "none", display: "block" }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        height: "100vh",
        width: "100%",
        backgroundColor: "#0f1923",
        backgroundImage:
          "radial-gradient(circle at 68% 36%, rgba(30,48,66,0.58) 0%, rgba(15,25,35,0.94) 56%, #091017 100%), linear-gradient(rgba(236,232,225,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(236,232,225,0.03) 1px, transparent 1px)",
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
      {/* Valorant Architectural Geometric Diagonal Shards */}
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
          background: "linear-gradient(45deg, rgba(255,70,85,0.1), transparent 64%)",
          clipPath: "polygon(0 20%, 82% 0, 100% 80%, 18% 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 52,
          left: 0,
          right: 0,
          height: 1,
          background: "linear-gradient(90deg, transparent, rgba(255,70,85,0.45), transparent)",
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
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 28px",
          borderBottom: "1px solid rgba(236,232,225,0.14)",
          background: "rgba(11,18,26,0.92)",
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
        <div style={{ display: "flex", alignItems: "center", gap: 28, height: "100%" }}>
          <button
            type="button"
            onClick={() => setStage("welcome")}
            style={{
              height: "100%",
              padding: "0 6px",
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
              padding: "0 6px",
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
          01 / 0{MACHINES.length} ACTIVE
        </div>
      </header>

      <AnimatePresence mode="wait">
        {stage === "welcome" ? (
          /* STAGE 1: HIGH-CRAFT VALORANT LOBBY WELCOME SCREEN (NO MIXER IMAGE, NO QUIZ) */
          <motion.main
            key="welcome-stage"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24 }}
            style={{
              position: "relative",
              zIndex: 5,
              flex: 1,
              minHeight: 0,
              maxWidth: 1280,
              width: "100%",
              margin: "0 auto",
              padding: "20px 36px",
              display: "grid",
              gridTemplateColumns: "minmax(340px, 1.15fr) minmax(300px, 0.85fr)",
              gap: 44,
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
                fontSize: "clamp(110px, 17vw, 220px)",
                fontWeight: 900,
                letterSpacing: "0.05em",
                color: "rgba(236,232,225,0.032)",
                textTransform: "uppercase",
                userSelect: "none",
                pointerEvents: "none",
                fontFamily: DISPLAY_FONT,
                whiteSpace: "nowrap",
              }}
            >
              PROTOCOL // 3D
            </div>

            {/* LEFT HERO STACK */}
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
                  <Crosshair size={13} /> ENGINEERING WORKSPACE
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

            {/* RIGHT TACTICAL VALORANT HUD DOSSIER (NO MIXER IMAGE) */}
            <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "flex-end" }}>
              <ValorantTacticalReticle />
            </div>
          </motion.main>
        ) : (
          /* STAGE 2: VALORANT AGENT-SELECT WITH LIVE 3D TEKA MODEL INSIDE */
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
              style={{
                position: "relative",
                zIndex: 5,
                flex: 1,
                minHeight: 0,
                maxWidth: 1380,
                width: "100%",
                margin: "0 auto",
                padding: "12px 28px 6px",
                display: "grid",
                gridTemplateColumns: "minmax(310px, 370px) minmax(0, 1fr)",
                gap: 24,
                alignItems: "stretch",
              }}
            >
              {/* LEFT COLUMN: VALORANT AGENT-STYLE DOSSIER & SUBSYSTEM TRIGGERS */}
              <AnimatePresence mode="wait">
                <motion.section
                  key={selected.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.16 }}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    gap: 13,
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        fontFamily: MONO_FONT,
                        fontSize: 10.5,
                        fontWeight: 700,
                        letterSpacing: "0.2em",
                        color: "#ff4655",
                        textTransform: "uppercase",
                        marginBottom: 4,
                      }}
                    >
                      <Crosshair size={13} /> {selected.code} // {selected.role}
                    </div>

                    <h1
                      style={{
                        margin: 0,
                        fontSize: "clamp(42px, 4.6vw, 60px)",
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
                  </div>

                  <div
                    style={{
                      borderLeft: "2.5px solid #ff4655",
                      paddingLeft: 13,
                      fontSize: 13,
                      lineHeight: 1.5,
                      color: "#b7c0ba",
                    }}
                  >
                    {selected.summary}
                  </div>

                  {/* Telemetry Spec Strip */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      background: "rgba(11,18,26,0.72)",
                      borderTop: "1px solid rgba(236,232,225,0.14)",
                      borderBottom: "1px solid rgba(236,232,225,0.14)",
                    }}
                  >
                    {selected.specs.map((sp, idx) => (
                      <div
                        key={sp.label}
                        style={{
                          padding: "9px 10px",
                          borderRight: idx < 2 ? "1px solid rgba(236,232,225,0.1)" : "none",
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
                            fontSize: 14,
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

                  {/* Valorant [Q] [E] [C] [X] Subsystem Squares (Live 3D Focus!) */}
                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 7,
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
                        Subsystems // Click to Inspect 3D
                      </span>
                      {selected.id === "teka-thz-4500a" && (
                        <button
                          type="button"
                          onClick={handleResetCamera}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            padding: "2px 7px",
                            background: "transparent",
                            border: "1px solid rgba(236,232,225,0.22)",
                            color: "#ece8e1",
                            fontFamily: MONO_FONT,
                            fontSize: 9.5,
                            letterSpacing: "0.08em",
                            cursor: "pointer",
                          }}
                        >
                          <RotateCcw size={10} /> RESET VIEW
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
                              padding: "9px 6px",
                              background: active ? "#ece8e1" : "rgba(18,28,38,0.86)",
                              color: active ? "#0f1923" : "#ece8e1",
                              border: active
                                ? "1.5px solid #ece8e1"
                                : "1px solid rgba(236,232,225,0.2)",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              gap: 5,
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
                        marginTop: 9,
                        padding: "10px 13px",
                        background: "rgba(11,18,26,0.9)",
                        border: "1px solid rgba(236,232,225,0.16)",
                      }}
                    >
                      <ValorantCornerBrackets color="rgba(255,70,85,0.45)" />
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
                            fontSize: 12,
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
                      <div style={{ fontSize: 12, color: "#c4ccc7", lineHeight: 1.45 }}>
                        {activeAbility.detail}
                      </div>
                    </div>
                  </div>
                </motion.section>
              </AnimatePresence>

              {/* CENTER STAGE: REAL 3D MODEL SHOWCASE FROM TEKA 3D APP */}
              <section
                style={{
                  position: "relative",
                  minHeight: 340,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                {/* Giant Background Valorant Stencil Watermark */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "clamp(78px, 11vw, 154px)",
                    fontWeight: 900,
                    letterSpacing: "0.04em",
                    color: "rgba(236,232,225,0.038)",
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

                {selected.id === "teka-thz-4500a" ? (
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "100%",
                      minHeight: 340,
                      zIndex: 2,
                      border: "1px solid rgba(236,232,225,0.12)",
                      background: "#0f1923",
                    }}
                  >
                    <ValorantCornerBrackets color="#ff4655" />

                    {/* Top-Left Live 3D Indicator */}
                    <div
                      style={{
                        position: "absolute",
                        top: 12,
                        left: 14,
                        zIndex: 6,
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "5px 10px",
                        background: "rgba(11,18,26,0.82)",
                        border: "1px solid rgba(255,70,85,0.45)",
                        pointerEvents: "none",
                      }}
                    >
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          background: "#ff4655",
                          boxShadow: "0 0 8px #ff4655",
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
                        LIVE 3D MODEL // DRAG TO ORBIT · SCROLL TO ZOOM
                      </span>
                    </div>

                    {/* Top-Right Quick Cutaway & X-Ray Stage Controls */}
                    <div
                      style={{
                        position: "absolute",
                        top: 12,
                        right: 14,
                        zIndex: 6,
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        padding: 3,
                        background: "rgba(11,18,26,0.86)",
                        border: "1px solid rgba(236,232,225,0.18)",
                      }}
                    >
                      {(
                        [
                          { id: "solid", label: "SOLID" },
                          { id: "open_hood", label: "OPEN HOOD" },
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
                              padding: "4px 9px",
                              border: "none",
                              background: active ? "#ff4655" : "transparent",
                              color: active ? "#ece8e1" : "#9ba6a0",
                              fontFamily: MONO_FONT,
                              fontSize: 10,
                              fontWeight: 700,
                              letterSpacing: "0.08em",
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
                          padding: "4px 9px",
                          border: "none",
                          borderLeft: "1px solid rgba(236,232,225,0.14)",
                          background: previewExplode ? "#ece8e1" : "transparent",
                          color: previewExplode ? "#0f1923" : "#9ba6a0",
                          fontFamily: MONO_FONT,
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: "0.08em",
                        }}
                      >
                        EXPLODE
                      </button>
                    </div>

                    {/* REAL THREE.JS TEKA THZ 4500 A 3D SCENE */}
                    <iframe
                      ref={previewIframeRef}
                      src={getTekaIframeUrl(true)}
                      title="TEKA THZ 4500 A Live 3D Showcase"
                      style={{
                        width: "100%",
                        height: "100%",
                        border: "none",
                        display: "block",
                        background: "#0f1923",
                      }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      position: "relative",
                      zIndex: 2,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 14,
                      padding: "48px 32px",
                      border: "1px solid rgba(236,232,225,0.14)",
                      background: "rgba(11,18,26,0.74)",
                      width: "100%",
                      height: "100%",
                    }}
                  >
                    <ValorantCornerBrackets color="rgba(236,232,225,0.28)" />
                    <div
                      style={{
                        width: 96,
                        height: 96,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "1px solid rgba(236,232,225,0.28)",
                        background: "rgba(15,25,35,0.85)",
                        clipPath:
                          "polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)",
                        color: "#ece8e1",
                      }}
                    >
                      <Lock size={32} strokeWidth={1.6} />
                    </div>
                    <div
                      style={{
                        fontFamily: MONO_FONT,
                        fontSize: 12,
                        letterSpacing: "0.2em",
                        color: "#ff4655",
                        fontWeight: 700,
                      }}
                    >
                      MODEL LOCKED // IN DEVELOPMENT
                    </div>
                    <div style={{ fontSize: 12.5, color: "#8b978f", textAlign: "center", maxWidth: 340 }}>
                      Reserved slot for upcoming realistic 3D CAD twin. Select{" "}
                      <strong style={{ color: "#ece8e1" }}>THZ 4500 A</strong> below to inspect and deploy.
                    </div>
                  </div>
                )}
              </section>
            </main>

            {/* BOTTOM VALORANT LOCK-IN CTA & 4-SLOT MACHINE ROSTER STRIP */}
            <footer
              style={{
                position: "relative",
                zIndex: 10,
                flexShrink: 0,
                padding: "8px 28px 16px",
                background: "linear-gradient(180deg, transparent, rgba(8,13,19,0.97) 36%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 11,
              }}
            >
              <div
                style={{
                  padding: 4,
                  border: isReady
                    ? "1px solid rgba(255,70,85,0.72)"
                    : "1px solid rgba(236,232,225,0.18)",
                }}
              >
                {isReady ? (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02, backgroundColor: "#ff5a67" }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setStage("launched")}
                    style={{
                      cursor: "pointer",
                      minWidth: 260,
                      height: 44,
                      padding: "0 36px",
                      border: "none",
                      background: "#ff4655",
                      color: "#ece8e1",
                      fontFamily: DISPLAY_FONT,
                      fontSize: 19,
                      fontWeight: 800,
                      letterSpacing: "0.22em",
                      textTransform: "uppercase",
                      clipPath:
                        "polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)",
                      boxShadow: "0 8px 26px rgba(255,70,85,0.35)",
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
                      minWidth: 260,
                      height: 44,
                      padding: "0 36px",
                      border: "none",
                      background: "#1c2733",
                      color: "#768079",
                      fontFamily: DISPLAY_FONT,
                      fontSize: 17,
                      fontWeight: 800,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      clipPath:
                        "polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)",
                    }}
                  >
                    LOCKED // COMING SOON
                  </button>
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  flexWrap: "wrap",
                  gap: 10,
                  maxWidth: 1040,
                  width: "100%",
                }}
              >
                {MACHINES.map((machine) => {
                  const active = machine.id === selected.id;
                  const ready = machine.status === "ready";
                  return (
                    <button
                      key={machine.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(machine.id);
                        setActiveAbilityIdx(0);
                      }}
                      style={{
                        position: "relative",
                        cursor: "pointer",
                        width: 185,
                        padding: "9px 12px",
                        textAlign: "left",
                        background: active
                          ? "rgba(255,70,85,0.16)"
                          : "rgba(15,25,35,0.9)",
                        border: active
                          ? "1.5px solid #ff4655"
                          : "1px solid rgba(236,232,225,0.18)",
                        color: "#ece8e1",
                        clipPath:
                          "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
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

                      <div
                        style={{
                          fontFamily: DISPLAY_FONT,
                          fontSize: 18,
                          fontWeight: 800,
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          lineHeight: 1.05,
                          color: ready || active ? "#ece8e1" : "#8b978f",
                        }}
                      >
                        {machine.shortName}
                      </div>

                      <div
                        style={{
                          fontFamily: MONO_FONT,
                          fontSize: 9.5,
                          letterSpacing: "0.08em",
                          color: "#768079",
                          textTransform: "uppercase",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {machine.role}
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
