import { useRef, useState, useCallback, useMemo } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import type { LeverAnalysis } from './leverPhysics';

interface LeverSvgProps {
  analysis: LeverAnalysis;
  onChangeLoadArm: (armM: number) => void;
  onChangeEffortArm: (armM: number) => void;
}

const SVG_W = 840;
const SVG_H = 420;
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
  const fulcrumX = isClass1 ? 420 : 120;
  const fulcrumY = 232;
  const pxPerM = isClass1 ? 124 : 244;

  // Bar local extents relative to fulcrumX
  const barLeftLocal = isClass1 ? -335 : -28;
  const barRightLocal = isClass1 ? 335 : 640;

  // Positions in bar-local X coordinates
  const loadLocalX = isClass1 ? -loadArmM * pxPerM : loadArmM * pxPerM;
  const effortLocalX = effortArmM * pxPerM;

  // Force arrow lengths (clamped for clean visual scaling)
  const loadArrowLen = Math.min(110, Math.max(34, 24 + loadForceN * 0.085));
  const effortArrowLen = Math.min(
    110,
    appliedEffortN <= 0.5 ? 0 : Math.max(30, 24 + appliedEffortN * 0.085)
  );

  // Mass block size scales gently with mass
  const blockSize = Math.min(54, Math.max(30, 26 + loadMassKg * 0.28));

  // Theme palette
  const c = useMemo(
    () =>
      isDark
        ? {
            bg: '#0b1120',
            grid: 'rgba(148, 163, 184, 0.08)',
            ground: '#1e293b',
            groundStroke: '#334155',
            fulcrumFill: '#475569',
            fulcrumStroke: '#94a3b8',
            barFill: '#334155',
            barTop: '#64748b',
            barStroke: '#94a3b8',
            tick: '#cbd5e1',
            tickText: '#94a3b8',
            loadColor: '#f59e0b',
            loadBg: 'rgba(245, 158, 11, 0.16)',
            effortColor: '#38bdf8',
            effortBg: 'rgba(56, 189, 248, 0.16)',
            balancedColor: '#34d399',
            balancedBg: 'rgba(16, 185, 129, 0.16)',
            textMain: '#f1f5f9',
            textMuted: '#94a3b8',
            dimLine: '#64748b',
          }
        : {
            bg: '#f8fafc',
            grid: 'rgba(15, 23, 42, 0.05)',
            ground: '#e2e8f0',
            groundStroke: '#cbd5e1',
            fulcrumFill: '#64748b',
            fulcrumStroke: '#334155',
            barFill: '#cbd5e1',
            barTop: '#94a3b8',
            barStroke: '#475569',
            tick: '#334155',
            tickText: '#475569',
            loadColor: '#d97706',
            loadBg: 'rgba(217, 119, 6, 0.12)',
            effortColor: '#0284c7',
            effortBg: 'rgba(2, 132, 199, 0.12)',
            balancedColor: '#059669',
            balancedBg: 'rgba(5, 150, 105, 0.12)',
            textMain: '#0f172a',
            textMuted: '#475569',
            dimLine: '#94a3b8',
          },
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

      let rawM: number;
      if (isClass1 && target === 'load') {
        rawM = -localX / pxPerM;
      } else {
        rawM = localX / pxPerM;
      }

      const clamped = Math.max(MIN_ARM_M, Math.min(MAX_ARM_M, rawM));
      return Math.round(clamped * 20) / 20; // Snap to 0.05 m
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
    ? c.balancedColor
    : equilibriumState === 'effort-heavy'
    ? c.effortColor
    : c.loadColor;

  const statusBg = isBalanced
    ? c.balancedBg
    : equilibriumState === 'effort-heavy'
    ? c.effortBg
    : c.loadBg;

  const statusLabel = isBalanced
    ? pick('EQUILIBRIUM (Στ ≈ 0)', 'SEIMBANG (Στ ≈ 0)', '釣り合い (Στ ≈ 0)')
    : equilibriumState === 'effort-heavy'
    ? pick('EFFORT DOMINANT', 'KUASA DOMINAN', '力点優勢')
    : pick('LOAD DOMINANT', 'BEBAN DOMINAN', '作用点優勢');

  return (
    <div className="relative w-full overflow-hidden rounded-[22px] border border-[var(--md-outline-variant)]">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="block h-auto w-full select-none touch-none"
        style={{ background: c.bg }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <defs>
          {/* Subtle engineering grid */}
          <pattern id="lever-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke={c.grid}
              strokeWidth="1"
            />
          </pattern>

          {/* Arrowhead markers */}
          <marker
            id="arrow-load"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={c.loadColor} />
          </marker>
          <marker
            id="arrow-effort"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={c.effortColor} />
          </marker>
        </defs>

        {/* Background Grid */}
        <rect width={SVG_W} height={SVG_H} fill="url(#lever-grid)" />

        {/* Header Info & Equilibrium Badge */}
        <g transform="translate(20, 18)">
          <text
            x="0"
            y="14"
            fill={c.textMain}
            fontSize="13"
            fontWeight="700"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {leverClass === 'class-1'
              ? pick('Class 1 Lever: Fulcrum Between Effort & Load', 'Tuas Kelas 1: Titik Tumpu di Tengah', '第1種てこ：支点が中央')
              : leverClass === 'class-2'
              ? pick('Class 2 Lever: Load Between Fulcrum & Effort', 'Tuas Kelas 2: Beban di Tengah', '第2種てこ：作用点が中央')
              : pick('Class 3 Lever: Effort Between Fulcrum & Load', 'Tuas Kelas 3: Kuasa di Tengah', '第3種てこ：力点が中央')}
          </text>
          <text
            x="0"
            y="32"
            fill={c.textMuted}
            fontSize="11"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
          >
            {pick(
              'Drag Load or Effort handles along the bar to adjust lever arms',
              'Geser pegangan Beban atau Kuasa di sepanjang batang',
              'バー上の荷重・力点ハンドルをドラッグして腕の長さを調整'
            )}
          </text>
        </g>

        {/* Equilibrium & Tilt Badge */}
        <g transform={`translate(${SVG_W - 228}, 16)`}>
          <rect
            x="0"
            y="0"
            width="210"
            height="42"
            rx="12"
            fill={statusBg}
            stroke={statusColor}
            strokeWidth="1.2"
          />
          <circle cx="16" cy="21" r="4.5" fill={statusColor} />
          <text
            x="28"
            y="18"
            fill={statusColor}
            fontSize="11"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {statusLabel}
          </text>
          <text
            x="28"
            y="33"
            fill={c.textMuted}
            fontSize="10.5"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
          >
            {`Στ = ${netTorqueNm >= 0 ? '+' : ''}${netTorqueNm.toFixed(1)} N·m  |  θ = ${tiltAngleDeg >= 0 ? '+' : ''}${tiltAngleDeg.toFixed(1)}°`}
          </text>
        </g>

        {/* Horizontal Reference Line (0° datum) */}
        <line
          x1={30}
          y1={fulcrumY}
          x2={SVG_W - 30}
          y2={fulcrumY}
          stroke={c.dimLine}
          strokeWidth="1"
          strokeDasharray="4 4"
          opacity={0.45}
        />

        {/* Torque Arc Indicators around Fulcrum */}
        <g transform={`translate(${fulcrumX}, ${fulcrumY})`}>
          {/* Load Torque Arc */}
          {loadTorqueNm > 1 && (
            <g opacity={0.85}>
              <path
                d={
                  isClass1
                    ? 'M -46 -18 A 50 50 0 0 0 -46 18'
                    : 'M 46 -18 A 50 50 0 0 1 46 18'
                }
                fill="none"
                stroke={c.loadColor}
                strokeWidth="2.5"
                markerEnd="url(#arrow-load)"
              />
              <text
                x={isClass1 ? -58 : 58}
                y="4"
                textAnchor={isClass1 ? 'end' : 'start'}
                fill={c.loadColor}
                fontSize="10.5"
                fontWeight="700"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
              >
                {`τ_l=${loadTorqueNm.toFixed(0)} N·m`}
              </text>
            </g>
          )}

          {/* Effort Torque Arc */}
          {appliedTorqueNm > 1 && (
            <g opacity={0.85}>
              <path
                d={
                  isClass1
                    ? 'M 46 -18 A 50 50 0 0 1 46 18'
                    : 'M 66 20 A 68 68 0 0 0 66 -20'
                }
                fill="none"
                stroke={c.effortColor}
                strokeWidth="2.5"
                markerEnd="url(#arrow-effort)"
              />
              <text
                x={isClass1 ? 58 : 76}
                y={isClass1 ? 4 : -24}
                textAnchor="start"
                fill={c.effortColor}
                fontSize="10.5"
                fontWeight="700"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
              >
                {`τ_e=${appliedTorqueNm.toFixed(0)} N·m`}
              </text>
            </g>
          )}
        </g>

        {/* Ground Baseplate & Fulcrum Triangle */}
        <g transform={`translate(${fulcrumX}, ${fulcrumY})`}>
          {/* Fulcrum Support Triangle */}
          <polygon
            points="0,0 -26,74 26,74"
            fill={c.fulcrumFill}
            stroke={c.fulcrumStroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Ground Base */}
          <rect
            x="-44"
            y="74"
            width="88"
            height="10"
            rx="3"
            fill={c.ground}
            stroke={c.groundStroke}
            strokeWidth="1.5"
          />
          <text
            x="0"
            y="102"
            textAnchor="middle"
            fill={c.textMuted}
            fontSize="10.5"
            fontWeight="700"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {pick('FULCRUM', 'TITIK TUMPU', '支点')}
          </text>
        </g>

        {/* Tilting Lever Assembly */}
        <g
          transform={`translate(${fulcrumX}, ${fulcrumY}) rotate(${tiltAngleDeg})`}
          style={{
            transition: dragging ? 'none' : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Main Graduated Lever Bar */}
          <rect
            x={barLeftLocal}
            y={-9}
            width={barRightLocal - barLeftLocal}
            height={18}
            rx={6}
            fill={c.barFill}
            stroke={c.barStroke}
            strokeWidth="1.8"
          />
          <rect
            x={barLeftLocal + 2}
            y={-7}
            width={barRightLocal - barLeftLocal - 4}
            height={5}
            rx={3}
            fill={c.barTop}
            opacity={0.45}
          />

          {/* Graduation Ticks */}
          {ticks.map((t, i) => (
            <g key={i} transform={`translate(${t.x}, 0)`}>
              <line
                x1="0"
                y1={t.major ? -9 : -5}
                x2="0"
                y2={t.major ? 9 : 4}
                stroke={c.tick}
                strokeWidth={t.major ? 1.5 : 1}
                opacity={t.major ? 0.85 : 0.45}
              />
              {t.major && (
                <text
                  x="0"
                  y="21"
                  textAnchor="middle"
                  fill={c.tickText}
                  fontSize="9"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                >
                  {t.label}m
                </text>
              )}
            </g>
          ))}

          {/* Dimension Line for Load Arm (L_l) */}
          <g transform="translate(0, 34)">
            <line
              x1="0"
              y1="0"
              x2={loadLocalX}
              y2="0"
              stroke={c.loadColor}
              strokeWidth="1.5"
              strokeDasharray="3 2"
            />
            <line x1="0" y1="-4" x2="0" y2="4" stroke={c.loadColor} strokeWidth="1.5" />
            <line
              x1={loadLocalX}
              y1="-4"
              x2={loadLocalX}
              y2="4"
              stroke={c.loadColor}
              strokeWidth="1.5"
            />
            <rect
              x={loadLocalX / 2 - 30}
              y="-9"
              width="60"
              height="16"
              rx="4"
              fill={c.bg}
              opacity={0.9}
            />
            <text
              x={loadLocalX / 2}
              y="3"
              textAnchor="middle"
              fill={c.loadColor}
              fontSize="10"
              fontWeight="700"
              fontFamily="ui-monospace, SFMono-Regular, monospace"
            >
              {`L_l=${loadArmM.toFixed(2)}m`}
            </text>
          </g>

          {/* Dimension Line for Effort Arm (L_e) */}
          <g transform="translate(0, -30)">
            <line
              x1="0"
              y1="0"
              x2={effortLocalX}
              y2="0"
              stroke={c.effortColor}
              strokeWidth="1.5"
              strokeDasharray="3 2"
            />
            <line x1="0" y1="-4" x2="0" y2="4" stroke={c.effortColor} strokeWidth="1.5" />
            <line
              x1={effortLocalX}
              y1="-4"
              x2={effortLocalX}
              y2="4"
              stroke={c.effortColor}
              strokeWidth="1.5"
            />
            <rect
              x={effortLocalX / 2 - 30}
              y="-9"
              width="60"
              height="16"
              rx="4"
              fill={c.bg}
              opacity={0.9}
            />
            <text
              x={effortLocalX / 2}
              y="3"
              textAnchor="middle"
              fill={c.effortColor}
              fontSize="10"
              fontWeight="700"
              fontFamily="ui-monospace, SFMono-Regular, monospace"
            >
              {`L_e=${effortArmM.toFixed(2)}m`}
            </text>
          </g>

          {/* Draggable LOAD Handle & Mass Block + Downward Force Vector */}
          <g
            transform={`translate(${loadLocalX}, 0)`}
            onPointerDown={handlePointerDown('load')}
            style={{ cursor: 'ew-resize' }}
          >
            {/* Invisible hit area for easier dragging */}
            <rect x="-28" y="-56" width="56" height="112" fill="transparent" />

            {/* Mass Block sitting on top of the bar */}
            <rect
              x={-blockSize / 2}
              y={-9 - blockSize}
              width={blockSize}
              height={blockSize}
              rx="6"
              fill={c.loadBg}
              stroke={c.loadColor}
              strokeWidth="2"
            />
            <text
              x="0"
              y={-9 - blockSize / 2 + 4}
              textAnchor="middle"
              fill={c.loadColor}
              fontSize="11"
              fontWeight="800"
              fontFamily="ui-monospace, SFMono-Regular, monospace"
            >
              {`${loadMassKg.toFixed(0)}kg`}
            </text>

            {/* Position Grip Collar */}
            <circle
              cx="0"
              cy="0"
              r="7.5"
              fill={c.loadColor}
              stroke={c.bg}
              strokeWidth="2"
            />

            {/* Downward Load Force Vector */}
            <line
              x1="0"
              y1="10"
              x2="0"
              y2={10 + loadArrowLen}
              stroke={c.loadColor}
              strokeWidth="3.2"
              markerEnd="url(#arrow-load)"
            />
            <text
              x="0"
              y={26 + loadArrowLen}
              textAnchor="middle"
              fill={c.loadColor}
              fontSize="11"
              fontWeight="700"
              fontFamily="ui-monospace, SFMono-Regular, monospace"
            >
              {`F_l = ${loadForceN.toFixed(0)} N`}
            </text>
          </g>

          {/* Draggable EFFORT Handle & Force Vector */}
          <g
            transform={`translate(${effortLocalX}, 0)`}
            onPointerDown={handlePointerDown('effort')}
            style={{ cursor: 'ew-resize' }}
          >
            {/* Invisible hit area */}
            <rect x="-28" y="-56" width="56" height="112" fill="transparent" />

            {/* Grip Collar */}
            <circle
              cx="0"
              cy="0"
              r="7.5"
              fill={c.effortColor}
              stroke={c.bg}
              strokeWidth="2"
            />

            {/* Effort Force Vector: Downward for Class 1, Upward for Class 2 & 3 */}
            {effortArrowLen > 0 && (
              <>
                <line
                  x1="0"
                  y1={isClass1 ? 10 : -10}
                  x2="0"
                  y2={isClass1 ? 10 + effortArrowLen : -10 - effortArrowLen}
                  stroke={c.effortColor}
                  strokeWidth="3.2"
                  markerEnd="url(#arrow-effort)"
                />
                <text
                  x="0"
                  y={isClass1 ? 26 + effortArrowLen : -20 - effortArrowLen}
                  textAnchor="middle"
                  fill={c.effortColor}
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                >
                  {`F_e = ${appliedEffortN.toFixed(1)} N`}
                </text>
              </>
            )}

            {/* Effort tag when F_e = 0 */}
            {effortArrowLen === 0 && (
              <text
                x="0"
                y={isClass1 ? 28 : -20}
                textAnchor="middle"
                fill={c.effortColor}
                fontSize="10.5"
                fontWeight="700"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
              >
                F_e = 0 N
              </text>
            )}
          </g>

          {/* Fulcrum Pin Joint */}
          <circle
            cx="0"
            cy="0"
            r="6.5"
            fill={c.bg}
            stroke={c.fulcrumStroke}
            strokeWidth="2.5"
          />
          <circle cx="0" cy="0" r="2.2" fill={c.fulcrumStroke} />
        </g>

        {/* Bottom Legend */}
        <g transform={`translate(20, ${SVG_H - 20})`}>
          <circle cx="6" cy="-4" r="4.5" fill={c.loadColor} />
          <text
            x="16"
            y="0"
            fill={c.textMuted}
            fontSize="10.5"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {pick('Load (Mass & Arm)', 'Beban (Massa & Lengan)', '荷重（質量・作用点）')}
          </text>

          <circle cx="160" cy="-4" r="4.5" fill={c.effortColor} />
          <text
            x="170"
            y="0"
            fill={c.textMuted}
            fontSize="10.5"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {pick('Applied Effort (Force & Arm)', 'Kuasa (Gaya & Lengan)', '力点（操作力・力点腕）')}
          </text>
        </g>
      </svg>
    </div>
  );
}
