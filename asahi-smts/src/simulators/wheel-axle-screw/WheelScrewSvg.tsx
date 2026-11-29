import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import type { WheelScrewCalculation, WheelScrewMode } from './wheelScrewPhysics';

interface WheelScrewSvgProps {
  mode: WheelScrewMode;
  handleRadiusMm: number;
  secondaryMm: number;
  loadMassKg: number;
  efficiencyPct: number;
  angleDeg: number;
  liftProgress: number; // 0..1 cyclic lift animation
  calc: WheelScrewCalculation;
}

export function WheelScrewSvg({
  mode,
  handleRadiusMm,
  secondaryMm,
  loadMassKg,
  efficiencyPct,
  angleDeg,
  liftProgress,
  calc,
}: WheelScrewSvgProps) {
  const { theme } = useTheme();
  const { pick } = useLanguage();
  const isDark = theme === 'dark';

  const palette = {
    bg: 'var(--md-surface-container-lowest)',
    grid: 'var(--md-outline-variant)',
    cardFill: 'var(--md-surface-container)',
    cardStroke: 'var(--md-outline-variant)',
    textPrimary: 'var(--md-on-surface)',
    textMuted: 'var(--md-on-surface-variant)',
    floorFill: 'var(--md-surface-container)',
    floorStroke: 'var(--md-outline-variant)',
    steelStroke: isDark ? '#94a3b8' : '#475569',
    darkStroke: isDark ? '#0f172a' : '#334155',
    accentBlue: isDark ? '#38bdf8' : '#0284c7',
    accentAmber: isDark ? '#fbbf24' : '#d97706',
    accentEmerald: isDark ? '#34d399' : '#059669',
    accentRose: isDark ? '#fb7185' : '#e11d48',
  };

  const angleRad = (angleDeg * Math.PI) / 180;

  return (
    <svg
      viewBox="0 0 760 440"
      className="h-auto w-full select-none rounded-[20px]"
      style={{ background: palette.bg }}
      role="img"
      aria-label={
        mode === 'wheel-axle'
          ? pick(
              'CAD Schematic of Wheel and Axle Winch',
              'Skema CAD Derek Roda dan Poros',
              '輪軸ウインチ CAD 図面'
            )
          : pick(
              'CAD Schematic of Power Screw Jack',
              'Skema CAD Dongkrak Ulir Daya',
              '送りねじジャッキ CAD 図面'
            )
      }
    >
      <defs>
        {/* CAD Blueprint Grid */}
        <pattern id="wasCadGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke={palette.grid}
            strokeWidth="0.75"
          />
        </pattern>

        {/* Industrial Hazard Stripes */}
        <pattern
          id="wasHazardStripes"
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="7" height="14" fill="#eab308" />
          <rect x="7" width="7" height="14" fill="#1e293b" />
        </pattern>

        {/* Brushed Steel Gradient (vertical) */}
        <linearGradient id="wasSteelV" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#cbd5e1' : '#f1f5f9'} />
          <stop offset="45%" stopColor={isDark ? '#64748b' : '#cbd5e1'} />
          <stop offset="100%" stopColor={isDark ? '#334155' : '#94a3b8'} />
        </linearGradient>

        {/* Brushed Steel Gradient (horizontal cylinder) */}
        <linearGradient id="wasSteelH" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={isDark ? '#334155' : '#94a3b8'} />
          <stop offset="32%" stopColor={isDark ? '#cbd5e1' : '#f8fafc'} />
          <stop offset="68%" stopColor={isDark ? '#64748b' : '#cbd5e1'} />
          <stop offset="100%" stopColor={isDark ? '#1e293b' : '#64748b'} />
        </linearGradient>

        {/* Cast Iron Housing Gradient */}
        <linearGradient id="wasCastIron" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#475569' : '#94a3b8'} />
          <stop offset="50%" stopColor={isDark ? '#334155' : '#64748b'} />
          <stop offset="100%" stopColor={isDark ? '#1e293b' : '#475569'} />
        </linearGradient>

        {/* Cast Iron Handwheel Rim */}
        <linearGradient id="wasWheelRim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={isDark ? '#38bdf8' : '#0ea5e9'} />
          <stop offset="55%" stopColor={isDark ? '#0284c7' : '#0369a1'} />
          <stop offset="100%" stopColor={isDark ? '#0c4a6e' : '#075985'} />
        </linearGradient>

        {/* Bronze / Brass Collar & Bushing Gradient */}
        <linearGradient id="wasBronze" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="35%" stopColor="#fbbf24" />
          <stop offset="70%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>

        {/* Load Crate Gradient */}
        <linearGradient id="wasCrateGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#334155' : '#e2e8f0'} />
          <stop offset="100%" stopColor={isDark ? '#1e293b' : '#cbd5e1'} />
        </linearGradient>

        {/* Soft CAD Drop Shadow */}
        <filter id="wasDropShadow" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="4"
            floodColor="#020617"
            floodOpacity={isDark ? '0.45' : '0.16'}
          />
        </filter>

        {/* Force Vector Markers */}
        <marker
          id="wasArrowEffort"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={palette.accentBlue} />
        </marker>
        <marker
          id="wasArrowLoad"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={palette.accentAmber} />
        </marker>
        <marker
          id="wasArrowDim"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M 0 2 L 9 5 L 0 8 z" fill={palette.textMuted} />
        </marker>
      </defs>

      {/* Blueprint Background */}
      <rect width="760" height="440" fill={palette.bg} />
      <rect width="760" height="440" fill="url(#wasCadGrid)" opacity="0.32" />

      {/* Ground Floor Slab */}
      <rect
        x="24"
        y="394"
        width="712"
        height="28"
        rx="4"
        fill={palette.floorFill}
        stroke={palette.floorStroke}
        strokeWidth="1.2"
      />
      <line x1="24" y1="394" x2="736" y2="394" stroke={palette.steelStroke} strokeWidth="2" />

      {mode === 'wheel-axle' ? (
        <WheelAxleScene
          handleRadiusMm={handleRadiusMm}
          secondaryMm={secondaryMm}
          loadMassKg={loadMassKg}
          efficiencyPct={efficiencyPct}
          angleDeg={angleDeg}
          angleRad={angleRad}
          liftProgress={liftProgress}
          calc={calc}
          isDark={isDark}
          palette={palette}
          pick={pick}
        />
      ) : (
        <ScrewJackScene
          handleRadiusMm={handleRadiusMm}
          secondaryMm={secondaryMm}
          loadMassKg={loadMassKg}
          efficiencyPct={efficiencyPct}
          angleDeg={angleDeg}
          angleRad={angleRad}
          liftProgress={liftProgress}
          calc={calc}
          isDark={isDark}
          palette={palette}
          pick={pick}
        />
      )}
    </svg>
  );
}

