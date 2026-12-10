import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Cog,
  Crosshair,
  LayoutGrid,
  Lock,
  ShieldAlert,
  Sliders,
  Zap,
} from "lucide-react";

interface SubsystemAbility {
  key: string;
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
        name: "110 kW DRIVE",
        spec: "400V / 50Hz",
        detail: "Top-mounted electric motor & V-belt power transmission assembly.",
        icon: "drive",
      },
      {
        key: "E",
        name: "PLANETARY GEAR",
        spec: "Bevel-Planetary",
        detail: "Counter-rotating mixing stars with outer wall scraper blades.",
        icon: "gear",
      },
      {
        key: "C",
        name: "HYDRAULIC GATE",
        spec: "Bottom Discharge",
        detail: "Actuated discharge chute with open/close cylinder kinematics.",
        icon: "gate",
      },
      {
        key: "X",
        name: "INTERLOCKS",
        spec: "LOTO + Quiz",
        detail: "Hood safety switches, emergency stop logic, and operator quiz.",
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
        name: "ROTOR DRIVE",
        spec: "75 kW Planned",
        detail: "Twin-flywheel V-belt drive and eccentric shaft housing.",
        icon: "drive",
      },
      {
        key: "E",
        name: "JAW LINERS",
        spec: "Manganese Steel",
        detail: "Replaceable corrugated crushing plates and gap adjustment.",
        icon: "gear",
      },
      {
        key: "C",
        name: "CHUTE FEED",
        spec: "Damped Hopper",
        detail: "Acoustic-lined feed throat with tramp-iron bypass.",
        icon: "gate",
      },
      {
        key: "X",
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
        name: "LOAD CELLS",
        spec: "4-Point Shear",
        detail: "Corner-mounted tension/compression weighing transducers.",
        icon: "drive",
      },
      {
        key: "E",
        name: "VIBRATOR",
        spec: "Pneumatic",
        detail: "Wall-mounted flow aid for bridging prevention.",
        icon: "gear",
      },
      {
        key: "C",
        name: "BUTTERFLY VALVE",
        spec: "Actuated Gate",
        detail: "Pneumatic rotary actuator with limit-switch feedback.",
        icon: "gate",
      },
      {
        key: "X",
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
        name: "HEAD DRIVE",
        spec: "30 kW Geared",
        detail: "Shaft-mounted helical bevel reducer with backstop.",
        icon: "drive",
      },
      {
        key: "E",
        name: "IDLER FRAMES",
        spec: "35° Trough",
        detail: "Impact & carrying rollers with belt tracking alignment.",
        icon: "gear",
      },
      {
        key: "C",
        name: "TAKE-UP",
        spec: "Screw Tension",
        detail: "Tail pulley tensioning frame and primary belt scraper.",
        icon: "gate",
      },
      {
        key: "X",
        name: "PULL-CORD",
        spec: "E-Stop Line",
        detail: "Full-length emergency trip wire & misalignment switches.",
        icon: "safety",
      },
    ],
  },
];

interface TekaMachineHubProps {
  onBackPortal: () => void;
  onGoDatabank: () => void;
}

function getTekaIframeUrl(): string {
  if (window.location.pathname.startsWith("/asahidatabank")) {
    return "/asahidatabank/teka/";
  }
  if (window.location.port === "5180") {
    return `${window.location.protocol}//${window.location.hostname}:5175/`;
  }
  return "/teka/";
}

function AbilityIcon({ kind }: { kind: SubsystemAbility["icon"] }) {
  if (kind === "drive") return <Zap size={18} />;
  if (kind === "gear") return <Cog size={18} />;
  if (kind === "gate") return <Sliders size={18} />;
  return <ShieldAlert size={18} />;
}

