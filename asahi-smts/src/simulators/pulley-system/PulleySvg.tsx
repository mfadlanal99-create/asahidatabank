import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { formatForce, type PulleyCalculation } from './pulleyPhysics';

interface PulleySvgProps {
  calc: PulleyCalculation;
  progress: number; // 0..1 of target lift height
}

interface SheaveNode {
  x: number;
  y: number;
  r: number;
  rotDeg: number;
}

export function PulleySvg({ calc, progress }: PulleySvgProps) {
  const { pick } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const palette = {
    bg: 'var(--md-surface-container-lowest)',
    grid: 'var(--md-outline-variant)',
    cardFill: 'var(--md-surface-container)',
    cardStroke: 'var(--md-outline-variant)',
    textPrimary: 'var(--md-on-surface)',
    textSecondary: 'var(--md-on-surface-variant)',
    beamFill: isDark ? '#334155' : '#cbd5e1',
    beamFlange: isDark ? '#475569' : '#64748b',
    trolleyFill: isDark ? '#1e293b' : '#94a3b8',
    sheaveRim: isDark ? '#64748b' : '#475569',
    sheaveBody: isDark ? '#334155' : '#cbd5e1',
    sheaveHub: isDark ? '#94a3b8' : '#334155',
    ropeBase: isDark ? '#fbbf24' : '#d97706',
    ropeStripe: isDark ? '#fef3c7' : '#78350f',
    loadFill: isDark ? '#1e293b' : '#e2e8f0',
    loadStroke: isDark ? '#64748b' : '#475569',
    effortColor: isDark ? '#38bdf8' : '#0284c7',
    weightColor: isDark ? '#fb7185' : '#e11d48',
    rulerColor: isDark ? '#94a3b8' : '#64748b',
  };

  // Geometry constants
  const cx = 360;
  const maxLiftM = 2.5;
  const maxLiftPx = 135;
  const currentLiftM = calc.loadLiftHeightM * progress;
  const currentRopeTravelM = calc.ropePullDistanceM * progress;
  const liftPx = (currentLiftM / maxLiftM) * maxLiftPx;
  const ropeTravelPx = (currentRopeTravelM / maxLiftM) * maxLiftPx;

  const floorY = 468;
  const loadH = 66;
  const loadW = 138;
  const loadBottomY = 446 - liftPx;
  const loadTopY = loadBottomY - loadH;
  const hookTopY = loadTopY - 36;

  // Build sheaves and rope polyline based on mode & falls
  const upperSheaves: SheaveNode[] = [];
  const lowerSheaves: SheaveNode[] = [];
  const ropePoints: Array<{ x: number; y: number }> = [];

  let effortArrowX = cx + 115;
  let effortArrowY = 250;
  let effortDir: 'down' | 'up' = 'down';

  if (calc.mode === 'fixed') {
    const r = 28;
    const uy = 118;
    const rotDeg = (ropeTravelPx / (2 * Math.PI * r)) * 360;
    upperSheaves.push({ x: cx, y: uy, r, rotDeg });

    // Rope: hook -> up to left tangent -> over arc -> down-right hauling line
    ropePoints.push({ x: cx - r, y: hookTopY });
    ropePoints.push({ x: cx - r, y: uy });
    ropePoints.push({ x: cx, y: uy - r });
    ropePoints.push({ x: cx + r, y: uy });

    const haulBottomY = 230 + ropeTravelPx * 0.75;
    effortArrowX = cx + r + 52;
    effortArrowY = haulBottomY;
    effortDir = 'down';
    ropePoints.push({ x: effortArrowX, y: haulBottomY });
  } else if (calc.mode === 'movable') {
    const r = 28;
    const ly = hookTopY - 26;
    const rotDeg = -(ropeTravelPx / (2 * Math.PI * r)) * 360;
    lowerSheaves.push({ x: cx, y: ly, r, rotDeg });

    // Overhead anchor on left, upward hauling on right
    ropePoints.push({ x: cx - r, y: 74 });
    ropePoints.push({ x: cx - r, y: ly });
    ropePoints.push({ x: cx, y: ly + r });
    ropePoints.push({ x: cx + r, y: ly });

    const haulTopY = Math.max(92, 170 - ropeTravelPx * 0.35);
    effortArrowX = cx + r;
    effortArrowY = haulTopY;
    effortDir = 'up';
    ropePoints.push({ x: effortArrowX, y: haulTopY });
  } else {
    // Block & Tackle (n = 2, 3, 4, 6)
    const n = calc.effectiveFalls;
    const r = n >= 6 ? 17 : 21;
    const uy = 122;
    const ly = hookTopY - 28;
    const rotDeg = (ropeTravelPx / (2 * Math.PI * r)) * 360;

    if (n === 2) {
      upperSheaves.push({ x: cx + 10, y: uy, r, rotDeg });
      lowerSheaves.push({ x: cx - 10, y: ly, r, rotDeg: -rotDeg * 0.5 });

      // Dead-end on upper block left -> down to lower sheave -> up to upper sheave -> down hauling line
      ropePoints.push({ x: cx - 28, y: uy + 14 });
      ropePoints.push({ x: cx - 10 - r, y: ly });
      ropePoints.push({ x: cx - 10 + r, y: ly });
      ropePoints.push({ x: cx + 10 - r, y: uy });
      ropePoints.push({ x: cx + 10 + r, y: uy });
      effortArrowX = cx + 10 + r + 48;
      effortArrowY = 235 + Math.min(110, ropeTravelPx * 0.38);
      effortDir = 'down';
      ropePoints.push({ x: effortArrowX, y: effortArrowY });
    } else if (n === 3) {
      upperSheaves.push({ x: cx - 22, y: uy, r, rotDeg: rotDeg * 0.67 });
      upperSheaves.push({ x: cx + 22, y: uy, r, rotDeg });
      lowerSheaves.push({ x: cx, y: ly, r, rotDeg: -rotDeg * 0.67 });

      // Dead-end on lower block left -> up to upper 1 -> down to lower 1 -> up to upper 2 -> down hauling line
      ropePoints.push({ x: cx - 22 - r + 6, y: ly - 16 });
      ropePoints.push({ x: cx - 22 - r, y: uy });
      ropePoints.push({ x: cx - 22 + r, y: uy });
      ropePoints.push({ x: cx - r, y: ly });
      ropePoints.push({ x: cx + r, y: ly });
      ropePoints.push({ x: cx + 22 - r, y: uy });
      ropePoints.push({ x: cx + 22 + r, y: uy });
      effortArrowX = cx + 22 + r + 48;
      effortArrowY = 235 + Math.min(115, ropeTravelPx * 0.28);
      effortDir = 'down';
      ropePoints.push({ x: effortArrowX, y: effortArrowY });
    } else if (n === 4) {
      const xsU = [cx - 24, cx + 24];
      const xsL = [cx - 32, cx + 16];
      xsU.forEach((x, idx) =>
        upperSheaves.push({ x, y: uy, r, rotDeg: rotDeg * ((idx + 1) / 2) })
      );
      xsL.forEach((x, idx) =>
        lowerSheaves.push({ x, y: ly, r, rotDeg: -rotDeg * ((idx + 0.5) / 2) })
      );

      ropePoints.push({ x: xsL[0] - r - 6, y: uy + 14 });
      ropePoints.push({ x: xsL[0] - r, y: ly });
      ropePoints.push({ x: xsL[0] + r, y: ly });
      ropePoints.push({ x: xsU[0] - r, y: uy });
      ropePoints.push({ x: xsU[0] + r, y: uy });
      ropePoints.push({ x: xsL[1] - r, y: ly });
      ropePoints.push({ x: xsL[1] + r, y: ly });
      ropePoints.push({ x: xsU[1] - r, y: uy });
      ropePoints.push({ x: xsU[1] + r, y: uy });
      effortArrowX = xsU[1] + r + 52;
      effortArrowY = 235 + Math.min(120, ropeTravelPx * 0.22);
      effortDir = 'down';
      ropePoints.push({ x: effortArrowX, y: effortArrowY });
    } else {
      // n === 6
      const xsU = [cx - 42, cx, cx + 42];
      const xsL = [cx - 50, cx - 8, cx + 34];
      xsU.forEach((x, idx) =>
        upperSheaves.push({ x, y: uy, r, rotDeg: rotDeg * ((idx + 1) / 3) })
      );
      xsL.forEach((x, idx) =>
        lowerSheaves.push({ x, y: ly, r, rotDeg: -rotDeg * ((idx + 0.5) / 3) })
      );

      ropePoints.push({ x: xsL[0] - r - 4, y: uy + 14 });
      for (let i = 0; i < 3; i++) {
        ropePoints.push({ x: xsL[i] - r, y: ly });
        ropePoints.push({ x: xsL[i] + r, y: ly });
        ropePoints.push({ x: xsU[i] - r, y: uy });
        ropePoints.push({ x: xsU[i] + r, y: uy });
      }
      effortArrowX = xsU[2] + r + 50;
      effortArrowY = 235 + Math.min(125, ropeTravelPx * 0.16);
      effortDir = 'down';
      ropePoints.push({ x: effortArrowX, y: effortArrowY });
    }
  }

  const ropePathD = ropePoints
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  // Ruler ticks (0.0 m to 2.5 m)
  const rulerX = 748;
  const rulerBottomY = 446;
  const rulerTopY = rulerBottomY - maxLiftPx;

  return (
    <svg
      viewBox="0 0 880 500"
      className="h-auto w-full select-none rounded-[24px] border border-[var(--md-outline-variant)]/60"
      style={{ background: palette.bg }}
      role="img"
      aria-label={pick(
        'Interactive Pulley and Crane Hoist Diagram',
        'Diagram Interaktif Katrol dan Hoist Crane',
        '滑車・クレーンホイストインタラクティブ図'
      )}
    >
      <defs>
        <pattern id="pulleyGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke={palette.grid}
            strokeWidth="0.5"
            strokeOpacity="0.25"
          />
        </pattern>
        <marker
          id="effortArrow"
          markerWidth="10"
          markerHeight="10"
          refX="5"
          refY="5"
          orient="auto"
        >
          <path d="M 0 1 L 9 5 L 0 9 z" fill={palette.effortColor} />
        </marker>
        <marker
          id="weightArrow"
          markerWidth="10"
          markerHeight="10"
          refX="5"
          refY="5"
          orient="auto"
        >
          <path d="M 0 1 L 9 5 L 0 9 z" fill={palette.weightColor} />
        </marker>
      </defs>

      {/* Background CAD Grid */}
      <rect x="0" y="0" width="880" height="500" fill="url(#pulleyGrid)" />

      {/* Floor Datum */}
      <line
        x1="40"
        y1={floorY}
        x2="820"
        y2={floorY}
        stroke={palette.beamFlange}
        strokeWidth="2"
      />
      <rect
        x="40"
        y={floorY}
        width="780"
        height="16"
        fill={palette.cardFill}
        opacity="0.7"
      />

      {/* Overhead Crane I-Beam Girder */}
      <g>
        <rect x="65" y="24" width="660" height="10" rx="2" fill={palette.beamFlange} />
        <rect x="65" y="34" width="660" height="20" fill={palette.beamFill} />
        <rect x="65" y="54" width="660" height="10" rx="2" fill={palette.beamFlange} />
        <text
          x="80"
          y="48"
          fontSize="11"
          fontWeight="700"
          fill={palette.textPrimary}
          fontFamily="monospace"
        >
          {pick('OVERHEAD CRANE GIRDER', 'BALOK CRANE ATAS', '天井クレーンガーダ')}
        </text>
      </g>

      {/* Crane Trolley */}
      <g>
        <rect
          x={cx - 86}
          y="46"
          width="172"
          height="28"
          rx="6"
          fill={palette.trolleyFill}
          stroke={palette.beamFlange}
          strokeWidth="2"
        />
        <circle cx={cx - 64} cy="52" r="7" fill={palette.sheaveHub} />
        <circle cx={cx + 64} cy="52" r="7" fill={palette.sheaveHub} />

        {/* Upper Block Clevis / Mount */}
        {calc.mode !== 'movable' && (
          <rect
            x={cx - (calc.effectiveFalls >= 6 ? 68 : 48)}
            y="74"
            width={calc.effectiveFalls >= 6 ? 136 : 96}
            height="24"
            rx="6"
            fill={palette.beamFill}
            stroke={palette.beamFlange}
            strokeWidth="1.5"
          />
        )}
        {calc.mode === 'movable' && (
          <g>
            <circle cx={cx - 28} cy="74" r="6" fill={palette.ropeBase} />
            <text
              x={cx - 42}
              y="92"
              textAnchor="end"
              fontSize="10"
              fontWeight="700"
              fill={palette.textSecondary}
            >
              {pick('Dead-End Anchor', 'Jangkar Tetap', '固定端')}
            </text>
          </g>
        )}
      </g>

      {/* Rope Path + Animated Motion Stripes */}
      <path
        d={ropePathD}
        fill="none"
        stroke={palette.ropeBase}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={ropePathD}
        fill="none"
        stroke={palette.ropeStripe}
        strokeWidth="2"
        strokeDasharray="7 9"
        strokeDashoffset={-ropeTravelPx * 1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.85"
      />

      {/* Upper Sheaves */}
      {upperSheaves.map((sh, idx) => (
        <g key={`u-${idx}`} transform={`translate(${sh.x}, ${sh.y})`}>
          <circle
            r={sh.r}
            fill={palette.sheaveBody}
            stroke={palette.sheaveRim}
            strokeWidth="4"
          />
          <g transform={`rotate(${sh.rotDeg})`}>
            <line
              x1={-sh.r + 4}
              y1="0"
              x2={sh.r - 4}
              y2="0"
              stroke={palette.sheaveHub}
              strokeWidth="2.5"
            />
            <line
              x1="0"
              y1={-sh.r + 4}
              x2="0"
              y2={sh.r - 4}
              stroke={palette.sheaveHub}
              strokeWidth="2.5"
            />
          </g>
          <circle r="5.5" fill={palette.sheaveHub} />
        </g>
      ))}

      {/* Lower Block Casing (for Movable & Block-Tackle) */}
      {lowerSheaves.length > 0 && (
        <g>
          <rect
            x={
              calc.mode === 'movable'
                ? cx - 34
                : calc.effectiveFalls >= 6
                  ? cx - 72
                  : cx - 50
            }
            y={hookTopY - 46}
            width={
              calc.mode === 'movable' ? 68 : calc.effectiveFalls >= 6 ? 132 : 100
            }
            height="36"
            rx="10"
            fill={palette.beamFill}
            stroke={palette.beamFlange}
            strokeWidth="2"
            opacity="0.85"
          />
        </g>
      )}

      {/* Lower Sheaves */}
      {lowerSheaves.map((sh, idx) => (
        <g key={`l-${idx}`} transform={`translate(${sh.x}, ${sh.y})`}>
          <circle
            r={sh.r}
            fill={palette.sheaveBody}
            stroke={palette.sheaveRim}
            strokeWidth="4"
          />
          <g transform={`rotate(${sh.rotDeg})`}>
            <line
              x1={-sh.r + 4}
              y1="0"
              x2={sh.r - 4}
              y2="0"
              stroke={palette.sheaveHub}
              strokeWidth="2.5"
            />
            <line
              x1="0"
              y1={-sh.r + 4}
              x2="0"
              y2={sh.r - 4}
              stroke={palette.sheaveHub}
              strokeWidth="2.5"
            />
          </g>
          <circle r="5.5" fill={palette.sheaveHub} />
        </g>
      ))}

      {/* Crane Hook */}
      <g>
        <rect
          x={cx - 6}
          y={hookTopY - 12}
          width="12"
          height="14"
          rx="3"
          fill={palette.sheaveHub}
        />
        <path
          d={`M ${cx} ${hookTopY + 2} C ${cx + 18} ${hookTopY + 6}, ${cx + 18} ${
            hookTopY + 28
          }, ${cx} ${hookTopY + 30} C ${cx - 14} ${hookTopY + 30}, ${cx - 14} ${
            hookTopY + 18
          }, ${cx - 6} ${hookTopY + 16}`}
          fill="none"
          stroke={palette.sheaveHub}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>

      {/* Suspended Load Mass Block */}
      <g>
        <rect
          x={cx - loadW / 2}
          y={loadTopY}
          width={loadW}
          height={loadH}
          rx="10"
          fill={palette.loadFill}
          stroke={palette.loadStroke}
          strokeWidth="2.5"
        />
        <text
          x={cx}
          y={loadTopY + 28}
          textAnchor="middle"
          fontSize="15"
          fontWeight="800"
          fill={palette.textPrimary}
          fontFamily="monospace"
        >
          {calc.loadMassKg.toFixed(0)} kg
        </text>
        <text
          x={cx}
          y={loadTopY + 48}
          textAnchor="middle"
          fontSize="12"
          fontWeight="600"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          W = {formatForce(calc.loadWeightN)}
        </text>
      </g>

      {/* Live Force Vector: Load Weight W (downward) */}
      <g>
        <line
          x1={cx}
          y1={loadBottomY + 2}
          x2={cx}
          y2={Math.min(492, loadBottomY + 36)}
          stroke={palette.weightColor}
          strokeWidth="3.5"
          markerEnd="url(#weightArrow)"
        />
        <rect
          x={cx + 12}
          y={Math.min(468, loadBottomY + 6)}
          width="110"
          height="22"
          rx="6"
          fill={palette.cardFill}
          stroke={palette.weightColor}
          strokeWidth="1.2"
        />
        <text
          x={cx + 67}
          y={Math.min(483, loadBottomY + 21)}
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={palette.weightColor}
          fontFamily="monospace"
        >
          W = {formatForce(calc.loadWeightN)}
        </text>
      </g>

      {/* Live Force Vector: Effort Force F_in */}
      <g>
        {effortDir === 'down' ? (
          <line
            x1={effortArrowX}
            y1={effortArrowY}
            x2={effortArrowX}
            y2={effortArrowY + 48}
            stroke={palette.effortColor}
            strokeWidth="3.5"
            markerEnd="url(#effortArrow)"
          />
        ) : (
          <line
            x1={effortArrowX}
            y1={effortArrowY}
            x2={effortArrowX}
            y2={Math.max(66, effortArrowY - 46)}
            stroke={palette.effortColor}
            strokeWidth="3.5"
            markerEnd="url(#effortArrow)"
          />
        )}
        <rect
          x={effortArrowX + 12}
          y={effortDir === 'down' ? effortArrowY + 6 : Math.max(70, effortArrowY - 36)}
          width="144"
          height="38"
          rx="8"
          fill={palette.cardFill}
          stroke={palette.effortColor}
          strokeWidth="1.5"
        />
        <text
          x={effortArrowX + 84}
          y={effortDir === 'down' ? effortArrowY + 22 : Math.max(86, effortArrowY - 20)}
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fill={palette.effortColor}
          fontFamily="monospace"
        >
          F_in = {formatForce(calc.actualEffortN)}
        </text>
        <text
          x={effortArrowX + 84}
          y={effortDir === 'down' ? effortArrowY + 37 : Math.max(101, effortArrowY - 5)}
          textAnchor="middle"
          fontSize="10"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          {pick('Pull', 'Tarik', '引張')}: {currentRopeTravelM.toFixed(2)} m
        </text>
      </g>

      {/* Left Telemetry Summary Badge */}
      <g transform="translate(26, 92)">
        <rect
          width="178"
          height="98"
          rx="14"
          fill={palette.cardFill}
          stroke={palette.cardStroke}
          strokeWidth="1.2"
        />
        <text
          x="14"
          y="24"
          fontSize="11"
          fontWeight="700"
          fill={palette.textPrimary}
        >
          {pick('REEVING GEOMETRY', 'GEOMETRI TALI', 'ロープ掛け数')}
        </text>
        <text
          x="14"
          y="46"
          fontSize="12"
          fontWeight="700"
          fill={palette.effortColor}
          fontFamily="monospace"
        >
          IMA = {calc.ima}:1 ({calc.effectiveFalls} {pick('falls', 'jalur', '本掛け')})
        </text>
        <text
          x="14"
          y="66"
          fontSize="12"
          fontWeight="700"
          fill={palette.textPrimary}
          fontFamily="monospace"
        >
          AMA = {calc.ama.toFixed(2)}:1
        </text>
        <text
          x="14"
          y="85"
          fontSize="11"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          η = {(calc.efficiencyDecimal * 100).toFixed(0)}% | T_seg ={' '}
          {formatForce(calc.tensionPerSegmentN)}
        </text>
      </g>

      {/* Right-side Height Ruler */}
      <g>
        <line
          x1={rulerX}
          y1={rulerTopY - 12}
          x2={rulerX}
          y2={rulerBottomY}
          stroke={palette.rulerColor}
          strokeWidth="2"
        />
        {[0, 0.5, 1.0, 1.5, 2.0, 2.5].map((m) => {
          const ty = rulerBottomY - (m / maxLiftM) * maxLiftPx;
          return (
            <g key={m}>
              <line
                x1={rulerX - 8}
                y1={ty}
                x2={rulerX + 6}
                y2={ty}
                stroke={palette.rulerColor}
                strokeWidth="1.5"
              />
              <text
                x={rulerX + 12}
                y={ty + 4}
                fontSize="10"
                fontFamily="monospace"
                fill={palette.textSecondary}
              >
                {m.toFixed(1)} m
              </text>
            </g>
          );
        })}

        {/* Dashed horizontal tracker from load bottom to ruler */}
        <line
          x1={cx + loadW / 2 + 6}
          y1={loadBottomY}
          x2={rulerX}
          y2={loadBottomY}
          stroke={palette.effortColor}
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <circle cx={rulerX} cy={loadBottomY} r="4.5" fill={palette.effortColor} />
        <rect
          x={rulerX + 52}
          y={loadBottomY - 13}
          width="68"
          height="24"
          rx="6"
          fill={palette.cardFill}
          stroke={palette.effortColor}
          strokeWidth="1.2"
        />
        <text
          x={rulerX + 86}
          y={loadBottomY + 3}
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={palette.effortColor}
          fontFamily="monospace"
        >
          {currentLiftM.toFixed(2)} m
        </text>
      </g>
    </svg>
  );
}
