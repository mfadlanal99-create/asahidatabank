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
    forgedSteel: isDark ? '#94a3b8' : '#475569',
    forgedSteelDark: isDark ? '#475569' : '#334155',
    ropeOuter: isDark ? '#fbbf24' : '#b45309',
    ropeCore: isDark ? '#fef3c7' : '#fbbf24',
    effortColor: isDark ? '#38bdf8' : '#0284c7',
    weightColor: isDark ? '#fb7185' : '#e11d48',
    rulerColor: isDark ? '#94a3b8' : '#64748b',
  };

  // Coordinate system: 880 x 510
  const cx = 390;
  const maxLiftM = 2.5;
  const maxLiftPx = 136;
  const currentLiftM = calc.loadLiftHeightM * progress;
  const currentRopeTravelM = calc.ropePullDistanceM * progress;
  const liftPx = (currentLiftM / maxLiftM) * maxLiftPx;
  const ropeTravelPx = (currentRopeTravelM / maxLiftM) * maxLiftPx;

  const floorY = 474;
  const loadH = 68;
  const loadW = 152;
  const loadBottomY = 454 - liftPx;
  const loadTopY = loadBottomY - loadH;
  const lugPinY = loadTopY - 6;
  const hookSeatY = lugPinY - 12;
  const hookShankTopY = hookSeatY - 28;

  // Build sheaves & exact tangent/arc rope path
  const upperSheaves: SheaveNode[] = [];
  const lowerSheaves: SheaveNode[] = [];
  let ropePathD = '';

  let effortLineX = cx + 40;
  let effortEndY = 260;
  let effortDir: 'down' | 'up' = 'down';

  if (calc.mode === 'fixed') {
    const r = 30;
    const uy = 122;
    const rotDeg = (ropeTravelPx / (2 * Math.PI * r)) * 360;
    upperSheaves.push({ x: cx + r, y: uy, r, rotDeg });

    // Load hangs vertically from left tangent (cx), hauling line drops vertically from right tangent (cx + 2*r)
    const leftX = cx;
    const rightX = cx + 2 * r;
    effortLineX = rightX;
    effortEndY = 235 + Math.min(145, ropeTravelPx * 0.95);
    effortDir = 'down';

    ropePathD = [
      `M ${leftX} ${hookShankTopY}`,
      `L ${leftX} ${uy}`,
      `A ${r} ${r} 0 0 1 ${rightX} ${uy}`,
      `L ${rightX} ${effortEndY}`,
    ].join(' ');
  } else if (calc.mode === 'movable') {
    const r = 30;
    const ly = hookShankTopY - 26;
    const rotDeg = -(ropeTravelPx / (2 * Math.PI * r)) * 360;
    lowerSheaves.push({ x: cx, y: ly, r, rotDeg });

    // Left dead-end anchored to trolley at cx - r, right hauling line goes vertically UP from cx + r
    const leftX = cx - r;
    const rightX = cx + r;
    effortLineX = rightX;
    effortEndY = Math.max(92, 168 - ropeTravelPx * 0.38);
    effortDir = 'up';

    ropePathD = [
      `M ${leftX} 74`,
      `L ${leftX} ${ly}`,
      `A ${r} ${r} 0 0 0 ${rightX} ${ly}`,
      `L ${rightX} ${effortEndY}`,
    ].join(' ');
  } else {
    // Crane Block & Tackle (n = 2, 3, 4, 6)
    const n = calc.effectiveFalls;
    const r = n >= 6 ? 17 : 22;
    const uy = 122;
    const ly = hookShankTopY - 28;
    const rotDeg = (ropeTravelPx / (2 * Math.PI * r)) * 360;

    if (n === 2) {
      upperSheaves.push({ x: cx + 14, y: uy, r, rotDeg });
      lowerSheaves.push({ x: cx - 14, y: ly, r, rotDeg: -rotDeg * 0.5 });

      const deadX = cx - 14 - r;
      const uRightX = cx + 14 + r;
      effortLineX = uRightX;
      effortEndY = 235 + Math.min(140, ropeTravelPx * 0.48);
      effortDir = 'down';

      ropePathD = [
        `M ${deadX} ${uy + 10}`,
        `L ${deadX} ${ly}`,
        `A ${r} ${r} 0 0 0 ${cx - 14 + r} ${ly}`,
        `L ${cx + 14 - r} ${uy}`,
        `A ${r} ${r} 0 0 1 ${uRightX} ${uy}`,
        `L ${uRightX} ${effortEndY}`,
      ].join(' ');
    } else if (n === 3) {
      const u1x = cx - 24;
      const u2x = cx + 24;
      const l1x = cx;
      upperSheaves.push({ x: u1x, y: uy, r, rotDeg: rotDeg * 0.67 });
      upperSheaves.push({ x: u2x, y: uy, r, rotDeg });
      lowerSheaves.push({ x: l1x, y: ly, r, rotDeg: -rotDeg * 0.67 });

      const deadX = u1x - r;
      const uRightX = u2x + r;
      effortLineX = uRightX;
      effortEndY = 235 + Math.min(140, ropeTravelPx * 0.34);
      effortDir = 'down';

      ropePathD = [
        `M ${deadX} ${ly - 14}`,
        `L ${deadX} ${uy}`,
        `A ${r} ${r} 0 0 1 ${u1x + r} ${uy}`,
        `L ${l1x - r} ${ly}`,
        `A ${r} ${r} 0 0 0 ${l1x + r} ${ly}`,
        `L ${u2x - r} ${uy}`,
        `A ${r} ${r} 0 0 1 ${uRightX} ${uy}`,
        `L ${uRightX} ${effortEndY}`,
      ].join(' ');
    } else if (n === 4) {
      const xsU = [cx - 26, cx + 26];
      const xsL = [cx - 34, cx + 18];
      xsU.forEach((x, idx) =>
        upperSheaves.push({ x, y: uy, r, rotDeg: rotDeg * ((idx + 1) / 2) })
      );
      xsL.forEach((x, idx) =>
        lowerSheaves.push({ x, y: ly, r, rotDeg: -rotDeg * ((idx + 0.5) / 2) })
      );

      const deadX = xsL[0] - r;
      const uRightX = xsU[1] + r;
      effortLineX = uRightX;
      effortEndY = 235 + Math.min(140, ropeTravelPx * 0.25);
      effortDir = 'down';

      ropePathD = [
        `M ${deadX} ${uy + 10}`,
        `L ${deadX} ${ly}`,
        `A ${r} ${r} 0 0 0 ${xsL[0] + r} ${ly}`,
        `L ${xsU[0] - r} ${uy}`,
        `A ${r} ${r} 0 0 1 ${xsU[0] + r} ${uy}`,
        `L ${xsL[1] - r} ${ly}`,
        `A ${r} ${r} 0 0 0 ${xsL[1] + r} ${ly}`,
        `L ${xsU[1] - r} ${uy}`,
        `A ${r} ${r} 0 0 1 ${uRightX} ${uy}`,
        `L ${uRightX} ${effortEndY}`,
      ].join(' ');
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

      const deadX = xsL[0] - r;
      const uRightX = xsU[2] + r;
      effortLineX = uRightX;
      effortEndY = 235 + Math.min(140, ropeTravelPx * 0.18);
      effortDir = 'down';

      const segs: string[] = [`M ${deadX} ${uy + 10}`];
      for (let i = 0; i < 3; i++) {
        segs.push(`L ${xsL[i] - r} ${ly}`);
        segs.push(`A ${r} ${r} 0 0 0 ${xsL[i] + r} ${ly}`);
        segs.push(`L ${xsU[i] - r} ${uy}`);
        segs.push(`A ${r} ${r} 0 0 1 ${xsU[i] + r} ${uy}`);
      }
      segs.push(`L ${uRightX} ${effortEndY}`);
      ropePathD = segs.join(' ');
    }
  }

  // Ruler coordinates
  const rulerX = 735;
  const rulerBottomY = 454;
  const rulerTopY = rulerBottomY - maxLiftPx;

  const renderSheave = (sh: SheaveNode, key: string) => (
    <g key={key} transform={`translate(${sh.x}, ${sh.y})`} filter="url(#cadShadow)">
      {/* Machined Outer Rim */}
      <circle r={sh.r} fill="url(#sheaveRimGrad)" stroke="#1e293b" strokeWidth="1.5" />
      {/* Recessed Sheave Web */}
      <circle r={sh.r - 4.5} fill="url(#sheaveWebGrad)" stroke="#475569" strokeWidth="1" />
      {/* Rotating Machined Spokes */}
      <g transform={`rotate(${sh.rotDeg})`}>
        {[0, 60, 120].map((deg) => (
          <line
            key={deg}
            x1={-(sh.r - 6)}
            y1="0"
            x2={sh.r - 6}
            y2="0"
            stroke={isDark ? '#94a3b8' : '#334155'}
            strokeWidth="2.8"
            strokeLinecap="round"
            transform={`rotate(${deg})`}
          />
        ))}
        {/* Index dot on rim to make rotation unmistakable */}
        <circle cx={sh.r - 7.5} cy="0" r="2.2" fill="#f59e0b" />
      </g>
      {/* Bronze Bearing Hub & Steel Axle Pin */}
      <circle r="6.5" fill="#d97706" stroke="#78350f" strokeWidth="1" />
      <circle r="3.2" fill="#e2e8f0" />
    </g>
  );

  return (
    <svg
      viewBox="0 0 880 510"
      className="h-auto w-full select-none rounded-[24px] border border-[var(--md-outline-variant)]/60"
      role="img"
      aria-label={pick(
        'Interactive Pulley and Crane Hoist Diagram',
        'Diagram Interaktif Katrol dan Hoist Crane',
        '滑車・クレーンホイストインタラクティブ図'
      )}
    >
      <defs>
        <pattern id="pulleyCadGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke={palette.grid}
            strokeWidth="0.7"
          />
        </pattern>

        <filter id="cadShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000000" floodOpacity="0.28" />
        </filter>

        <linearGradient id="craneBeamGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#facc15" />
          <stop offset="55%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>

        <pattern
          id="pulleyHazardStripes"
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="7" height="14" fill="#eab308" />
          <rect x="7" width="7" height="14" fill="#1e293b" />
        </pattern>

        <linearGradient id="steelTrolleyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#64748b' : '#cbd5e1'} />
          <stop offset="50%" stopColor={isDark ? '#475569' : '#94a3b8'} />
          <stop offset="100%" stopColor={isDark ? '#1e293b' : '#64748b'} />
        </linearGradient>

        <radialGradient id="sheaveRimGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor={isDark ? '#cbd5e1' : '#f1f5f9'} />
          <stop offset="65%" stopColor={isDark ? '#64748b' : '#94a3b8'} />
          <stop offset="100%" stopColor={isDark ? '#334155' : '#475569'} />
        </radialGradient>

        <radialGradient id="sheaveWebGrad" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor={isDark ? '#334155' : '#cbd5e1'} />
          <stop offset="100%" stopColor={isDark ? '#0f172a' : '#64748b'} />
        </radialGradient>

        <linearGradient id="crateBodyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#334155' : '#e2e8f0'} />
          <stop offset="55%" stopColor={isDark ? '#1e293b' : '#cbd5e1'} />
          <stop offset="100%" stopColor={isDark ? '#0f172a' : '#94a3b8'} />
        </linearGradient>

        <marker
          id="pulleyEffortArrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={palette.effortColor} />
        </marker>

        <marker
          id="pulleyWeightArrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={palette.weightColor} />
        </marker>
      </defs>

      {/* CAD Blueprint Background */}
      <rect x="0" y="0" width="880" height="510" fill={palette.bg} />
      <rect x="0" y="0" width="880" height="510" fill="url(#pulleyCadGrid)" opacity="0.32" />

      {/* Floor Datum Slab */}
      <g>
        <rect x="30" y={floorY} width="820" height="18" rx="3" fill="url(#steelTrolleyGrad)" opacity="0.5" />
        <line
          x1="30"
          y1={floorY}
          x2="850"
          y2={floorY}
          stroke={palette.forgedSteel}
          strokeWidth="2.5"
        />
        <text
          x="48"
          y={floorY + 13}
          fontSize="9.5"
          fontWeight="700"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          DATUM 0.00 m
        </text>
      </g>

      {/* Overhead Safety-Yellow Bridge Crane I-Beam Girder */}
      <g transform="translate(24, 10)" filter="url(#cadShadow)">
        <rect x="0" y="0" width="832" height="5" fill="#854d0e" />
        <rect
          x="0"
          y="5"
          width="832"
          height="24"
          fill="url(#craneBeamGrad)"
          stroke="#713f12"
          strokeWidth="1.2"
        />
        <rect x="0" y="29" width="832" height="5" fill="#854d0e" />
        <rect
          x="4"
          y="6"
          width="42"
          height="22"
          fill="url(#pulleyHazardStripes)"
          stroke="#713f12"
          strokeWidth="1"
        />
        <rect
          x="786"
          y="6"
          width="42"
          height="22"
          fill="url(#pulleyHazardStripes)"
          stroke="#713f12"
          strokeWidth="1"
        />
        <text
          x="416"
          y="21"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="800"
          fill="#0f172a"
          fontFamily="monospace"
        >
          {pick(
            'OVERHEAD BRIDGE CRANE GIRDER — HOISTING ASSEMBLY',
            'BALOK CRANE OVERHEAD — UNIT HOISTING',
            '天井クレーンガーダ — ホイスト装置'
          )}
        </text>
      </g>

      {/* Bolted Crane Trolley */}
      <g filter="url(#cadShadow)">
        <rect
          x={cx - 88}
          y="44"
          width="176"
          height="30"
          rx="6"
          fill="url(#steelTrolleyGrad)"
          stroke={palette.forgedSteelDark}
          strokeWidth="1.5"
        />
        {/* Trolley flange wheels */}
        <circle cx={cx - 66} cy="52" r="7" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
        <circle cx={cx + 66} cy="52" r="7" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
        {/* Structural bolts */}
        {[-44, -22, 0, 22, 44].map((dx) => (
          <circle key={dx} cx={cx + dx} cy="64" r="2.2" fill="#cbd5e1" opacity="0.8" />
        ))}

        {/* Upper Crown Block Housing (Fixed & Block-Tackle) */}
        {calc.mode !== 'movable' ? (
          <g>
            <rect
              x={calc.mode === 'fixed' ? cx - 10 : cx - (calc.effectiveFalls >= 6 ? 70 : 52)}
              y="74"
              width={calc.mode === 'fixed' ? 80 : calc.effectiveFalls >= 6 ? 140 : 104}
              height="28"
              rx="6"
              fill="url(#steelTrolleyGrad)"
              stroke={palette.forgedSteelDark}
              strokeWidth="1.5"
            />
          </g>
        ) : (
          <g>
            <circle cx={cx - 30} cy="74" r="6.5" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
            <text
              x={cx - 44}
              y="90"
              textAnchor="end"
              fontSize="10"
              fontWeight="700"
              fill={palette.textSecondary}
              fontFamily="monospace"
            >
              {pick('DEAD-END ANCHOR', 'JANGKAR TETAP', '固定端')}
            </text>
          </g>
        )}
      </g>

      {/* Braided Wire Rope Path + Animated Strand Motion */}
      <path
        d={ropePathD}
        fill="none"
        stroke="#0f172a"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.35"
      />
      <path
        d={ropePathD}
        fill="none"
        stroke={palette.ropeOuter}
        strokeWidth="4.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={ropePathD}
        fill="none"
        stroke={palette.ropeCore}
        strokeWidth="2.2"
        strokeDasharray="6 8"
        strokeDashoffset={-ropeTravelPx * 1.45}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.92"
      />

      {/* Upper Sheaves */}
      {upperSheaves.map((sh, idx) => renderSheave(sh, `u-${idx}`))}

      {/* Lower Traveling Block Casing */}
      {lowerSheaves.length > 0 && (
        <g filter="url(#cadShadow)">
          <rect
            x={
              calc.mode === 'movable'
                ? cx - 36
                : calc.effectiveFalls >= 6
                  ? cx - 74
                  : cx - 54
            }
            y={hookShankTopY - 48}
            width={
              calc.mode === 'movable' ? 72 : calc.effectiveFalls >= 6 ? 136 : 108
            }
            height="38"
            rx="10"
            fill="url(#steelTrolleyGrad)"
            stroke={palette.forgedSteelDark}
            strokeWidth="1.5"
          />
          <rect
            x={
              calc.mode === 'movable'
                ? cx - 32
                : calc.effectiveFalls >= 6
                  ? cx - 68
                  : cx - 48
            }
            y={hookShankTopY - 16}
            width={
              calc.mode === 'movable' ? 64 : calc.effectiveFalls >= 6 ? 124 : 96
            }
            height="6"
            rx="2"
            fill="url(#pulleyHazardStripes)"
          />
        </g>
      )}

      {/* Lower Sheaves */}
      {lowerSheaves.map((sh, idx) => renderSheave(sh, `l-${idx}`))}

      {/* Forged Alloy Crane Hook + Safety Latch */}
      <g filter="url(#cadShadow)">
        <rect
          x={cx - 7}
          y={hookShankTopY - 10}
          width="14"
          height="14"
          rx="3"
          fill={palette.forgedSteelDark}
          stroke={palette.forgedSteel}
          strokeWidth="1.2"
        />
        {/* Hook C-body */}
        <path
          d={`M ${cx} ${hookShankTopY + 4} C ${cx + 20} ${hookShankTopY + 8}, ${cx + 20} ${
            hookSeatY + 2
          }, ${cx} ${hookSeatY + 4} C ${cx - 16} ${hookSeatY + 4}, ${cx - 16} ${
            hookSeatY - 10
          }, ${cx - 7} ${hookSeatY - 12}`}
          fill="none"
          stroke={palette.forgedSteel}
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Red safety latch */}
        <line
          x1={cx - 7}
          y1={hookSeatY - 11}
          x2={cx + 5}
          y2={hookShankTopY + 12}
          stroke="#ef4444"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>

      {/* Lifting Lug & Crosby Red-Pin Shackle */}
      <g>
        <path
          d={`M ${cx - 11} ${loadTopY} L ${cx - 11} ${lugPinY - 2} A 11 11 0 0 1 ${
            cx + 11
          } ${lugPinY - 2} L ${cx + 11} ${loadTopY} Z`}
          fill={palette.forgedSteelDark}
          stroke={palette.forgedSteel}
          strokeWidth="1.2"
        />
        <circle cx={cx} cy={lugPinY} r="3.5" fill="#ef4444" />
      </g>

      {/* Industrial Load Skid / Machinery Crate */}
      <g filter="url(#cadShadow)">
        {/* Main Crate Body */}
        <rect
          x={cx - loadW / 2}
          y={loadTopY}
          width={loadW}
          height={loadH}
          rx="8"
          fill="url(#crateBodyGrad)"
          stroke={palette.forgedSteel}
          strokeWidth="2"
        />
        {/* Structural Corner Ribs */}
        <rect
          x={cx - loadW / 2 + 8}
          y={loadTopY + 8}
          width={loadW - 16}
          height={loadH - 16}
          rx="4"
          fill="none"
          stroke={palette.forgedSteelDark}
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        {/* Bottom Steel Skid Runners */}
        <rect
          x={cx - loadW / 2 - 4}
          y={loadBottomY - 8}
          width={loadW + 8}
          height="8"
          rx="2"
          fill={palette.forgedSteelDark}
        />
        {/* Mass & Weight Nameplate */}
        <text
          x={cx}
          y={loadTopY + 28}
          textAnchor="middle"
          fontSize="16"
          fontWeight="800"
          fill={palette.textPrimary}
          fontFamily="monospace"
        >
          {calc.loadMassKg.toFixed(0)} kg
        </text>
        <text
          x={cx}
          y={loadTopY + 47}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          W = {formatForce(calc.loadWeightN)}
        </text>
      </g>

      {/* Load Weight Force Vector (Downward) */}
      <g>
        <line
          x1={cx}
          y1={loadBottomY + 2}
          x2={cx}
          y2={Math.min(498, loadBottomY + 34)}
          stroke={palette.weightColor}
          strokeWidth="3.5"
          markerEnd="url(#pulleyWeightArrow)"
        />
        <rect
          x={cx + 14}
          y={Math.min(476, loadBottomY + 6)}
          width="116"
          height="22"
          rx="6"
          fill={palette.cardFill}
          stroke={palette.weightColor}
          strokeWidth="1.3"
        />
        <text
          x={cx + 72}
          y={Math.min(491, loadBottomY + 21)}
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={palette.weightColor}
          fontFamily="monospace"
        >
          W = {formatForce(calc.loadWeightN)}
        </text>
      </g>

      {/* Effort Hauling Handle & Live Force Vector */}
      <g>
        <circle
          cx={effortLineX}
          cy={effortEndY}
          r="5"
          fill={palette.effortColor}
          stroke="#0f172a"
          strokeWidth="1.2"
        />
        {effortDir === 'down' ? (
          <line
            x1={effortLineX}
            y1={effortEndY + 5}
            x2={effortLineX}
            y2={effortEndY + 46}
            stroke={palette.effortColor}
            strokeWidth="3.5"
            markerEnd="url(#pulleyEffortArrow)"
          />
        ) : (
          <line
            x1={effortLineX}
            y1={effortEndY - 5}
            x2={effortLineX}
            y2={Math.max(66, effortEndY - 46)}
            stroke={palette.effortColor}
            strokeWidth="3.5"
            markerEnd="url(#pulleyEffortArrow)"
          />
        )}

        <rect
          x={effortLineX + 14}
          y={effortDir === 'down' ? effortEndY + 4 : Math.max(68, effortEndY - 38)}
          width="154"
          height="40"
          rx="8"
          fill={palette.cardFill}
          stroke={palette.effortColor}
          strokeWidth="1.5"
          filter="url(#cadShadow)"
        />
        <text
          x={effortLineX + 91}
          y={effortDir === 'down' ? effortEndY + 21 : Math.max(85, effortEndY - 21)}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="800"
          fill={palette.effortColor}
          fontFamily="monospace"
        >
          F_in = {formatForce(calc.actualEffortN)}
        </text>
        <text
          x={effortLineX + 91}
          y={effortDir === 'down' ? effortEndY + 36 : Math.max(100, effortEndY - 6)}
          textAnchor="middle"
          fontSize="10"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          {pick('Rope Pull', 'Tarik Tali', '引張距離')}: {currentRopeTravelM.toFixed(2)} m
        </text>
      </g>

      {/* Left CAD Spec Card */}
      <g transform="translate(26, 72)" filter="url(#cadShadow)">
        <rect
          width="196"
          height="106"
          rx="14"
          fill={palette.cardFill}
          stroke={palette.cardStroke}
          strokeWidth="1.2"
        />
        <text
          x="14"
          y="23"
          fontSize="10.5"
          fontWeight="800"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          {pick('REEVING & EFFICIENCY', 'GEOMETRI & EFISIENSI', '掛け数・効率')}
        </text>
        <text
          x="14"
          y="46"
          fontSize="13"
          fontWeight="800"
          fill={palette.effortColor}
          fontFamily="monospace"
        >
          IMA = {calc.ima}:1 ({calc.effectiveFalls} {pick('falls', 'jalur', '本')})
        </text>
        <text
          x="14"
          y="66"
          fontSize="13"
          fontWeight="800"
          fill={palette.textPrimary}
          fontFamily="monospace"
        >
          AMA = {calc.ama.toFixed(2)}:1
        </text>
        <text
          x="14"
          y="85"
          fontSize="10.5"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          η = {(calc.efficiencyDecimal * 100).toFixed(0)}%  |  T_seg ={' '}
          {formatForce(calc.tensionPerSegmentN)}
        </text>
        <text
          x="14"
          y="99"
          fontSize="10"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          {pick('Beam Load:', 'Beban Balok:', '桁荷重:')}{' '}
          {formatForce(calc.anchorReactionN)}
        </text>
      </g>

      {/* Precision Height Ruler (Right Side) */}
      <g>
        <line
          x1={rulerX}
          y1={rulerTopY - 14}
          x2={rulerX}
          y2={rulerBottomY}
          stroke={palette.rulerColor}
          strokeWidth="2.2"
        />
        {[0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5].map((m) => {
          const ty = rulerBottomY - (m / maxLiftM) * maxLiftPx;
          const isMajor = Math.abs(m % 0.5) < 0.01;
          return (
            <g key={m}>
              <line
                x1={rulerX - (isMajor ? 10 : 5)}
                y1={ty}
                x2={rulerX + (isMajor ? 6 : 3)}
                y2={ty}
                stroke={palette.rulerColor}
                strokeWidth={isMajor ? 1.8 : 1}
              />
              {isMajor && (
                <text
                  x={rulerX + 12}
                  y={ty + 3.5}
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="monospace"
                  fill={palette.textSecondary}
                >
                  {m.toFixed(1)} m
                </text>
              )}
            </g>
          );
        })}

        {/* Live Lift Height Guide Line */}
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
          width="74"
          height="26"
          rx="7"
          fill={palette.cardFill}
          stroke={palette.effortColor}
          strokeWidth="1.5"
          filter="url(#cadShadow)"
        />
        <text
          x={rulerX + 89}
          y={loadBottomY + 4}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="800"
          fill={palette.effortColor}
          fontFamily="monospace"
        >
          {currentLiftM.toFixed(2)} m
        </text>
      </g>
    </svg>
  );
}
