import { useRef, useState, useCallback, useMemo } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import type { LeverAnalysis } from './leverPhysics';

interface LeverSvgProps {
  analysis: LeverAnalysis;
  onChangeLoadArm: (armM: number) => void;
  onChangeEffortArm: (armM: number) => void;
}

const SVG_W = 860;
const SVG_H = 440;
const MAX_ARM_M = 2.5;
const MIN_ARM_M = 0.2;

export function LeverSvg({
  analysis,
  onChangeLoadArm,
  onChangeEffortArm,
}: LeverSvgProps) {
  const { theme } = useTheme();
  const { pick } = useLanguage();
  const isDark = theme === 'dark';

  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState<'load' | 'effort' | null>(null);

  const {
    inputs,
    loadForceN,
    loadTorqueNm,
    appliedTorqueNm,
    netTorqueNm,
    isBalanced,
    equilibriumState,
    tiltAngleDeg,
  } = analysis;

  const { leverClass, loadMassKg, loadArmM, effortArmM, appliedEffortN } = inputs;
  const isClass1 = leverClass === 'class-1';

  // Fulcrum screen coordinates & scale
  const fulcrumX = isClass1 ? 430 : 128;
  const fulcrumY = 236;
  const pxPerM = isClass1 ? 128 : 250;

  // Bar local extents relative to fulcrumX
  const barLeftLocal = isClass1 ? -344 : -30;
  const barRightLocal = isClass1 ? 344 : 655;

  // Positions in bar-local X coordinates
  const loadLocalX = isClass1 ? -loadArmM * pxPerM : loadArmM * pxPerM;
  const effortLocalX = effortArmM * pxPerM;

  // Force arrow lengths (clamped for clean visual scaling)
  const loadArrowLen = Math.min(106, Math.max(36, 26 + loadForceN * 0.08));
  const effortArrowLen = Math.min(
    106,
    appliedEffortN <= 0.5 ? 0 : Math.max(34, 26 + appliedEffortN * 0.08)
  );

  // Calibration weight block size scales gently with mass
  const blockW = Math.min(58, Math.max(36, 30 + loadMassKg * 0.28));
  const blockH = Math.min(54, Math.max(34, 28 + loadMassKg * 0.24));

  // Theme-aware Material You CAD engineering palette
  const palette = useMemo(
    () => ({
      bg: 'var(--md-surface-container-lowest)',
      grid: 'var(--md-outline-variant)',
      cardFill: 'var(--md-surface-container)',
      cardStroke: 'var(--md-outline-variant)',
      textPrimary: 'var(--md-on-surface)',
      textSecondary: 'var(--md-on-surface-variant)',
      floorFill: 'var(--md-surface-container)',
      floorStroke: 'var(--md-outline-variant)',
      barStroke: isDark ? '#94a3b8' : '#475569',
      pedestalStroke: isDark ? '#64748b' : '#334155',
      tick: isDark ? '#e2e8f0' : '#1e293b',
      tickText: isDark ? '#94a3b8' : '#475569',
      loadColor: isDark ? '#fbbf24' : '#d97706',
      loadDark: isDark ? '#b45309' : '#92400e',
      loadBg: isDark ? 'rgba(245, 158, 11, 0.16)' : 'rgba(217, 119, 6, 0.12)',
      effortColor: isDark ? '#38bdf8' : '#0284c7',
      effortDark: isDark ? '#0369a1' : '#075985',
      effortBg: isDark ? 'rgba(56, 189, 248, 0.16)' : 'rgba(2, 132, 199, 0.12)',
      balancedColor: isDark ? '#34d399' : '#059669',
      balancedBg: isDark ? 'rgba(16, 185, 129, 0.16)' : 'rgba(5, 150, 105, 0.12)',
      dimLine: isDark ? '#64748b' : '#94a3b8',
    }),
    [isDark]
  );

  // Convert pointer event to arm length in meters along the tilted bar
  const pointerToArmM = useCallback(
    (clientX: number, clientY: number, target: 'load' | 'effort') => {
      const svg = svgRef.current;
      if (!svg) return null;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;

      const svgX = ((clientX - rect.left) / rect.width) * SVG_W;
      const svgY = ((clientY - rect.top) / rect.height) * SVG_H;

      const dx = svgX - fulcrumX;
      const dy = svgY - fulcrumY;
      const rad = (tiltAngleDeg * Math.PI) / 180;
      const localX = dx * Math.cos(rad) + dy * Math.sin(rad);

      const rawM = isClass1 && target === 'load' ? -localX / pxPerM : localX / pxPerM;
      const clamped = Math.max(MIN_ARM_M, Math.min(MAX_ARM_M, rawM));
      return Math.round(clamped * 20) / 20;
    },
    [fulcrumX, fulcrumY, tiltAngleDeg, isClass1, pxPerM]
  );

  const handlePointerDown = useCallback(
    (target: 'load' | 'effort') => (e: React.PointerEvent<SVGGElement>) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(target);
    },
    []
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!dragging) return;
      const armM = pointerToArmM(e.clientX, e.clientY, dragging);
      if (armM === null) return;
      if (dragging === 'load') {
        onChangeLoadArm(armM);
      } else {
        onChangeEffortArm(armM);
      }
    },
    [dragging, pointerToArmM, onChangeLoadArm, onChangeEffortArm]
  );

  const handlePointerUp = useCallback(() => {
    setDragging(null);
  }, []);

  // Ruler graduation ticks
  const ticks = useMemo(() => {
    const items: { x: number; label: string; major: boolean }[] = [];
    if (isClass1) {
      for (let m = -2.5; m <= 2.501; m += 0.25) {
        const rounded = Math.round(m * 100) / 100;
        if (Math.abs(rounded) < 0.01) continue;
        const major = Math.abs(rounded % 0.5) < 0.01;
        items.push({
          x: rounded * pxPerM,
          label: `${Math.abs(rounded).toFixed(1)}`,
          major,
        });
      }
    } else {
      for (let m = 0.25; m <= 2.501; m += 0.25) {
        const rounded = Math.round(m * 100) / 100;
        const major = Math.abs(rounded % 0.5) < 0.01;
        items.push({
          x: rounded * pxPerM,
          label: `${rounded.toFixed(1)}`,
          major,
        });
      }
    }
    return items;
  }, [isClass1, pxPerM]);

  const statusColor = isBalanced
    ? palette.balancedColor
    : equilibriumState === 'effort-heavy'
    ? palette.effortColor
    : palette.loadColor;

  const statusBg = isBalanced
    ? palette.balancedBg
    : equilibriumState === 'effort-heavy'
    ? palette.effortBg
    : palette.loadBg;

  const statusLabel = isBalanced
    ? pick('EQUILIBRIUM (Στ ≈ 0)', 'SEIMBANG (Στ ≈ 0)', '釣り合い (Στ ≈ 0)')
    : equilibriumState === 'effort-heavy'
    ? pick('EFFORT DOMINANT', 'KUASA DOMINAN', '力点優勢')
    : pick('LOAD DOMINANT', 'BEBAN DOMINAN', '作用点優勢');

  return (
    <div className="relative w-full overflow-hidden rounded-[24px] border border-[var(--md-outline-variant)] shadow-sm">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="block h-auto w-full select-none touch-none"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <defs>
          {/* CAD Blueprint Grid */}
          <pattern id="leverCadGrid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke={palette.grid}
              strokeWidth="0.6"
              opacity="0.45"
            />
            <path
              d="M 140 0 L 0 0 0 140"
              fill="none"
              stroke={palette.grid}
              strokeWidth="1"
              opacity="0.55"
            />
          </pattern>

          {/* Machined Brushed-Steel Lever Bar Gradient */}
          <linearGradient id="leverBeamGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isDark ? '#94a3b8' : '#f1f5f9'} />
            <stop offset="28%" stopColor={isDark ? '#475569' : '#cbd5e1'} />
            <stop offset="72%" stopColor={isDark ? '#334155' : '#94a3b8'} />
            <stop offset="100%" stopColor={isDark ? '#1e293b' : '#64748b'} />
          </linearGradient>

          {/* Cast-Iron A-Frame Fulcrum Gradient */}
          <linearGradient id="fulcrumIronGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isDark ? '#475569' : '#94a3b8'} />
            <stop offset="50%" stopColor={isDark ? '#334155' : '#64748b'} />
            <stop offset="100%" stopColor={isDark ? '#1e293b' : '#475569'} />
          </linearGradient>

          {/* Brass / Bronze Pivot Bushing Gradient */}
          <radialGradient id="brassPinGrad" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="55%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </radialGradient>

          {/* Cast-Iron Calibration Mass Gradient */}
          <linearGradient id="massBlockGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isDark ? '#78350f' : '#fef3c7'} />
            <stop offset="45%" stopColor={isDark ? '#451a03' : '#fde68a'} />
            <stop offset="100%" stopColor={isDark ? '#291509' : '#f59e0b'} />
          </linearGradient>

          {/* Subtle CAD Drop Shadow */}
          <filter id="cadShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow
              dx="0"
              dy="3"
              stdDeviation="3.5"
              floodColor="#000000"
              floodOpacity={isDark ? '0.45' : '0.16'}
            />
          </filter>

          {/* Vector Arrowheads */}
          <marker
            id="leverArrowLoad"
            viewBox="0 0 10 10"
            refX="7.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill={palette.loadColor} />
          </marker>
          <marker
            id="leverArrowEffort"
            viewBox="0 0 10 10"
            refX="7.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill={palette.effortColor} />
          </marker>
        </defs>

        {/* CAD Blueprint Background */}
        <rect width={SVG_W} height={SVG_H} fill={palette.bg} />
        <rect width={SVG_W} height={SVG_H} fill="url(#leverCadGrid)" opacity="0.4" />

        {/* Floor Datum Slab */}
        <rect
          x="16"
          y="338"
          width={SVG_W - 32}
          height="24"
          rx="6"
          fill={palette.floorFill}
          stroke={palette.floorStroke}
          strokeWidth="1.2"
        />
        <line
          x1="28"
          y1="338"
          x2={SVG_W - 28}
          y2="338"
          stroke={palette.pedestalStroke}
          strokeWidth="1.5"
          opacity="0.5"
        />

        {/* Top-Left CAD Title Block */}
        <g transform="translate(22, 18)">
          <text
            x="0"
            y="14"
            fill={palette.textPrimary}
            fontSize="13.5"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {leverClass === 'class-1'
              ? pick(
                  'CLASS 1 LEVER — FULCRUM BETWEEN EFFORT & LOAD',
                  'TUAS KELAS 1 — TITIK TUMPU DI TENGAH',
                  '第1種てこ — 支点が中央'
                )
              : leverClass === 'class-2'
              ? pick(
                  'CLASS 2 LEVER — LOAD BETWEEN FULCRUM & EFFORT',
                  'TUAS KELAS 2 — BEBAN DI TENGAH',
                  '第2種てこ — 作用点が中央'
                )
              : pick(
                  'CLASS 3 LEVER — EFFORT BETWEEN FULCRUM & LOAD',
                  'TUAS KELAS 3 — KUASA DI TENGAH',
                  '第3種てこ — 力点が中央'
                )}
          </text>
          <text
            x="0"
            y="32"
            fill={palette.textSecondary}
            fontSize="10.5"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {pick(
              'Drag Load or Effort collars along the graduated beam to adjust moment arms',
              'Geser kerah Beban atau Kuasa di sepanjang batang berskala untuk mengatur lengan momen',
              '目盛り付きバー上の荷重・力点カラーをドラッグして腕の長さを調整'
            )}
          </text>
        </g>

        {/* Top-Right Equilibrium Status Pill */}
        <g transform={`translate(${SVG_W - 246}, 16)`} filter="url(#cadShadow)">
          <rect
            x="0"
            y="0"
            width="226"
            height="46"
            rx="14"
            fill={palette.cardFill}
            stroke={statusColor}
            strokeWidth="1.5"
          />
          <rect x="0" y="0" width="226" height="46" rx="14" fill={statusBg} />
          <circle cx="18" cy="17" r="4.5" fill={statusColor} />
          <text
            x="30"
            y="20.5"
            fill={statusColor}
            fontSize="11"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {statusLabel}
          </text>
          <text
            x="14"
            y="37"
            fill={palette.textSecondary}
            fontSize="10.5"
            fontWeight="700"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {`Στ = ${netTorqueNm >= 0 ? '+' : ''}${netTorqueNm.toFixed(1)} N·m  |  θ = ${tiltAngleDeg >= 0 ? '+' : ''}${tiltAngleDeg.toFixed(1)}°`}
          </text>
        </g>

        {/* Horizontal 0° Reference Datum Line */}
        <line
          x1={26}
          y1={fulcrumY}
          x2={SVG_W - 26}
          y2={fulcrumY}
          stroke={palette.dimLine}
          strokeWidth="1"
          strokeDasharray="5 5"
          opacity={0.45}
        />

        {/* Engraved Protractor Scale & Torque Arcs around Fulcrum */}
        <g transform={`translate(${fulcrumX}, ${fulcrumY})`}>
          {/* Protractor outer arc */}
          <path
            d={
              isClass1
                ? 'M -86 -26 A 90 90 0 0 1 86 -26'
                : 'M 76 -48 A 90 90 0 0 1 76 48'
            }
            fill="none"
            stroke={palette.dimLine}
            strokeWidth="1"
            strokeDasharray="2 3"
            opacity="0.65"
          />

          {/* Load Torque Arc */}
          {loadTorqueNm > 1 && (
            <g opacity={0.92}>
              <path
                d={
                  isClass1
                    ? 'M -52 -20 A 56 56 0 0 0 -52 20'
                    : 'M 52 -20 A 56 56 0 0 1 52 20'
                }
                fill="none"
                stroke={palette.loadColor}
                strokeWidth="2.6"
                markerEnd="url(#leverArrowLoad)"
              />
              <g transform={`translate(${isClass1 ? -114 : 62}, -10)`}>
                <rect
                  width="64"
                  height="20"
                  rx="8"
                  fill={palette.cardFill}
                  stroke={palette.loadColor}
                  strokeWidth="1.2"
                />
                <text
                  x="32"
                  y="13.5"
                  textAnchor="middle"
                  fill={palette.loadColor}
                  fontSize="9.8"
                  fontWeight="800"
                  fontFamily="var(--font-mono), ui-monospace, monospace"
                >
                  {`τ_l ${loadTorqueNm.toFixed(0)}`}
                </text>
              </g>
            </g>
          )}

          {/* Effort Torque Arc */}
          {appliedTorqueNm > 1 && (
            <g opacity={0.92}>
              <path
                d={
                  isClass1
                    ? 'M 52 -20 A 56 56 0 0 1 52 20'
                    : 'M 74 22 A 78 78 0 0 0 74 -22'
                }
                fill="none"
                stroke={palette.effortColor}
                strokeWidth="2.6"
                markerEnd="url(#leverArrowEffort)"
              />
              <g transform={`translate(${isClass1 ? 58 : 78}, ${isClass1 ? -10 : -38})`}>
                <rect
                  width="64"
                  height="20"
                  rx="8"
                  fill={palette.cardFill}
                  stroke={palette.effortColor}
                  strokeWidth="1.2"
                />
                <text
                  x="32"
                  y="13.5"
                  textAnchor="middle"
                  fill={palette.effortColor}
                  fontSize="9.8"
                  fontWeight="800"
                  fontFamily="var(--font-mono), ui-monospace, monospace"
                >
                  {`τ_e ${appliedTorqueNm.toFixed(0)}`}
                </text>
              </g>
            </g>
          )}
        </g>

        {/* Heavy Bolted A-Frame Cast-Iron Fulcrum Pedestal */}
        <g transform={`translate(${fulcrumX}, ${fulcrumY})`} filter="url(#cadShadow)">
          {/* Main A-frame legs */}
          <path
            d="M -14 0 L -34 90 L -16 90 L -5 24 L 5 24 L 16 90 L 34 90 L 14 0 Z"
            fill="url(#fulcrumIronGrad)"
            stroke={palette.pedestalStroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Cross web gusset */}
          <rect
            x="-18"
            y="54"
            width="36"
            height="10"
            rx="2"
            fill={isDark ? '#1e293b' : '#475569'}
            stroke={palette.pedestalStroke}
            strokeWidth="1.2"
          />
          {/* Top bearing housing */}
          <circle
            cx="0"
            cy="0"
            r="14"
            fill="url(#fulcrumIronGrad)"
            stroke={palette.pedestalStroke}
            strokeWidth="1.8"
          />
          {/* Machined steel baseplate + anchor bolts */}
          <rect
            x="-48"
            y="90"
            width="96"
            height="12"
            rx="3"
            fill="url(#leverBeamGrad)"
            stroke={palette.pedestalStroke}
            strokeWidth="1.5"
          />
          <circle cx="-38" cy="96" r="2.5" fill={palette.pedestalStroke} />
          <circle cx="38" cy="96" r="2.5" fill={palette.pedestalStroke} />

          {/* Pedestal Label */}
          <rect
            x="-38"
            y="112"
            width="76"
            height="18"
            rx="6"
            fill={palette.cardFill}
            stroke={palette.cardStroke}
            strokeWidth="1"
          />
          <text
            x="0"
            y="124.5"
            textAnchor="middle"
            fill={palette.textSecondary}
            fontSize="9.5"
            fontWeight="800"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {pick('FULCRUM', 'TUMPUAN', '支点')}
          </text>
        </g>

        {/* Tilting Graduated Steel Lever Assembly */}
        <g
          transform={`translate(${fulcrumX}, ${fulcrumY}) rotate(${tiltAngleDeg})`}
          style={{
            transition: dragging ? 'none' : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Main Machined Lever Bar */}
          <g filter="url(#cadShadow)">
            <rect
              x={barLeftLocal}
              y={-11}
              width={barRightLocal - barLeftLocal}
              height={22}
              rx={7}
              fill="url(#leverBeamGrad)"
              stroke={palette.barStroke}
              strokeWidth="1.8"
            />
            {/* Recessed neutral-axis channel */}
            <line
              x1={barLeftLocal + 12}
              y1={0}
              x2={barRightLocal - 12}
              y2={0}
              stroke={palette.barStroke}
              strokeWidth="1"
              opacity="0.45"
            />
          </g>

          {/* Precision Meter Graduation Ticks */}
          {ticks.map((t, i) => (
            <g key={i} transform={`translate(${t.x}, 0)`}>
              <line
                x1="0"
                y1={t.major ? -11 : -6}
                x2="0"
                y2={t.major ? 11 : 6}
                stroke={palette.tick}
                strokeWidth={t.major ? 1.6 : 1}
                opacity={t.major ? 0.85 : 0.45}
              />
              {t.major && (
                <text
                  x="0"
                  y="24"
                  textAnchor="middle"
                  fill={palette.tickText}
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="var(--font-mono), ui-monospace, monospace"
                >
                  {t.label}m
                </text>
              )}
            </g>
          ))}

          {/* Dimension Callout: Load Arm (L_l) */}
          <g transform="translate(0, 38)">
            <line
              x1="0"
              y1="0"
              x2={loadLocalX}
              y2="0"
              stroke={palette.loadColor}
              strokeWidth="1.6"
              strokeDasharray="4 2"
            />
            <line x1="0" y1="-5" x2="0" y2="5" stroke={palette.loadColor} strokeWidth="1.6" />
            <line
              x1={loadLocalX}
              y1="-5"
              x2={loadLocalX}
              y2="5"
              stroke={palette.loadColor}
              strokeWidth="1.6"
            />
            <g transform={`translate(${loadLocalX / 2 - 34}, -9)`}>
              <rect
                width="68"
                height="18"
                rx="6"
                fill={palette.cardFill}
                stroke={palette.loadColor}
                strokeWidth="1.2"
              />
              <text
                x="34"
                y="12.5"
                textAnchor="middle"
                fill={palette.loadColor}
                fontSize="9.8"
                fontWeight="800"
                fontFamily="var(--font-mono), ui-monospace, monospace"
              >
                {`L_l=${loadArmM.toFixed(2)}m`}
              </text>
            </g>
          </g>

          {/* Dimension Callout: Effort Arm (L_e) */}
          <g transform="translate(0, -34)">
            <line
              x1="0"
              y1="0"
              x2={effortLocalX}
              y2="0"
              stroke={palette.effortColor}
              strokeWidth="1.6"
              strokeDasharray="4 2"
            />
            <line x1="0" y1="-5" x2="0" y2="5" stroke={palette.effortColor} strokeWidth="1.6" />
            <line
              x1={effortLocalX}
              y1="-5"
              x2={effortLocalX}
              y2="5"
              stroke={palette.effortColor}
              strokeWidth="1.6"
            />
            <g transform={`translate(${effortLocalX / 2 - 34}, -9)`}>
              <rect
                width="68"
                height="18"
                rx="6"
                fill={palette.cardFill}
                stroke={palette.effortColor}
                strokeWidth="1.2"
              />
              <text
                x="34"
                y="12.5"
                textAnchor="middle"
                fill={palette.effortColor}
                fontSize="9.8"
                fontWeight="800"
                fontFamily="var(--font-mono), ui-monospace, monospace"
              >
                {`L_e=${effortArmM.toFixed(2)}m`}
              </text>
            </g>
          </g>

          {/* Draggable LOAD Assembly: Calibration Mass Block + Machined Collar + Vector */}
          <g
            transform={`translate(${loadLocalX}, 0)`}
            onPointerDown={handlePointerDown('load')}
            style={{ cursor: 'ew-resize' }}
          >
            {/* Generous hit target */}
            <rect x="-32" y="-70" width="64" height="140" fill="transparent" />

            {/* Calibration Weight Block with Top Lifting Handle */}
            <g filter="url(#cadShadow)">
              <path
                d={`M -10 ${-11 - blockH} L -10 ${-18 - blockH} Q 0 ${-23 - blockH} 10 ${-18 - blockH} L 10 ${-11 - blockH}`}
                fill="none"
                stroke={palette.loadColor}
                strokeWidth="2.5"
              />
              <rect
                x={-blockW / 2}
                y={-11 - blockH}
                width={blockW}
                height={blockH}
                rx="6"
                fill="url(#massBlockGrad)"
                stroke={palette.loadColor}
                strokeWidth="2"
              />
              {/* Chamfer highlight */}
              <line
                x1={-blockW / 2 + 5}
                y1={-7 - blockH}
                x2={blockW / 2 - 5}
                y2={-7 - blockH}
                stroke="#ffffff"
                strokeWidth="1.4"
                opacity="0.35"
              />
              <text
                x="0"
                y={-11 - blockH / 2 + 4}
                textAnchor="middle"
                fill={isDark ? '#fef3c7' : '#78350f'}
                fontSize="11.5"
                fontWeight="900"
                fontFamily="var(--font-mono), ui-monospace, monospace"
              >
                {`${loadMassKg.toFixed(0)} kg`}
              </text>
            </g>

            {/* Machined Slide Collar */}
            <rect
              x="-8"
              y="-14"
              width="16"
              height="28"
              rx="4"
              fill={palette.loadColor}
              stroke={palette.loadDark}
              strokeWidth="1.5"
            />
            <circle cx="0" cy="0" r="3" fill="#ffffff" opacity="0.85" />

            {/* Downward Load Force Vector + Pill */}
            <line
              x1="0"
              y1="15"
              x2="0"
              y2={15 + loadArrowLen}
              stroke={palette.loadColor}
              strokeWidth="3.5"
              markerEnd="url(#leverArrowLoad)"
            />
            <g transform={`translate(-44, ${24 + loadArrowLen})`}>
              <rect
                width="88"
                height="20"
                rx="8"
                fill={palette.cardFill}
                stroke={palette.loadColor}
                strokeWidth="1.3"
              />
              <text
                x="44"
                y="13.5"
                textAnchor="middle"
                fill={palette.loadColor}
                fontSize="10.2"
                fontWeight="800"
                fontFamily="var(--font-mono), ui-monospace, monospace"
              >
                {`F_l = ${loadForceN.toFixed(0)} N`}
              </text>
            </g>
          </g>

          {/* Draggable EFFORT Assembly: Machined Collar + Actuator Grip + Vector */}
          <g
            transform={`translate(${effortLocalX}, 0)`}
            onPointerDown={handlePointerDown('effort')}
            style={{ cursor: 'ew-resize' }}
          >
            <rect x="-32" y="-70" width="64" height="140" fill="transparent" />

            {/* Machined Slide Collar */}
            <rect
              x="-8"
              y="-14"
              width="16"
              height="28"
              rx="4"
              fill={palette.effortColor}
              stroke={palette.effortDark}
              strokeWidth="1.5"
            />
            <circle cx="0" cy="0" r="3" fill="#ffffff" opacity="0.85" />

            {/* Effort Force Vector (Downward in Class 1, Upward in Class 2/3) */}
            {effortArrowLen > 0 ? (
              <>
                <line
                  x1="0"
                  y1={isClass1 ? 15 : -15}
                  x2="0"
                  y2={isClass1 ? 15 + effortArrowLen : -15 - effortArrowLen}
                  stroke={palette.effortColor}
                  strokeWidth="3.5"
                  markerEnd="url(#leverArrowEffort)"
                />
                <g
                  transform={`translate(-46, ${
                    isClass1 ? 24 + effortArrowLen : -42 - effortArrowLen
                  })`}
                >
                  <rect
                    width="92"
                    height="20"
                    rx="8"
                    fill={palette.cardFill}
                    stroke={palette.effortColor}
                    strokeWidth="1.3"
                  />
                  <text
                    x="46"
                    y="13.5"
                    textAnchor="middle"
                    fill={palette.effortColor}
                    fontSize="10.2"
                    fontWeight="800"
                    fontFamily="var(--font-mono), ui-monospace, monospace"
                  >
                    {`F_e = ${appliedEffortN.toFixed(1)} N`}
                  </text>
                </g>
              </>
            ) : (
              <g transform={`translate(-36, ${isClass1 ? 24 : -42})`}>
                <rect
                  width="72"
                  height="20"
                  rx="8"
                  fill={palette.cardFill}
                  stroke={palette.effortColor}
                  strokeWidth="1.2"
                />
                <text
                  x="36"
                  y="13.5"
                  textAnchor="middle"
                  fill={palette.effortColor}
                  fontSize="10"
                  fontWeight="800"
                  fontFamily="var(--font-mono), ui-monospace, monospace"
                >
                  F_e = 0 N
                </text>
              </g>
            )}
          </g>

          {/* Precision Brass Fulcrum Pivot Pin */}
          <circle
            cx="0"
            cy="0"
            r="7.5"
            fill="url(#brassPinGrad)"
            stroke={palette.pedestalStroke}
            strokeWidth="1.8"
          />
          <circle cx="0" cy="0" r="2.5" fill="#1e293b" opacity="0.6" />
        </g>

        {/* Bottom Legend Strip */}
        <g transform={`translate(24, ${SVG_H - 18})`}>
          <circle cx="6" cy="-4" r="4.5" fill={palette.loadColor} />
          <text
            x="16"
            y="0"
            fill={palette.textSecondary}
            fontSize="10.5"
            fontWeight="600"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {pick('Load Mass & Moment Arm (L_l)', 'Massa Beban & Lengan (L_l)', '荷重質量・作用点腕 (L_l)')}
          </text>

          <circle cx="220" cy="-4" r="4.5" fill={palette.effortColor} />
          <text
            x="230"
            y="0"
            fill={palette.textSecondary}
            fontSize="10.5"
            fontWeight="600"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {pick('Applied Effort & Moment Arm (L_e)', 'Gaya Kuasa & Lengan (L_e)', '操作力・力点腕 (L_e)')}
          </text>
        </g>
      </svg>
    </div>
  );
}