function MachineCenterRender({ machine }: { machine: MachineModelSpec }) {
  if (machine.id === "teka-thz-4500a") {
    return (
      <svg
        viewBox="0 0 420 270"
        style={{
          width: "min(440px, 100%)",
          height: "auto",
          filter: "drop-shadow(0 26px 38px rgba(0, 0, 0, 0.78))",
        }}
      >
        <defs>
          <linearGradient id="valPanBody" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="#1c2733" />
            <stop offset="50%" stopColor="#2c3a49" />
            <stop offset="100%" stopColor="#121a23" />
          </linearGradient>
          <linearGradient id="valRedAccent" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff4655" />
            <stop offset="100%" stopColor="#b82432" />
          </linearGradient>
        </defs>

        <ellipse cx="210" cy="238" rx="145" ry="20" fill="rgba(0,0,0,0.58)" />
        <ellipse
          cx="210"
          cy="236"
          rx="158"
          ry="22"
          fill="none"
          stroke="rgba(255,70,85,0.42)"
          strokeWidth="1.2"
          strokeDasharray="8 6"
        />

        <path
          d="M96 178 L86 232 M148 192 L144 238 M272 192 L276 238 M324 178 L334 232"
          stroke="#4b5866"
          strokeWidth="9"
          strokeLinecap="square"
        />
        <path
          d="M96 178 L86 232 M148 192 L144 238 M272 192 L276 238 M324 178 L334 232"
          stroke="#ece8e1"
          strokeWidth="1"
          opacity="0.3"
        />

        <polygon
          points="186,196 234,196 244,228 176,228"
          fill="#101822"
          stroke="#ff4655"
          strokeWidth="1.8"
        />

        <ellipse cx="210" cy="172" rx="126" ry="34" fill="#131c26" stroke="#ff4655" strokeWidth="1.8" />
        <path
          d="M84 106 L84 172 A126 34 0 0 0 336 172 L336 106 Z"
          fill="url(#valPanBody)"
          stroke="#768079"
          strokeWidth="1.5"
        />
        <path d="M84 148 A126 34 0 0 0 336 148" fill="none" stroke="#ff4655" strokeWidth="3" />
        <ellipse cx="210" cy="106" rx="126" ry="34" fill="#232f3d" stroke="#ece8e1" strokeWidth="1.6" />
        <ellipse cx="210" cy="106" rx="98" ry="24" fill="#141d27" stroke="rgba(236,232,225,0.25)" strokeWidth="1" />

        <polygon
          points="242,116 286,112 296,126 250,130"
          fill="#1b2530"
          stroke="#ff4655"
          strokeWidth="1.4"
        />

        <path
          d="M158 64 L158 102 A52 15 0 0 0 262 102 L262 64 Z"
          fill="#2d3b4a"
          stroke="#ece8e1"
          strokeWidth="1.4"
        />
        <ellipse cx="210" cy="64" rx="52" ry="15" fill="#3b4b5c" stroke="#ece8e1" strokeWidth="1.4" />

        <rect x="184" y="18" width="52" height="40" fill="url(#valRedAccent)" stroke="#ece8e1" strokeWidth="1.5" />
        <line x1="194" y1="24" x2="194" y2="52" stroke="#0f1923" strokeWidth="2.5" />
        <line x1="204" y1="24" x2="204" y2="52" stroke="#0f1923" strokeWidth="2.5" />
        <line x1="216" y1="24" x2="216" y2="52" stroke="#0f1923" strokeWidth="2.5" />
        <line x1="226" y1="24" x2="226" y2="52" stroke="#0f1923" strokeWidth="2.5" />

        <g stroke="#ece8e1" strokeWidth="1" opacity="0.72">
          <line x1="236" y1="30" x2="292" y2="30" />
          <circle cx="295" cy="30" r="2.5" fill="#ff4655" stroke="none" />
          <text
            x="304"
            y="34"
            fill="#ece8e1"
            stroke="none"
            fontSize="10"
            fontFamily="ui-monospace, monospace"
            letterSpacing="1"
          >
            110 KW DRIVE
          </text>

          <line x1="336" y1="138" x2="366" y2="138" />
          <circle cx="369" cy="138" r="2.5" fill="#ff4655" stroke="none" />
          <text
            x="342"
            y="154"
            fill="#ece8e1"
            stroke="none"
            fontSize="10"
            fontFamily="ui-monospace, monospace"
            letterSpacing="1"
          >
            4,500 L PAN
          </text>
        </g>
      </svg>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        padding: "42px 24px",
        opacity: 0.78,
      }}
    >
      <div
        style={{
          width: 96,
          height: 96,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "1px solid rgba(236,232,225,0.28)",
          background: "rgba(15,25,35,0.72)",
          clipPath: "polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)",
          color: "#ece8e1",
        }}
      >
        <Lock size={32} strokeWidth={1.6} />
      </div>
      <div
        style={{
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 12,
          letterSpacing: "0.2em",
          color: "#ff4655",
          fontWeight: 700,
        }}
      >
        MODEL LOCKED // IN DEVELOPMENT
      </div>
      <div style={{ fontSize: 12.5, color: "#8b978f", textAlign: "center", maxWidth: 320 }}>
        Reserved slot for future realistic 3D CAD twin. Select{" "}
        <strong style={{ color: "#ece8e1" }}>THZ 4500 A</strong> below to deploy.
      </div>
    </div>
  );
}