interface SceneProps {
  handleRadiusMm: number;
  secondaryMm: number;
  loadMassKg: number;
  efficiencyPct: number;
  angleDeg: number;
  angleRad: number;
  liftProgress: number;
  calc: WheelScrewCalculation;
  isDark: boolean;
  palette: {
    bg: string;
    grid: string;
    cardFill: string;
    cardStroke: string;
    textPrimary: string;
    textMuted: string;
    floorFill: string;
    floorStroke: string;
    steelStroke: string;
    darkStroke: string;
    accentBlue: string;
    accentAmber: string;
    accentEmerald: string;
    accentRose: string;
  };
  pick: (en: string, id: string, ja: string) => string;
}

function WheelAxleScene({
  handleRadiusMm,
  secondaryMm,
  loadMassKg,
  efficiencyPct,
  angleDeg,
  angleRad,
  liftProgress,
  calc,
  isDark,
  palette,
  pick,
}: SceneProps) {
  const cx = 248;
  const cy = 192;
  // Map handleRadiusMm (100..500) -> 72..136 px
  const wheelR = 72 + ((Math.min(500, Math.max(100, handleRadiusMm)) - 100) / 400) * 64;
  // Map axle radius (15..150) -> 18..54 px
  const axleR = Math.min(
    wheelR - 16,
    18 + ((Math.min(150, Math.max(15, secondaryMm)) - 15) / 135) * 36
  );

  const knobX = cx + (wheelR - 5) * Math.cos(angleRad);
  const knobY = cy + (wheelR - 5) * Math.sin(angleRad);
  const tangentX = -Math.sin(angleRad);
  const tangentY = Math.cos(angleRad);

  const ropeX = cx + axleR;
  const crateW = 76;
  const crateH = 60;
  const loadTopY = 304 - liftProgress * 76;

  // Height ruler reading in mm (simulated 0..1000 mm)
  const liftMm = Math.round(liftProgress * 1000);

  return (
    <g>
      {/* Heavy A-Frame Cast-Iron Pedestal Base */}
      <g filter="url(#wasDropShadow)">
        <path
          d={`M ${cx - 82} 394 L ${cx - 24} ${cy - 12} L ${cx + 24} ${cy - 12} L ${cx + 82} 394 Z`}
          fill="url(#wasCastIron)"
          stroke={palette.steelStroke}
          strokeWidth="1.8"
        />
        {/* Inner structural cutout */}
        <path
          d={`M ${cx - 48} 376 L ${cx - 14} ${cy + 34} L ${cx + 14} ${cy + 34} L ${cx + 48} 376 Z`}
          fill={palette.bg}
          stroke={palette.steelStroke}
          strokeWidth="1.4"
        />
        {/* Base mounting flange & anchor bolts */}
        <rect
          x={cx - 98}
          y="382"
          width="196"
          height="12"
          rx="3"
          fill="url(#wasSteelV)"
          stroke={palette.steelStroke}
          strokeWidth="1.5"
        />
        {[-84, -64, 64, 84].map((dx) => (
          <rect
            key={dx}
            x={cx + dx - 4}
            y="376"
            width="8"
            height="6"
            rx="1.5"
            fill="url(#wasBronze)"
            stroke={palette.darkStroke}
            strokeWidth="1"
          />
        ))}
      </g>

      {/* Large 3D-Shaded Spoked Handwheel */}
      <g filter="url(#wasDropShadow)">
        {/* Outer Rim */}
        <circle
          cx={cx}
          cy={cy}
          r={wheelR}
          fill="none"
          stroke="url(#wasWheelRim)"
          strokeWidth="14"
        />
        {/* Inner machined bevel */}
        <circle
          cx={cx}
          cy={cy}
          r={wheelR - 7}
          fill="none"
          stroke={isDark ? '#7dd3fc' : '#bae6fd'}
          strokeWidth="1.5"
          opacity="0.7"
        />
        <circle
          cx={cx}
          cy={cy}
          r={wheelR + 7}
          fill="none"
          stroke={palette.darkStroke}
          strokeWidth="1.5"
        />

        {/* 6 Tapered Machined Spokes */}
        {[0, 60, 120, 180, 240, 300].map((offsetDeg) => {
          const rad = ((angleDeg + offsetDeg) * Math.PI) / 180;
          const x1 = cx + axleR * Math.cos(rad);
          const y1 = cy + axleR * Math.sin(rad);
          const x2 = cx + (wheelR - 7) * Math.cos(rad);
          const y2 = cy + (wheelR - 7) * Math.sin(rad);
          return (
            <g key={offsetDeg}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={palette.darkStroke}
                strokeWidth="9"
                strokeLinecap="round"
              />
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="url(#wasSteelV)"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </g>
          );
        })}
      </g>

      {/* Concentric Stepped Axle Drum with Bronze Collar & Helical Rope */}
      <g>
        <circle
          cx={cx}
          cy={cy}
          r={axleR + 4}
          fill="url(#wasCastIron)"
          stroke={palette.steelStroke}
          strokeWidth="1.8"
        />
        <circle
          cx={cx}
          cy={cy}
          r={axleR}
          fill="url(#wasBronze)"
          stroke={palette.darkStroke}
          strokeWidth="1.5"
        />
        {/* Braided rope wraps rotating on drum */}
        <circle
          cx={cx}
          cy={cy}
          r={Math.max(8, axleR - 5)}
          fill="none"
          stroke="#fbbf24"
          strokeWidth="3.5"
          strokeDasharray="6 4"
          transform={`rotate(${angleDeg} ${cx} ${cy})`}
        />
        {/* Pillow block center bearing cap + shaft pin */}
        <circle
          cx={cx}
          cy={cy}
          r="11"
          fill="url(#wasSteelV)"
          stroke={palette.darkStroke}
          strokeWidth="1.8"
        />
        <circle cx={cx} cy={cy} r="4" fill={palette.darkStroke} />
      </g>

      {/* Knurled Crank Handle Knob & Tangential Effort Vector */}
      <g>
        <circle
          cx={knobX}
          cy={knobY}
          r="9"
          fill="url(#wasSteelV)"
          stroke={palette.accentBlue}
          strokeWidth="2.5"
        />
        <circle cx={knobX} cy={knobY} r="3.5" fill={palette.accentBlue} />
        <line
          x1={knobX + tangentX * 11}
          y1={knobY + tangentY * 11}
          x2={knobX + tangentX * 56}
          y2={knobY + tangentY * 56}
          stroke={palette.accentBlue}
          strokeWidth="3"
          markerEnd="url(#wasArrowEffort)"
        />
        <rect
          x={knobX + tangentX * 72 - 44}
          y={knobY + tangentY * 72 - 12}
          width="88"
          height="22"
          rx="11"
          fill={palette.cardFill}
          stroke={palette.accentBlue}
          strokeWidth="1.2"
        />
        <text
          x={knobX + tangentX * 72}
          y={knobY + tangentY * 72 + 3}
          fill={palette.accentBlue}
          fontSize="11"
          fontWeight="800"
          textAnchor="middle"
        >
          Fe = {calc.effortForceN.toFixed(0)} N
        </text>
      </g>

      {/* Braided Wire Rope from Axle Tangent to Shackle */}
      <line
        x1={ropeX}
        y1={cy}
        x2={ropeX}
        y2={loadTopY - 12}
        stroke={palette.darkStroke}
        strokeWidth="5.5"
      />
      <line
        x1={ropeX}
        y1={cy}
        x2={ropeX}
        y2={loadTopY - 12}
        stroke={palette.accentAmber}
        strokeWidth="3.5"
      />
      <line
        x1={ropeX}
        y1={cy}
        x2={ropeX}
        y2={loadTopY - 12}
        stroke={isDark ? '#0f172a' : '#ffffff'}
        strokeWidth="1.2"
        strokeDasharray="5 4"
        opacity="0.7"
      />

      {/* Industrial Load Crate with Forged Shackle & Lifting Lug */}
      <g transform={`translate(${ropeX - crateW / 2}, ${loadTopY})`} filter="url(#wasDropShadow)">
        {/* Pad-eye lifting lug & shackle */}
        <path
          d={`M ${crateW / 2 - 8} 0 L ${crateW / 2 - 8} -9 A 8 8 0 0 1 ${crateW / 2 + 8} -9 L ${crateW / 2 + 8} 0`}
          fill="none"
          stroke="url(#wasSteelV)"
          strokeWidth="3.5"
        />
        <circle cx={crateW / 2} cy="-11" r="3" fill={palette.accentRose} />

        {/* Crate Body */}
        <rect
          x="0"
          y="0"
          width={crateW}
          height={crateH}
          rx="6"
          fill="url(#wasCrateGrad)"
          stroke={palette.steelStroke}
          strokeWidth="2"
        />
        {/* Hazard Skid Trim */}
        <rect
          x="2"
          y={crateH - 10}
          width={crateW - 4}
          height="8"
          rx="2"
          fill="url(#wasHazardStripes)"
        />
        {/* Mass & Weight Readout */}
        <text
          x={crateW / 2}
          y="23"
          fill={palette.textPrimary}
          fontSize="13.5"
          fontWeight="800"
          textAnchor="middle"
        >
          {loadMassKg} kg
        </text>
        <text
          x={crateW / 2}
          y="39"
          fill={palette.textMuted}
          fontSize="10.5"
          fontWeight="700"
          textAnchor="middle"
        >
          {calc.loadForceN.toFixed(0)} N
        </text>

        {/* Downward Weight Vector */}
        <line
          x1={crateW / 2}
          y1={crateH + 4}
          x2={crateW / 2}
          y2={crateH + 34}
          stroke={palette.accentAmber}
          strokeWidth="2.8"
          markerEnd="url(#wasArrowLoad)"
        />
      </g>

      {/* Precision Vertical Lift Ruler (left of crate) */}
      <g transform={`translate(${cx + 152}, 220)`}>
        <line x1="0" y1="0" x2="0" y2="144" stroke={palette.textMuted} strokeWidth="1.2" />
        {[0, 36, 72, 108, 144].map((yTick) => (
          <line key={yTick} x1="-5" y1={yTick} x2="5" y2={yTick} stroke={palette.textMuted} strokeWidth="1.2" />
        ))}
        <text x="10" y="76" fill={palette.textMuted} fontSize="10" fontWeight="700">
          h = {liftMm} mm
        </text>
      </g>

      {/* CAD Telemetry HUD Card (Top Right) */}
      <g transform="translate(500, 26)" filter="url(#wasDropShadow)">
        <rect
          x="0"
          y="0"
          width="234"
          height="164"
          rx="16"
          fill={palette.cardFill}
          stroke={palette.cardStroke}
          strokeWidth="1.3"
        />
        <text x="16" y="26" fill={palette.textPrimary} fontSize="12.5" fontWeight="800">
          {pick('WHEEL & AXLE WINCH', 'DEREK RODA & POROS', '輪軸ウインチ')}
        </text>
        <line x1="16" y1="36" x2="218" y2="36" stroke={palette.cardStroke} strokeWidth="1" />

        <text x="16" y="58" fill={palette.accentBlue} fontSize="11.5" fontWeight="700">
          R_wheel = {handleRadiusMm} mm
        </text>
        <text x="16" y="78" fill={palette.accentAmber} fontSize="11.5" fontWeight="700">
          r_axle = {secondaryMm} mm
        </text>
        <text x="16" y="99" fill={palette.textMuted} fontSize="11.5" fontWeight="600">
          IMA = {calc.ima.toFixed(2)} : 1
        </text>
        <text x="16" y="119" fill={palette.accentEmerald} fontSize="11.5" fontWeight="700">
          AMA = {calc.ama.toFixed(2)} : 1 (η = {efficiencyPct}%)
        </text>
        <text x="16" y="142" fill={palette.textMuted} fontSize="11" fontWeight="600">
          {pick('Rope/rev', 'Tali/putaran', '巻取/回転')}: {calc.advancePerTurnMm.toFixed(0)} mm
        </text>
      </g>
    </g>
  );
}

