import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  Cog,
  Cpu,
  Gauge,
  Layers,
  LayoutGrid,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";

export interface MachineModelSpec {
  id: string;
  slot: string;
  name: string;
  modelCode: string;
  category: string;
  status: "ready" | "coming_soon";
  accent: string;
  tagline: string;
  description: string;
  metrics: { label: string; value: string; percent: number }[];
  modules: string[];
  quickStats: { label: string; value: string }[];
}

const MACHINE_MODELS: MachineModelSpec[] = [
  {
    id: "teka-thz-4500a",
    slot: "01",
    name: "TEKA THZ 4500 A",
    modelCode: "THZ-4500A // TURBINE PAN MIXER",
    category: "Batch Mixing System",
    status: "ready",
    accent: "#f97316",
    tagline: "High-intensity planetary turbine pan mixer with full 3D teardown & interlock trainer.",
    description:
      "Inspect the complete 110 kW drive assembly, bevel-planetary gearbox, mixing stars, hydraulic discharge gate, and safety interlocks in an interactive 3D environment with guided team quiz.",
    metrics: [
      { label: "Drive Power", value: "110 kW", percent: 92 },
      { label: "3D Detail", value: "18 Parts", percent: 96 },
      { label: "Interactivity", value: "3D + Quiz", percent: 95 },
    ],
    modules: [
      "110 kW Drive Motor",
      "Bevel-Planetary Gearbox",
      "Hydraulic Discharge Gate",
      "Safety Interlocks",
      "18-Part Catalog",
      "Team Quiz Mode",
    ],
    quickStats: [
      { label: "Capacity", value: "4,500 L" },
      { label: "Drive", value: "110 kW" },
      { label: "Catalog", value: "18 Parts" },
    ],
  },
  {
    id: "cullet-crusher-unit",
    slot: "02",
    name: "Cullet Crusher Unit",
    modelCode: "CCU-240 // HEAVY JAW & ROTOR",
    category: "Material Reduction",
    status: "coming_soon",
    accent: "#38bdf8",
    tagline: "Upcoming realistic 3D glass cullet crusher twin with wear-plate & bearing inspection.",
    description:
      "Reserved hangar slot for the heavy-duty cullet crusher 3D model, featuring rotor kinematics, manganese liner wear zones, V-belt tensioning, and jam-clearing lockout procedures.",
    metrics: [
      { label: "Drive Power", value: "75 kW (Planned)", percent: 74 },
      { label: "3D Detail", value: "In Modeling", percent: 45 },
      { label: "Interactivity", value: "Planned", percent: 40 },
    ],
    modules: [
      "Jaw & Rotor Assembly",
      "Wear Liner Inspection",
      "V-Belt Drive Guard",
      "LOTO Procedure",
    ],
    quickStats: [
      { label: "Throughput", value: "24 t/h" },
      { label: "Drive", value: "75 kW" },
      { label: "Status", value: "Slot 02" },
    ],
  },
  {
    id: "batch-weigh-hopper",
    slot: "03",
    name: "Batch Weighing Hopper",
    modelCode: "BWH-5000 // LOAD CELL & GATE",
    category: "Precision Dosing",
    status: "coming_soon",
    accent: "#a855f7",
    tagline: "Upcoming realistic 3D weighing hopper twin with load-cell calibration & pneumatic valve.",
    description:
      "Reserved hangar slot for the precision batch weighing hopper, covering shear-beam load cells, pneumatic butterfly valves, dust extraction collars, and calibration checks.",
    metrics: [
      { label: "Capacity", value: "5,000 kg (Planned)", percent: 80 },
      { label: "3D Detail", value: "In Modeling", percent: 35 },
      { label: "Interactivity", value: "Planned", percent: 35 },
    ],
    modules: [
      "4x Load Cell Mounts",
      "Pneumatic Actuator",
      "Dust Seal Collar",
      "Calibration Flow",
    ],
    quickStats: [
      { label: "Capacity", value: "5,000 kg" },
      { label: "Sensors", value: "4x Load Cell" },
      { label: "Status", value: "Slot 03" },
    ],
  },
  {
    id: "belt-conveyor-line",
    slot: "04",
    name: "Raw Material Conveyor",
    modelCode: "RMC-1200 // DRIVE & TENSIONER",
    category: "Bulk Transport",
    status: "coming_soon",
    accent: "#10b981",
    tagline: "Upcoming realistic 3D troughed belt conveyor with head-pulley gearbox & tracking.",
    description:
      "Reserved hangar slot for the raw material belt conveyor twin, showcasing lagged head pulleys, take-up tensioners, impact idlers, and emergency pull-cord switches.",
    metrics: [
      { label: "Belt Width", value: "1,200 mm (Planned)", percent: 78 },
      { label: "3D Detail", value: "In Modeling", percent: 30 },
      { label: "Interactivity", value: "Planned", percent: 30 },
    ],
    modules: [
      "Head Pulley Gearbox",
      "Screw Take-Up",
      "Impact Idler Frame",
      "Pull-Cord Interlock",
    ],
    quickStats: [
      { label: "Width", value: "1,200 mm" },
      { label: "Drive", value: "30 kW" },
      { label: "Status", value: "Slot 04" },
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

function MachineBlueprintVisual({ machine }: { machine: MachineModelSpec }) {
  const isReady = machine.status === "ready";
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: 230,
        borderRadius: 14,
        background:
          "radial-gradient(circle at 50% 50%, rgba(249,115,22,0.14) 0%, rgba(15,23,42,0.92) 62%, rgba(9,12,18,0.98) 100%)",
        border: `1px solid ${isReady ? "rgba(249,115,22,0.38)" : "rgba(148,163,184,0.22)"}`,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Subtle Blueprint Grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.07) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          pointerEvents: "none",
        }}
      />

      {/* Corner HUD Brackets */}
      {[
        { top: 10, left: 10, borderTop: "2px solid", borderLeft: "2px solid" },
        { top: 10, right: 10, borderTop: "2px solid", borderRight: "2px solid" },
        { bottom: 10, left: 10, borderBottom: "2px solid", borderLeft: "2px solid" },
        { bottom: 10, right: 10, borderBottom: "2px solid", borderRight: "2px solid" },
      ].map((pos, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 16,
            height: 16,
            borderColor: isReady ? "#f97316" : "#64748b",
            opacity: 0.75,
            ...pos,
          }}
        />
      ))}

      {/* Top HUD Telemetry Tags */}
      <div
        style={{
          position: "absolute",
          top: 14,
          left: 20,
          right: 20,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 10.5,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          letterSpacing: "0.08em",
          color: "#94a3b8",
        }}
      >
        <span>BAY // SLOT {machine.slot}</span>
        <span
          style={{
            color: isReady ? "#34d399" : "#fbbf24",
            fontWeight: 700,
          }}
        >
          {isReady ? "● 3D TWIN READY" : "◌ MODEL IN QUEUE"}
        </span>
      </div>

      {/* Rotating Reticle Ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
        style={{
          position: "absolute",
          width: 170,
          height: 170,
          borderRadius: "50%",
          border: `1px dashed ${isReady ? "rgba(249,115,22,0.38)" : "rgba(148,163,184,0.22)"}`,
          pointerEvents: "none",
        }}
      />

      {/* Isometric Machine Schematic SVG */}
      {machine.id === "teka-thz-4500a" ? (
        <svg
          viewBox="0 0 260 150"
          width="240"
          height="138"
          style={{ position: "relative", zIndex: 2, filter: "drop-shadow(0 12px 24px rgba(249,115,22,0.25))" }}
        >
          {/* Base Legs */}
          <path d="M58 106 L58 134 M102 114 L102 138 M158 114 L158 138 M202 106 L202 134" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
          {/* Pan Drum Cylinder */}
          <ellipse cx="130" cy="96" rx="78" ry="24" fill="#1e293b" stroke="#f97316" strokeWidth="2.2" />
          <path d="M52 62 L52 96 A78 24 0 0 0 208 96 L208 62 Z" fill="url(#tekaDrumGrad)" stroke="#fb923c" strokeWidth="2" />
          <ellipse cx="130" cy="62" rx="78" ry="24" fill="#334155" stroke="#fdba74" strokeWidth="2" />
          {/* Planetary Gearbox Turret */}
          <path d="M98 40 L98 62 A32 10 0 0 0 162 62 L162 40 Z" fill="#475569" stroke="#f97316" strokeWidth="1.8" />
          <ellipse cx="130" cy="40" rx="32" ry="10" fill="#64748b" stroke="#fed7aa" strokeWidth="1.8" />
          {/* 110 kW Top Motor */}
          <rect x="114" y="12" width="32" height="24" rx="4" fill="#f97316" stroke="#ffedd5" strokeWidth="1.5" />
          <line x1="120" y1="16" x2="120" y2="32" stroke="#7c2d12" strokeWidth="2" />
          <line x1="127" y1="16" x2="127" y2="32" stroke="#7c2d12" strokeWidth="2" />
          <line x1="133" y1="16" x2="133" y2="32" stroke="#7c2d12" strokeWidth="2" />
          <line x1="140" y1="16" x2="140" y2="32" stroke="#7c2d12" strokeWidth="2" />
          {/* Discharge Chute */}
          <path d="M120 118 L140 118 L146 135 L114 135 Z" fill="#0f172a" stroke="#fb923c" strokeWidth="1.8" />
          <defs>
            <linearGradient id="tekaDrumGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="45%" stopColor="#475569" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
        </svg>
      ) : (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            color: "#94a3b8",
          }}
        >
          <div
            style={{
              width: 66,
              height: 66,
              borderRadius: 16,
              border: `1.5px dashed ${machine.accent}`,
              background: "rgba(15,23,42,0.75)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: machine.accent,
            }}
          >
            <Box size={30} />
          </div>
          <span
            style={{
              fontSize: 11.5,
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              letterSpacing: "0.08em",
              color: "#cbd5e1",
            }}
          >
            3D CAD BLUEPRINT SLOT {machine.slot}
          </span>
        </div>
      )}

      {/* Bottom HUD Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 12,
          left: 20,
          right: 20,
          display: "flex",
          justifyContent: "space-between",
          fontSize: 10.5,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          color: "#64748b",
        }}
      >
        <span>RENDER: WEBGL REALISTIC PBR</span>
        <span>SCALE: 1:1 INDUSTRIAL TWIN</span>
      </div>
    </div>
  );
}

export function TekaMachineHub({ onBackPortal, onGoDatabank }: TekaMachineHubProps) {
  const [selectedId, setSelectedId] = useState<string>(MACHINE_MODELS[0].id);
  const [launchedMachineId, setLaunchedMachineId] = useState<string | null>(null);

  const selectedMachine =
    MACHINE_MODELS.find((m) => m.id === selectedId) ?? MACHINE_MODELS[0];

  if (launchedMachineId === "teka-thz-4500a") {
    return (
      <div
        style={{
          width: "100vw",
          height: "100vh",
          position: "relative",
          overflow: "hidden",
          background: "#14171c",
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
            padding: "4px 6px",
            borderRadius: 6,
            background: "#181c22",
            border: "1px solid #2a303a",
            boxShadow: "0 6px 20px rgba(0, 0, 0, 0.45)",
          }}
        >
          <button
            type="button"
            onClick={() => setLaunchedMachineId(null)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              height: 24,
              padding: "0 9px",
              borderRadius: 4,
              border: "1px solid #f97316",
              background: "rgba(249,115,22,0.16)",
              color: "#fed7aa",
              fontSize: 11,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <ArrowLeft size={12} /> Machines
          </button>
          <button
            type="button"
            onClick={onBackPortal}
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
            onClick={onGoDatabank}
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
        background:
          "radial-gradient(circle at 18% 12%, rgba(249,115,22,0.14), transparent 36%), radial-gradient(circle at 86% 80%, rgba(56,189,248,0.12), transparent 40%), #080b11",
        color: "#f8fafc",
        padding: "20px 28px 28px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 18,
        position: "relative",
        overflowX: "hidden",
      }}
    >
      {/* Top Game HUD Bar */}
      <div
        style={{
          maxWidth: 1260,
          width: "100%",
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          paddingBottom: 12,
          borderBottom: "1px solid rgba(148,163,184,0.16)",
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
              height: 34,
              padding: "0 13px",
              borderRadius: 8,
              border: "1px solid rgba(148,163,184,0.28)",
              background: "rgba(15,23,42,0.85)",
              color: "#e2e8f0",
              fontSize: 12.5,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <LayoutGrid size={14} /> Portal
          </button>
          <button
            type="button"
            onClick={onGoDatabank}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              height: 34,
              padding: "0 13px",
              borderRadius: 8,
              border: "none",
              background: "#e05e12",
              color: "#ffffff",
              fontSize: 12.5,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Data Bank
          </button>
          <span
            style={{
              marginLeft: 6,
              fontSize: 11,
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              letterSpacing: "0.1em",
              color: "#94a3b8",
            }}
          >
            ASAHI HANGAR // REALISTIC 3D MACHINE MODEL
          </span>
        </div>

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 12px",
            borderRadius: 999,
            background: "rgba(15,23,42,0.9)",
            border: "1px solid rgba(52,211,153,0.3)",
            fontSize: 11.5,
            fontWeight: 600,
            color: "#a7f3d0",
          }}
        >
          <Sparkles size={13} color="#34d399" /> 1 Active Model · 3 Expansion Slots
        </div>
      </div>

      {/* Welcome Mission Brief Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={{
          maxWidth: 1260,
          width: "100%",
          margin: "0 auto",
          borderRadius: 16,
          padding: "20px 24px",
          background:
            "linear-gradient(120deg, rgba(249,115,22,0.14) 0%, rgba(15,23,42,0.92) 55%, rgba(15,23,42,0.96) 100%)",
          border: "1px solid rgba(249,115,22,0.32)",
          boxShadow: "0 18px 40px rgba(0,0,0,0.38)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
          flexWrap: "wrap",
        }}
      >
        <div style={{ maxWidth: 760 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "#fb923c",
              marginBottom: 6,
            }}
          >
            <Cpu size={13} /> Welcome to Machine Hangar
          </div>
          <h1
            style={{
              margin: "0 0 6px",
              fontSize: "clamp(24px, 3vw, 34px)",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: "#ffffff",
            }}
          >
            Realistic 3D Machine Model
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: 13.5,
              lineHeight: 1.55,
              color: "#cbd5e1",
            }}
          >
            This workspace is your interactive <strong>Realistic 3D Machine Model</strong> bay — built to inspect true-to-scale plant machinery, explore internal sub-assemblies, test safety interlocks, and train operators. Select a machine from the roster below to deploy its 3D twin.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(84px, 1fr))",
            gap: 10,
          }}
        >
          {[
            { icon: Cog, label: "3D Twins", val: "1 / 4" },
            { icon: Layers, label: "Sub-Parts", val: "18+" },
            { icon: ShieldCheck, label: "Training", val: "Quiz Ready" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: "rgba(9,12,18,0.65)",
                  border: "1px solid rgba(148,163,184,0.18)",
                }}
              >
                <Icon size={14} color="#fb923c" style={{ marginBottom: 4 }} />
                <div style={{ fontSize: 10.5, color: "#94a3b8" }}>{item.label}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#f8fafc" }}>{item.val}</div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Main Game-Style Machine Selection Display */}
      <div
        style={{
          maxWidth: 1260,
          width: "100%",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "minmax(290px, 360px) minmax(0, 1fr)",
          gap: 20,
          alignItems: "stretch",
        }}
      >
        {/* Left Roster: Choose Machine */}
        <div
          style={{
            borderRadius: 16,
            background: "rgba(15,23,42,0.82)",
            border: "1px solid rgba(148,163,184,0.18)",
            padding: 14,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "2px 4px 6px",
              borderBottom: "1px solid rgba(148,163,184,0.12)",
            }}
          >
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "#94a3b8",
              }}
            >
              Choose Machine
            </span>
            <span
              style={{
                fontSize: 11,
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                color: "#64748b",
              }}
            >
              {MACHINE_MODELS.length} SLOTS
            </span>
          </div>

          {MACHINE_MODELS.map((machine) => {
            const isSelected = machine.id === selectedMachine.id;
            const isReady = machine.status === "ready";
            return (
              <motion.button
                key={machine.id}
                type="button"
                whileHover={{ x: 3 }}
                onClick={() => setSelectedId(machine.id)}
                style={{
                  textAlign: "left",
                  cursor: "pointer",
                  padding: "13px 14px",
                  borderRadius: 12,
                  border: isSelected
                    ? `1.5px solid ${machine.accent}`
                    : "1px solid rgba(148,163,184,0.16)",
                  background: isSelected
                    ? "linear-gradient(135deg, rgba(249,115,22,0.16), rgba(30,41,59,0.92))"
                    : "rgba(9,12,18,0.55)",
                  boxShadow: isSelected
                    ? `0 0 0 1px ${machine.accent}33, 0 10px 24px rgba(0,0,0,0.35)`
                    : "none",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  transition: "border-color 0.18s ease, background 0.18s ease",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      fontSize: 10.5,
                      fontWeight: 700,
                      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                      color: isSelected ? machine.accent : "#64748b",
                    }}
                  >
                    SLOT {machine.slot} · {machine.category.toUpperCase()}
                  </span>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      padding: "2px 8px",
                      borderRadius: 999,
                      fontSize: 10,
                      fontWeight: 700,
                      background: isReady ? "rgba(16,185,129,0.16)" : "rgba(100,116,139,0.2)",
                      color: isReady ? "#34d399" : "#94a3b8",
                      border: isReady ? "1px solid rgba(52,211,153,0.35)" : "1px solid rgba(148,163,184,0.2)",
                    }}
                  >
                    {isReady ? <CheckCircle2 size={10} /> : <Lock size={10} />}
                    {isReady ? "ONLINE" : "COMING SOON"}
                  </span>
                </div>

                <div>
                  <div style={{ fontSize: 15.5, fontWeight: 700, color: "#f8fafc" }}>
                    {machine.name}
                  </div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
                    {machine.tagline}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {machine.quickStats.map((qs) => (
                    <span
                      key={qs.label}
                      style={{
                        fontSize: 10.5,
                        padding: "2px 7px",
                        borderRadius: 6,
                        background: "rgba(15,23,42,0.8)",
                        border: "1px solid rgba(148,163,184,0.14)",
                        color: "#cbd5e1",
                      }}
                    >
                      {qs.label}: <strong>{qs.value}</strong>
                    </span>
                  ))}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Right Stage: Selected Machine Display */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedMachine.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            style={{
              borderRadius: 16,
              background: "rgba(15,23,42,0.88)",
              border: "1px solid rgba(148,163,184,0.2)",
              padding: 22,
              display: "flex",
              flexDirection: "column",
              gap: 18,
              boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
            }}
          >
            <MachineBlueprintVisual machine={selectedMachine} />

            {/* Machine Title & Status */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
              <div>
                <div
                  style={{
                    fontSize: 11,
                    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                    letterSpacing: "0.1em",
                    color: selectedMachine.accent,
                    fontWeight: 700,
                    marginBottom: 4,
                  }}
                >
                  {selectedMachine.modelCode}
                </div>
                <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: "#ffffff" }}>
                  {selectedMachine.name}
                </h2>
              </div>

              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 12px",
                  borderRadius: 999,
                  fontSize: 11.5,
                  fontWeight: 700,
                  background:
                    selectedMachine.status === "ready"
                      ? "rgba(16,185,129,0.16)"
                      : "rgba(251,191,36,0.14)",
                  color: selectedMachine.status === "ready" ? "#34d399" : "#fcd34d",
                  border:
                    selectedMachine.status === "ready"
                      ? "1px solid rgba(52,211,153,0.4)"
                      : "1px solid rgba(251,191,36,0.35)",
                }}
              >
                {selectedMachine.status === "ready" ? (
                  <>
                    <CheckCircle2 size={14} /> OPERATIONAL 3D MODEL
                  </>
                ) : (
                  <>
                    <Wrench size={14} /> PLANNED EXPANSION SLOT
                  </>
                )}
              </span>
            </div>

            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "#cbd5e1" }}>
              {selectedMachine.description}
            </p>

            {/* Game-Style Telemetry Bars */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                gap: 12,
                padding: 14,
                borderRadius: 12,
                background: "rgba(9,12,18,0.65)",
                border: "1px solid rgba(148,163,184,0.14)",
              }}
            >
              {selectedMachine.metrics.map((metric) => (
                <div key={metric.label} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                    <span style={{ color: "#94a3b8", display: "inline-flex", alignItems: "center", gap: 5 }}>
                      <Gauge size={12} color={selectedMachine.accent} /> {metric.label}
                    </span>
                    <strong style={{ color: "#f8fafc" }}>{metric.value}</strong>
                  </div>
                  <div
                    style={{
                      height: 7,
                      borderRadius: 999,
                      background: "rgba(148,163,184,0.15)",
                      overflow: "hidden",
                    }}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${metric.percent}%` }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                      style={{
                        height: "100%",
                        borderRadius: 999,
                        background: `linear-gradient(90deg, ${selectedMachine.accent}, #fbbf24)`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Included Systems */}
            <div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#94a3b8",
                  marginBottom: 8,
                }}
              >
                Included 3D Assemblies & Modules
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {selectedMachine.modules.map((mod) => (
                  <span
                    key={mod}
                    style={{
                      padding: "5px 10px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 500,
                      background: "rgba(30,41,59,0.85)",
                      border: "1px solid rgba(148,163,184,0.2)",
                      color: "#e2e8f0",
                    }}
                  >
                    {mod}
                  </span>
                ))}
              </div>
            </div>

            {/* Launch Footer */}
            <div
              style={{
                marginTop: "auto",
                paddingTop: 12,
                borderTop: "1px solid rgba(148,163,184,0.14)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <span style={{ fontSize: 12, color: "#94a3b8" }}>
                {selectedMachine.status === "ready"
                  ? "Ready to launch full interactive WebGL 3D simulator."
                  : "This slot is reserved for your next realistic 3D machine model."}
              </span>

              {selectedMachine.status === "ready" ? (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setLaunchedMachineId(selectedMachine.id)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "12px 22px",
                    borderRadius: 10,
                    border: "none",
                    background: "linear-gradient(135deg, #f97316, #ea580c)",
                    color: "#ffffff",
                    fontSize: 14,
                    fontWeight: 800,
                    letterSpacing: "0.03em",
                    cursor: "pointer",
                    boxShadow: "0 10px 28px rgba(249,115,22,0.4)",
                  }}
                >
                  <Play size={16} fill="currentColor" /> LAUNCH 3D MODEL <ArrowRight size={16} />
                </motion.button>
              ) : (
                <button
                  type="button"
                  disabled
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "12px 20px",
                    borderRadius: 10,
                    border: "1px solid rgba(148,163,184,0.25)",
                    background: "rgba(30,41,59,0.65)",
                    color: "#94a3b8",
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: "not-allowed",
                  }}
                >
                  <Lock size={15} /> MODEL IN DEVELOPMENT
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
