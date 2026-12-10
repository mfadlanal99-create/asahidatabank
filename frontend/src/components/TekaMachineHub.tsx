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
  const isReady = machine.status === "ready";

  if (machine.id === "teka-thz-4500a") {
    return (
      <svg
        viewBox="0 0 420 270"
        style={{
          width: "min(430px, 100%)",
          height: "auto",
          filter: "drop-shadow(0 22px 35px rgba(0, 0, 0, 0.7))",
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

        {/* Floor Shadow & Target Ring */}
        <ellipse cx="210" cy="238" rx="145" ry="20" fill="rgba(0,0,0,0.55)" />
        <ellipse
          cx="210"
          cy="236"
          rx="156"
          ry="22"
          fill="none"
          stroke="rgba(255,70,85,0.38)"
          strokeWidth="1.2"
          strokeDasharray="8 6"
        />

        {/* Structural Support Legs */}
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

        {/* Bottom Discharge Chute */}
        <polygon
          points="186,196 234,196 244,228 176,228"
          fill="#101822"
          stroke="#ff4655"
          strokeWidth="1.8"
        />

        {/* Main Mixing Drum */}
        <ellipse cx="210" cy="172" rx="126" ry="34" fill="#131c26" stroke="#ff4655" strokeWidth="1.8" />
        <path
          d="M84 106 L84 172 A126 34 0 0 0 336 172 L336 106 Z"
          fill="url(#valPanBody)"
          stroke="#768079"
          strokeWidth="1.5"
        />
        {/* Crimson Side Stripe */}
        <path
          d="M84 148 A126 34 0 0 0 336 148"
          fill="none"
          stroke="#ff4655"
          strokeWidth="3"
        />
        {/* Top Hood / Rim */}
        <ellipse cx="210" cy="106" rx="126" ry="34" fill="#232f3d" stroke="#ece8e1" strokeWidth="1.6" />
        <ellipse cx="210" cy="106" rx="98" ry="24" fill="#141d27" stroke="rgba(236,232,225,0.25)" strokeWidth="1" />

        {/* Inspection Hatch */}
        <polygon
          points="242,116 286,112 296,126 250,130"
          fill="#1b2530"
          stroke="#ff4655"
          strokeWidth="1.4"
        />

        {/* Planetary Gearbox Turret */}
        <path
          d="M158 64 L158 102 A52 15 0 0 0 262 102 L262 64 Z"
          fill="#2d3b4a"
          stroke="#ece8e1"
          strokeWidth="1.4"
        />
        <ellipse cx="210" cy="64" rx="52" ry="15" fill="#3b4b5c" stroke="#ece8e1" strokeWidth="1.4" />

        {/* 110 kW Drive Motor */}
        <rect x="184" y="18" width="52" height="40" fill="url(#valRedAccent)" stroke="#ece8e1" strokeWidth="1.5" />
        <line x1="194" y1="24" x2="194" y2="52" stroke="#0f1923" strokeWidth="2.5" />
        <line x1="204" y1="24" x2="204" y2="52" stroke="#0f1923" strokeWidth="2.5" />
        <line x1="216" y1="24" x2="216" y2="52" stroke="#0f1923" strokeWidth="2.5" />
        <line x1="226" y1="24" x2="226" y2="52" stroke="#0f1923" strokeWidth="2.5" />

        {/* Callout Crosshairs */}
        <g stroke="#ece8e1" strokeWidth="1" opacity="0.7">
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
        padding: "38px 24px",
        opacity: isReady ? 1 : 0.72,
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
          background: "rgba(15,25,35,0.7)",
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
        <strong style={{ color: "#ece8e1" }}>TEKA THZ 4500 A</strong> below to deploy.
      </div>
    </div>
  );
}

export function TekaMachineHub({ onBackPortal, onGoDatabank }: TekaMachineHubProps) {
  const [selectedId, setSelectedId] = useState<string>(MACHINES[0].id);
  const [activeAbilityIdx, setActiveAbilityIdx] = useState<number>(0);
  const [launchedId, setLaunchedId] = useState<string | null>(null);

  const selected = MACHINES.find((m) => m.id === selectedId) ?? MACHINES[0];
  const activeAbility = selected.abilities[activeAbilityIdx] ?? selected.abilities[0];
  const isReady = selected.status === "ready";

  if (launchedId === "teka-thz-4500a") {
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
            onClick={() => setLaunchedId(null)}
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
      {/* Subtle Top-Right Diagonal Red Slash Accent */}
      <div
        style={{
          position: "absolute",
          top: -120,
          right: -80,
          width: 440,
          height: 440,
          background: "linear-gradient(135deg, rgba(255,70,85,0.16), transparent 65%)",
          transform: "rotate(-18deg)",
          pointerEvents: "none",
        }}
      />

      {/* TOP TACTICAL HEADER BAR */}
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
            ASAHI 3D WORKSPACE // MACHINE SELECT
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

      {/* MAIN AGENT-SELECT STYLE STAGE */}
      <main
        style={{
          position: "relative",
          zIndex: 5,
          flex: 1,
          maxWidth: 1340,
          width: "100%",
          margin: "0 auto",
          padding: "20px 28px 12px",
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
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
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

            {/* Workspace Explanation Strip */}
            <div
              style={{
                borderLeft: "2px solid #ff4655",
                paddingLeft: 14,
                fontSize: 13.5,
                lineHeight: 1.55,
                color: "#b7c0ba",
              }}
            >
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  color: "#ece8e1",
                  marginBottom: 4,
                  textTransform: "uppercase",
                }}
              >
                Realistic 3D Machine Model Workspace
              </div>
              {selected.summary}
            </div>

            {/* Sharp Spec Strip */}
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

              {/* Active Ability Detail Box */}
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

        {/* RIGHT / CENTER STAGE: GIANT WATERMARK + 3D SCHEMATIC */}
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
          {/* Massive Background Watermark */}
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
        {/* Double-Bordered Valorant LOCK IN / DEPLOY Button */}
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
              onClick={() => setLaunchedId(selected.id)}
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
                transition: "background 0.15s ease, transform 0.12s ease",
              }}
            >
              DEPLOY 3D MODEL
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

        {/* Horizontal Machine Roster Strip */}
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
                  transition: "border-color 0.14s ease, background 0.14s ease",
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
    </div>
  );
}