export function TekaMachineHub({ onBackPortal, onGoDatabank }: TekaMachineHubProps) {
  const [stage, setStage] = useState<"welcome" | "select" | "launched">("welcome");
  const [selectedId, setSelectedId] = useState<string>(MACHINES[0].id);
  const [activeAbilityIdx, setActiveAbilityIdx] = useState<number>(0);

  const selected = MACHINES.find((m) => m.id === selectedId) ?? MACHINES[0];
  const activeAbility = selected.abilities[activeAbilityIdx] ?? selected.abilities[0];
  const isReady = selected.status === "ready";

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
          src={getTekaIframeUrl()}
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
        width: "100%",
        backgroundColor: "#0f1923",
        backgroundImage:
          "linear-gradient(rgba(236,232,225,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(236,232,225,0.03) 1px, transparent 1px)",
        backgroundSize: "64px 64px",
        color: "#ece8e1",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden",
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      }}
    >
      {/* Valorant Diagonal Slash Background Accent */}
      <div
        style={{
          position: "absolute",
          top: -140,
          right: -90,
          width: 520,
          height: 520,
          background: "linear-gradient(135deg, rgba(255,70,85,0.18), transparent 64%)",
          transform: "rotate(-18deg)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -160,
          left: -120,
          width: 440,
          height: 440,
          background: "linear-gradient(45deg, rgba(255,70,85,0.09), transparent 65%)",
          transform: "rotate(16deg)",
          pointerEvents: "none",
        }}
      />

      {/* TOP VALORANT NAVIGATION BAR */}
      <header
        style={{
          position: "relative",
          zIndex: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 28px",
          borderBottom: "1px solid rgba(236,232,225,0.12)",
          background: "rgba(15,25,35,0.92)",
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
                height: 32,
                padding: "0 14px",
                background: "rgba(255,70,85,0.14)",
                border: "1px solid #ff4655",
                color: "#ece8e1",
                fontSize: 11.5,
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              <ArrowLeft size={13} /> Welcome
            </button>
          )}
          <button
            type="button"
            onClick={onBackPortal}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              height: 32,
              padding: "0 14px",
              background: "transparent",
              border: "1px solid rgba(236,232,225,0.24)",
              color: "#ece8e1",
              fontSize: 11.5,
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
              height: 32,
              padding: "0 14px",
              background: "#1c2733",
              border: "1px solid rgba(236,232,225,0.16)",
              color: "#ece8e1",
              fontSize: 11.5,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Data Bank
          </button>
        </div>

        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontSize: 10,
              letterSpacing: "0.26em",
              color: "#ff4655",
              fontWeight: 800,
              textTransform: "uppercase",
            }}
          >
            {stage === "welcome"
              ? "ASAHI 3D WORKSPACE // LOBBY"
              : "ASAHI 3D WORKSPACE // MACHINE SELECT"}
          </div>
          <div
            style={{
              fontSize: 14,
              fontWeight: 800,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#ece8e1",
              marginTop: 2,
            }}
          >
            REALISTIC 3D MACHINE MODEL
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 11,
            letterSpacing: "0.12em",
            color: "#8b978f",
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              background: "#2ee59d",
              display: "inline-block",
            }}
          />
          1 / {MACHINES.length} MODELS READY
        </div>
      </header>

      {/* STAGE 1: VALORANT WELCOME / LOBBY PAGE */}
      <AnimatePresence mode="wait">
        {stage === "welcome" ? (
          <motion.main
            key="welcome-stage"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24 }}
            style={{
              position: "relative",
              zIndex: 5,
              flex: 1,
              maxWidth: 1320,
              width: "100%",
              margin: "0 auto",
              padding: "28px 36px",
              display: "grid",
              gridTemplateColumns: "minmax(340px, 560px) minmax(0, 1fr)",
              gap: 32,
              alignItems: "center",
            }}
          >
            {/* Giant Faint Watermark */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "clamp(84px, 14vw, 180px)",
                fontWeight: 900,
                letterSpacing: "0.06em",
                color: "rgba(236,232,225,0.03)",
                textTransform: "uppercase",
                userSelect: "none",
                pointerEvents: "none",
                fontFamily: "'DIN Condensed', 'Bahnschrift', 'Impact', sans-serif",
                whiteSpace: "nowrap",
              }}
            >
              ASAHI 3D
            </div>

            {/* Left Welcome Editorial + START CTA */}
            <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", gap: 20 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 11.5,
                  fontWeight: 800,
                  letterSpacing: "0.24em",
                  color: "#ff4655",
                  textTransform: "uppercase",
                }}
              >
                <Crosshair size={14} /> ASAHI ENGINEERING // PROTOCOL 3D
              </div>

              <h1
                style={{
                  margin: 0,
                  fontSize: "clamp(46px, 5.6vw, 76px)",
                  fontWeight: 900,
                  lineHeight: 0.92,
                  letterSpacing: "-0.02em",
                  textTransform: "uppercase",
                  color: "#ece8e1",
                  fontFamily: "'DIN Condensed', 'Bahnschrift', 'Impact', 'Inter', sans-serif",
                }}
              >
                REALISTIC 3D
                <br />
                <span style={{ color: "#ff4655" }}>MACHINE MODEL</span>
              </h1>

              <div
                style={{
                  borderLeft: "3px solid #ff4655",
                  paddingLeft: 16,
                  fontSize: 14.5,
                  lineHeight: 1.65,
                  color: "#c4ccc7",
                  maxWidth: 500,
                }}
              >
                Welcome to the <strong style={{ color: "#ece8e1" }}>Realistic 3D Machine Model</strong> workspace.
                Explore true-to-scale industrial equipment twins, inspect internal mechanical assemblies, test safety interlocks, and train across multiple plant machines.
              </div>

              {/* Tactical Spec Pills */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(100px, 1fr))",
                  borderTop: "1px solid rgba(236,232,225,0.14)",
                  borderBottom: "1px solid rgba(236,232,225,0.14)",
                  maxWidth: 480,
                }}
              >
                {[
                  { k: "SCALE", v: "1:1 CAD TWIN" },
                  { k: "MACHINES", v: "1 ACTIVE / 4 SLOTS" },
                  { k: "MODE", v: "3D + TEAM QUIZ" },
                ].map((item, idx) => (
                  <div
                    key={item.k}
                    style={{
                      padding: "11px 10px 11px 0",
                      paddingLeft: idx > 0 ? 12 : 0,
                      borderRight: idx < 2 ? "1px solid rgba(236,232,225,0.1)" : "none",
                    }}
                  >
                    <div style={{ fontSize: 9.5, letterSpacing: "0.16em", color: "#768079", fontWeight: 700 }}>
                      {item.k}
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 800,
                        color: "#ece8e1",
                        marginTop: 2,
                        fontFamily: "ui-monospace, monospace",
                      }}
                    >
                      {item.v}
                    </div>
                  </div>
                ))}
              </div>

              {/* Iconic Valorant Double-Bordered START Button */}
              <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 4 }}>
                <div
                  style={{
                    padding: 4,
                    border: "1px solid rgba(255,70,85,0.7)",
                  }}
                >
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setStage("select")}
                    style={{
                      cursor: "pointer",
                      minWidth: 230,
                      height: 52,
                      padding: "0 38px",
                      border: "none",
                      background: "#ff4655",
                      color: "#ece8e1",
                      fontSize: 16,
                      fontWeight: 900,
                      letterSpacing: "0.24em",
                      textTransform: "uppercase",
                      clipPath:
                        "polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)",
                    }}
                  >
                    START
                  </motion.button>
                </div>

                <span
                  style={{
                    fontFamily: "ui-monospace, monospace",
                    fontSize: 11,
                    letterSpacing: "0.12em",
                    color: "#8b978f",
                  }}
                >
                  PRESS START TO CHOOSE MACHINE
                </span>
              </div>
            </div>

            {/* Right Key Visual: Hero Machine Preview */}
            <div
              style={{
                position: "relative",
                zIndex: 2,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <MachineCenterRender machine={MACHINES[0]} />
              <div
                style={{
                  marginTop: 10,
                  fontFamily: "ui-monospace, monospace",
                  fontSize: 11,
                  letterSpacing: "0.18em",
                  color: "#768079",
                }}
              >
                FEATURED TWIN // TEKA THZ 4500 A
              </div>
            </div>
          </motion.main>
        ) : (
          /* STAGE 2: VALORANT AGENT-SELECT STYLE MACHINE SELECTION */
          <motion.div
            key="select-stage"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            style={{
              flex: 1,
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
                maxWidth: 1340,
                width: "100%",
                margin: "0 auto",
                padding: "18px 28px 10px",
                display: "grid",
                gridTemplateColumns: "minmax(300px, 410px) minmax(0, 1fr)",
                gap: 28,
                alignItems: "center",
              }}
            >
              {/* LEFT COLUMN: MACHINE DOSSIER & SUBSYSTEM ABILITIES */}
              <AnimatePresence mode="wait">
                <motion.section
                  key={selected.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.18 }}
                  style={{ display: "flex", flexDirection: "column", gap: 15 }}
                >
                  <div>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        fontSize: 11,
                        fontWeight: 800,
                        letterSpacing: "0.22em",
                        color: "#ff4655",
                        textTransform: "uppercase",
                        marginBottom: 6,
                      }}
                    >
                      <Crosshair size={13} /> {selected.code} // {selected.role}
                    </div>

                    <h1
                      style={{
                        margin: 0,
                        fontSize: "clamp(34px, 4.2vw, 52px)",
                        fontWeight: 900,
                        lineHeight: 0.96,
                        letterSpacing: "-0.02em",
                        textTransform: "uppercase",
                        color: "#ece8e1",
                        fontFamily: "'DIN Condensed', 'Bahnschrift', 'Impact', 'Inter', sans-serif",
                      }}
                    >
                      {selected.name}
                    </h1>
                  </div>

                  <div
                    style={{
                      borderLeft: "2px solid #ff4655",
                      paddingLeft: 14,
                      fontSize: 13.5,
                      lineHeight: 1.55,
                      color: "#b7c0ba",
                    }}
                  >
                    {selected.summary}
                  </div>

                  {/* Spec Strip */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      borderTop: "1px solid rgba(236,232,225,0.14)",
                      borderBottom: "1px solid rgba(236,232,225,0.14)",
                    }}
                  >
                    {selected.specs.map((sp, idx) => (
                      <div
                        key={sp.label}
                        style={{
                          padding: "10px 10px 10px 0",
                          borderRight: idx < 2 ? "1px solid rgba(236,232,225,0.1)" : "none",
                          paddingLeft: idx > 0 ? 12 : 0,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 9.5,
                            letterSpacing: "0.16em",
                            color: "#768079",
                            fontWeight: 700,
                          }}
                        >
                          {sp.label}
                        </div>
                        <div
                          style={{
                            fontSize: 15,
                            fontWeight: 800,
                            color: "#ece8e1",
                            marginTop: 2,
                            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                          }}
                        >
                          {sp.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Valorant-Style 4 Ability / Subsystem Squares */}
                  <div>
                    <div
                      style={{
                        fontSize: 10,
                        letterSpacing: "0.18em",
                        color: "#768079",
                        fontWeight: 800,
                        marginBottom: 8,
                        textTransform: "uppercase",
                      }}
                    >
                      Machine Subsystems // Inspect
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                      {selected.abilities.map((ab, idx) => {
                        const active = idx === activeAbilityIdx;
                        return (
                          <button
                            key={ab.key}
                            type="button"
                            onClick={() => setActiveAbilityIdx(idx)}
                            style={{
                              cursor: "pointer",
                              padding: "10px 6px",
                              background: active ? "#ece8e1" : "rgba(255,255,255,0.03)",
                              color: active ? "#0f1923" : "#ece8e1",
                              border: active
                                ? "1px solid #ece8e1"
                                : "1px solid rgba(236,232,225,0.18)",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              gap: 6,
                              transition: "all 0.14s ease",
                            }}
                          >
                            <span
                              style={{
                                fontSize: 9.5,
                                fontWeight: 800,
                                fontFamily: "ui-monospace, monospace",
                                opacity: active ? 0.75 : 0.55,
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
                        marginTop: 10,
                        padding: "11px 13px",
                        background: "rgba(17, 25, 35, 0.9)",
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
                        <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", color: "#ff4655" }}>
                          {activeAbility.name}
                        </span>
                        <span
                          style={{
                            fontSize: 10.5,
                            fontFamily: "ui-monospace, monospace",
                            color: "#8b978f",
                          }}
                        >
                          {activeAbility.spec}
                        </span>
                      </div>
                      <div style={{ fontSize: 12.5, color: "#c4ccc7", lineHeight: 1.45 }}>
                        {activeAbility.detail}
                      </div>
                    </div>
                  </div>
                </motion.section>
              </AnimatePresence>

              {/* CENTER STAGE: GIANT WATERMARK + 3D SCHEMATIC */}
              <section
                style={{
                  position: "relative",
                  minHeight: 330,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "clamp(68px, 10vw, 132px)",
                    fontWeight: 900,
                    letterSpacing: "0.04em",
                    color: "rgba(236,232,225,0.04)",
                    textTransform: "uppercase",
                    userSelect: "none",
                    pointerEvents: "none",
                    fontFamily: "'DIN Condensed', 'Bahnschrift', 'Impact', sans-serif",
                    whiteSpace: "nowrap",
                  }}
                >
                  {selected.shortName}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={selected.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                    style={{
                      position: "relative",
                      zIndex: 2,
                      width: "100%",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <MachineCenterRender machine={selected} />
                  </motion.div>
                </AnimatePresence>
              </section>
            </main>

            {/* BOTTOM VALORANT LOCK-IN + ROSTER STRIP */}
            <footer
              style={{
                position: "relative",
                zIndex: 10,
                padding: "12px 28px 22px",
                background: "linear-gradient(180deg, transparent, rgba(9,14,20,0.96) 35%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 14,
              }}
            >
              <div
                style={{
                  padding: 4,
                  border: isReady
                    ? "1px solid rgba(255,70,85,0.65)"
                    : "1px solid rgba(236,232,225,0.18)",
                }}
              >
                {isReady ? (
                  <button
                    type="button"
                    onClick={() => setStage("launched")}
                    style={{
                      cursor: "pointer",
                      minWidth: 250,
                      height: 46,
                      padding: "0 34px",
                      border: "none",
                      background: "#ff4655",
                      color: "#ece8e1",
                      fontSize: 14,
                      fontWeight: 900,
                      letterSpacing: "0.2em",
                      textTransform: "uppercase",
                      clipPath:
                        "polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)",
                    }}
                  >
                    LOCK IN // DEPLOY 3D
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    style={{
                      cursor: "not-allowed",
                      minWidth: 250,
                      height: 46,
                      padding: "0 34px",
                      border: "none",
                      background: "#1c2733",
                      color: "#768079",
                      fontSize: 13,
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
                  maxWidth: 1020,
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
                        width: 175,
                        padding: "10px 12px",
                        textAlign: "left",
                        background: active
                          ? "rgba(255,70,85,0.14)"
                          : "rgba(17,25,35,0.88)",
                        border: active
                          ? "1.5px solid #ff4655"
                          : "1px solid rgba(236,232,225,0.16)",
                        color: "#ece8e1",
                        clipPath:
                          "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 5,
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 800,
                            fontFamily: "ui-monospace, monospace",
                            color: active ? "#ff4655" : "#768079",
                          }}
                        >
                          {machine.slot} //
                        </span>
                        {ready ? (
                          <span
                            style={{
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
                          fontSize: 13.5,
                          fontWeight: 800,
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                          color: ready || active ? "#ece8e1" : "#8b978f",
                        }}
                      >
                        {machine.shortName}
                      </div>

                      <div
                        style={{
                          fontSize: 10,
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
    </div>
  );
}