function ScrewJackScene({
  handleRadiusMm,
  secondaryMm,
  loadMassKg,
  efficiencyPct,
  angleDeg,
  angleRad,
  liftProgress,
  calc,
  isDark,
  palette,
  pick,
}: SceneProps) {
  const cx = 278;
  const baseBottomY = 394;
  const baseHeight = 96;
  const baseTopY = baseBottomY - baseHeight;

  const screwExtension = 26 + liftProgress * 72;
  const collarY = baseTopY - screwExtension;

  // Pitch spacing (2..20 mm -> 7..18 px)
  const threadSpacing = 7 + ((Math.min(20, Math.max(2, secondaryMm)) - 2) / 18) * 11;
  const threadPhase = ((angleDeg % 360) / 360) * threadSpacing;

  // Handle half-length (100..500 mm -> 76..164 px)
  const handleHalfLen = 76 + ((Math.min(500, Math.max(100, handleRadiusMm)) - 100) / 400) * 88;
  const handleProjX = Math.cos(angleRad) * handleHalfLen;
  const handleDepthY = Math.sin(angleRad) * 12;

  const loadW = 136;
  const loadH = 66;
  const shaftHalfW = 20;
  const threadCount = Math.ceil((baseTopY - collarY + 28) / threadSpacing) + 2;

  return (
    <g>
      {/* Threaded Acme Power Screw Shaft */}
      <defs>
        <clipPath id="wasScrewShaftClip">
          <rect
            x={cx - shaftHalfW}
            y={collarY}
            width={shaftHalfW * 2}
            height={baseTopY - collarY}
          />
        </clipPath>
      </defs>

      <rect
        x={cx - shaftHalfW}
        y={collarY}
        width={shaftHalfW * 2}
        height={baseTopY - collarY}
        fill="url(#wasSteelH)"
        stroke={palette.darkStroke}
        strokeWidth="2"
      />
      <g clipPath="url(#wasScrewShaftClip)">
        {Array.from({ length: threadCount }).map((_, idx) => {
          const ty = collarY - threadSpacing + idx * threadSpacing + threadPhase;
          return (
            <g key={idx}>
              <line
                x1={cx - shaftHalfW - 2}
                y1={ty}
                x2={cx + shaftHalfW + 2}
                y2={ty + threadSpacing * 0.42}
                stroke={palette.darkStroke}
                strokeWidth="3.4"
              />
              <line
                x1={cx - shaftHalfW - 2}
                y1={ty - 1.2}
                x2={cx + shaftHalfW + 2}
                y2={ty + threadSpacing * 0.42 - 1.2}
                stroke={isDark ? '#e2e8f0' : '#f8fafc'}
                strokeWidth="1.4"
                opacity="0.85"
              />
            </g>
          );
        })}
      </g>

      {/* Heavy-Duty Flanged Cast-Iron Jack Housing */}
      <g filter="url(#wasDropShadow)">
        {/* Tapered housing body */}
        <path
          d={`M ${cx - 68} ${baseBottomY - 12} L ${cx - 44} ${baseTopY} L ${cx + 44} ${baseTopY} L ${cx + 68} ${baseBottomY - 12} Z`}
          fill="url(#wasCastIron)"
          stroke={palette.steelStroke}
          strokeWidth="2"
        />
        {/* Vertical stiffening ribs */}
        <line
          x1={cx - 32}
          y1={baseTopY + 14}
          x2={cx - 44}
          y2={baseBottomY - 16}
          stroke={palette.darkStroke}
          strokeWidth="3"
          opacity="0.5"
        />
        <line
          x1={cx + 32}
          y1={baseTopY + 14}
          x2={cx + 44}
          y2={baseBottomY - 16}
          stroke={palette.darkStroke}
          strokeWidth="3"
          opacity="0.5"
        />
        {/* Base mounting flange */}
        <rect
          x={cx - 86}
          y={baseBottomY - 12}
          width="172"
          height="12"
          rx="3"
          fill="url(#wasSteelV)"
          stroke={palette.steelStroke}
          strokeWidth="1.6"
        />
        {/* Anchor bolts */}
        {[-74, -56, 56, 74].map((dx) => (
          <rect
            key={dx}
            x={cx + dx - 4}
            y={baseBottomY - 18}
            width="8"
            height="6"
            rx="1.5"
            fill="url(#wasBronze)"
            stroke={palette.darkStroke}
            strokeWidth="1"
          />
        ))}
        {/* Bronze Thrust Nut Collar */}
        <rect
          x={cx - 36}
          y={baseTopY - 16}
          width="72"
          height="16"
          rx="4"
          fill="url(#wasBronze)"
          stroke={palette.darkStroke}
          strokeWidth="1.8"
        />
        <text
          x={cx}
          y={baseTopY + 42}
          fill={isDark ? '#e2e8f0' : '#f8fafc'}
          fontSize="10.5"
          fontWeight="800"
          textAnchor="middle"
        >
          {pick('CAST-IRON JACK BASE', 'RUMAH DONGKRAK BESI COR', '鋳鉄ジャッキ本体')}
        </text>
      </g>

      {/* Rotating Ratchet / Tommy Lever Bar */}
      <g>
        <line
          x1={cx}
          y1={collarY + 12}
          x2={cx + handleProjX}
          y2={collarY + 12 + handleDepthY}
          stroke={palette.darkStroke}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <line
          x1={cx}
          y1={collarY + 12}
          x2={cx + handleProjX}
          y2={collarY + 12 + handleDepthY}
          stroke={palette.accentBlue}
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        {/* Knurled grip */}
        <circle
          cx={cx + handleProjX}
          cy={collarY + 12 + handleDepthY}
          r={8 + Math.sin(angleRad) * 1.5}
          fill="url(#wasSteelV)"
          stroke={palette.accentBlue}
          strokeWidth="2.5"
        />
        {/* Effort Force Vector */}
        <line
          x1={cx + handleProjX}
          y1={collarY + 20 + handleDepthY}
          x2={cx + handleProjX}
          y2={collarY + 62 + handleDepthY}
          stroke={palette.accentBlue}
          strokeWidth="2.8"
          markerEnd="url(#wasArrowEffort)"
        />
        <rect
          x={cx + handleProjX - 42}
          y={collarY + 68 + handleDepthY}
          width="84"
          height="22"
          rx="11"
          fill={palette.cardFill}
          stroke={palette.accentBlue}
          strokeWidth="1.2"
        />
        <text
          x={cx + handleProjX}
          y={collarY + 83 + handleDepthY}
          fill={palette.accentBlue}
          fontSize="11"
          fontWeight="800"
          textAnchor="middle"
        >
          Fe = {calc.effortForceN.toFixed(0)} N
        </text>
      </g>

      {/* Machined Steel Thrust Collar & Saddle */}
      <rect
        x={cx - 32}
        y={collarY - 12}
        width="64"
        height="22"
        rx="4"
        fill="url(#wasSteelV)"
        stroke={palette.darkStroke}
        strokeWidth="2"
      />

      {/* Heavy Machine Load Block */}
      <g
        transform={`translate(${cx - loadW / 2}, ${collarY - 12 - loadH})`}
        filter="url(#wasDropShadow)"
      >
        <rect
          x="0"
          y="0"
          width={loadW}
          height={loadH}
          rx="8"
          fill="url(#wasCrateGrad)"
          stroke={palette.steelStroke}
          strokeWidth="2.2"
        />
        <rect
          x="2"
          y={loadH - 10}
          width={loadW - 4}
          height="8"
          rx="2"
          fill="url(#wasHazardStripes)"
        />
        <text
          x={loadW / 2}
          y="26"
          fill={palette.textPrimary}
          fontSize="14.5"
          fontWeight="800"
          textAnchor="middle"
        >
          {loadMassKg} kg
        </text>
        <text
          x={loadW / 2}
          y="44"
          fill={palette.textMuted}
          fontSize="11"
          fontWeight="700"
          textAnchor="middle"
        >
          {calc.loadForceN.toFixed(0)} N
        </text>

        {/* Downward Load Vector */}
        <line
          x1={loadW / 2}
          y1="-32"
          x2={loadW / 2}
          y2="-4"
          stroke={palette.accentAmber}
          strokeWidth="2.8"
          markerEnd="url(#wasArrowLoad)"
        />
      </g>

      {/* CAD Telemetry & Self-Locking HUD Card (Top Right) */}
      <g transform="translate(500, 26)" filter="url(#wasDropShadow)">
        <rect
          x="0"
          y="0"
          width="234"
          height="186"
          rx="16"
          fill={palette.cardFill}
          stroke={palette.cardStroke}
          strokeWidth="1.3"
        />
        <text x="16" y="26" fill={palette.textPrimary} fontSize="12.5" fontWeight="800">
          {pick('POWER SCREW JACK', 'DONGKRAK ULIR DAYA', '送りねじジャッキ')}
        </text>
        <line x1="16" y1="36" x2="218" y2="36" stroke={palette.cardStroke} strokeWidth="1" />

        <text x="16" y="58" fill={palette.accentBlue} fontSize="11.5" fontWeight="700">
          R_handle = {handleRadiusMm} mm
        </text>
        <text x="16" y="78" fill={palette.accentAmber} fontSize="11.5" fontWeight="700">
          Pitch p = {secondaryMm} mm/rev
        </text>
        <text x="16" y="99" fill={palette.textMuted} fontSize="11.5" fontWeight="600">
          IMA = {calc.ima.toFixed(1)} : 1
        </text>
        <text x="16" y="119" fill={palette.accentEmerald} fontSize="11.5" fontWeight="700">
          AMA = {calc.ama.toFixed(1)} : 1 (η = {efficiencyPct}%)
        </text>

        {/* Self-Locking Pill */}
        <rect
          x="16"
          y="138"
          width="202"
          height="30"
          rx="15"
          fill={
            calc.isSelfLocking
              ? isDark
                ? 'rgba(16,185,129,0.2)'
                : '#d1fae5'
              : isDark
              ? 'rgba(244,63,94,0.2)'
              : '#ffe4e6'
          }
          stroke={calc.isSelfLocking ? palette.accentEmerald : palette.accentRose}
          strokeWidth="1.3"
        />
        <text
          x="117"
          y="157"
          fill={calc.isSelfLocking ? palette.accentEmerald : palette.accentRose}
          fontSize="10.5"
          fontWeight="800"
          textAnchor="middle"
        >
          {calc.isSelfLocking
            ? pick('SELF-LOCKING (η < 50%)', 'SELF-LOCKING (η < 50%)', 'セルフロック (η < 50%)')
            : pick('BACK-DRIVE RISK (η ≥ 50%)', 'RISIKO TURUN SENDIRI (η ≥ 50%)', '逆転リスク (η ≥ 50%)')}
        </text>
      </g>
    </g>
  );
}
