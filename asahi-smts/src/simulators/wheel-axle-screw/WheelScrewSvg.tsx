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

  const bg = 'var(--md-surface-container-low)';
  const textPrimary = 'var(--md-on-surface)';
  const textMuted = 'var(--md-on-surface-variant)';
  const metalLight = isDark ? '#94a3b8' : '#cbd5e1';
  const metalMid = isDark ? '#475569' : '#94a3b8';
  const metalDark = isDark ? '#1e293b' : '#475569';
  const housingFill = isDark ? '#0f172a' : '#e2e8f0';
  const housingStroke = isDark ? '#64748b' : '#475569';
  const accentBlue = isDark ? '#38bdf8' : '#0284c7';
  const accentAmber = isDark ? '#fbbf24' : '#d97706';
  const accentEmerald = isDark ? '#34d399' : '#059669';
  const accentRose = isDark ? '#fb7185' : '#e11d48';

  const angleRad = (angleDeg * Math.PI) / 180;

  if (mode === 'wheel-axle') {
    const cx = 225;
    const cy = 175;
    // Map handleRadiusMm (100..500) -> 58..112 px
    const wheelR = 58 + ((Math.min(500, Math.max(100, handleRadiusMm)) - 100) / 400) * 54;
    // Map axle radius (15..150) -> 16..48 px (always smaller than wheelR - 10)
    const axleR = Math.min(
      wheelR - 12,
      16 + ((Math.min(150, Math.max(15, secondaryMm)) - 15) / 135) * 32
    );

    const knobX = cx + wheelR * Math.cos(angleRad);
    const knobY = cy + wheelR * Math.sin(angleRad);
    // Tangent effort arrow direction (clockwise rotation)
    const tangentX = -Math.sin(angleRad);
    const tangentY = Math.cos(angleRad);

    const ropeX = cx + axleR;
    const loadTopY = 250 - liftProgress * 58;
    const loadSize = 44 + Math.min(24, (loadMassKg / 1000) * 24);

    return (
      <svg
        viewBox="0 0 640 360"
        className="h-full w-full select-none rounded-[22px]"
        style={{ background: bg }}
        role="img"
        aria-label={pick('Wheel and Axle Winch Diagram', 'Diagram Derek Roda dan Poros', '輪軸ウインチ図')}
      >
        <defs>
          <marker
            id="was-arrow-blue"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={accentBlue} />
          </marker>
          <marker
            id="was-arrow-amber"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={accentAmber} />
          </marker>
        </defs>

        {/* Subtle grid */}
        <pattern id="was-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke={isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.06)'}
            strokeWidth="1"
          />
        </pattern>
        <rect width="640" height="360" fill="url(#was-grid)" />

        {/* Floor datum */}
        <line
          x1="36"
          y1="332"
          x2="604"
          y2="332"
          stroke={housingStroke}
          strokeWidth="2"
          strokeDasharray="6 4"
        />

        {/* Support A-frame behind wheel */}
        <path
          d={`M ${cx - 56} 332 L ${cx - 12} ${cy - 8} L ${cx + 12} ${cy - 8} L ${cx + 56} 332 Z`}
          fill={housingFill}
          stroke={housingStroke}
          strokeWidth="2"
          opacity="0.85"
        />

        {/* Large Handwheel */}
        <g>
          <circle
            cx={cx}
            cy={cy}
            r={wheelR}
            fill="none"
            stroke={accentBlue}
            strokeWidth="10"
            opacity="0.22"
          />
          <circle
            cx={cx}
            cy={cy}
            r={wheelR}
            fill="none"
            stroke={metalLight}
            strokeWidth="6"
          />
          <circle
            cx={cx}
            cy={cy}
            r={wheelR - 3}
            fill="none"
            stroke={metalDark}
            strokeWidth="1.5"
          />

          {/* 6 rotating spokes */}
          {[0, 60, 120, 180, 240, 300].map((offsetDeg) => {
            const rad = ((angleDeg + offsetDeg) * Math.PI) / 180;
            const x1 = cx + axleR * Math.cos(rad);
            const y1 = cy + axleR * Math.sin(rad);
            const x2 = cx + (wheelR - 3) * Math.cos(rad);
            const y2 = cy + (wheelR - 3) * Math.sin(rad);
            return (
              <line
                key={offsetDeg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={metalMid}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            );
          })}
        </g>

        {/* Axle Drum (concentric) */}
        <circle
          cx={cx}
          cy={cy}
          r={axleR}
          fill={metalDark}
          stroke={accentAmber}
          strokeWidth="2.5"
        />
        {/* Rope wraps on axle drum */}
        <circle
          cx={cx}
          cy={cy}
          r={axleR - 3}
          fill="none"
          stroke={accentAmber}
          strokeWidth="1.5"
          strokeDasharray="4 3"
          transform={`rotate(${angleDeg} ${cx} ${cy})`}
        />
        {/* Center shaft pin */}
        <circle cx={cx} cy={cy} r="6" fill={metalLight} stroke={metalDark} strokeWidth="1.5" />

        {/* Rotating Crank Knob & Effort Force Vector */}
        <circle
          cx={knobX}
          cy={knobY}
          r="7.5"
          fill={accentBlue}
          stroke={isDark ? '#0f172a' : '#ffffff'}
          strokeWidth="2"
        />
        <line
          x1={knobX}
          y1={knobY}
          x2={knobX + tangentX * 42}
          y2={knobY + tangentY * 42}
          stroke={accentBlue}
          strokeWidth="2.5"
          markerEnd="url(#was-arrow-blue)"
        />
        <text
          x={knobX + tangentX * 52}
          y={knobY + tangentY * 52}
          fill={accentBlue}
          fontSize="11"
          fontWeight="700"
          textAnchor="middle"
          dominantBaseline="middle"
        >
          Fe = {calc.effortForceN.toFixed(0)} N
        </text>

        {/* Vertical Rope from Axle Tangent to Load */}
        <line
          x1={ropeX}
          y1={cy}
          x2={ropeX}
          y2={loadTopY}
          stroke={accentAmber}
          strokeWidth="3"
        />

        {/* Suspended Load Block */}
        <g transform={`translate(${ropeX - loadSize / 2}, ${loadTopY})`}>
          {/* Shackle */}
          <path
            d={`M ${loadSize / 2 - 7} 0 L ${loadSize / 2 - 7} -8 A 7 7 0 0 1 ${loadSize / 2 + 7} -8 L ${loadSize / 2 + 7} 0`}
            fill="none"
            stroke={metalLight}
            strokeWidth="2.5"
          />
          <rect
            x="0"
            y="0"
            width={loadSize}
            height={loadSize}
            rx="6"
            fill={housingFill}
            stroke={accentAmber}
            strokeWidth="2.2"
          />
          <text
            x={loadSize / 2}
            y={loadSize / 2 - 3}
            fill={textPrimary}
            fontSize="12"
            fontWeight="800"
            textAnchor="middle"
          >
            {loadMassKg} kg
          </text>
          <text
            x={loadSize / 2}
            y={loadSize / 2 + 12}
            fill={textMuted}
            fontSize="9.5"
            fontWeight="600"
            textAnchor="middle"
          >
            {calc.loadForceN.toFixed(0)} N
          </text>
          {/* Downward Load Vector */}
          <line
            x1={loadSize / 2}
            y1={loadSize + 4}
            x2={loadSize / 2}
            y2={loadSize + 30}
            stroke={accentAmber}
            strokeWidth="2.5"
            markerEnd="url(#was-arrow-amber)"
          />
        </g>

        {/* Dimension Callout Card (Right side) */}
        <g transform="translate(415, 36)">
          <rect
            x="0"
            y="0"
            width="196"
            height="134"
            rx="14"
            fill={housingFill}
            stroke={housingStroke}
            strokeWidth="1.2"
            opacity="0.92"
          />
          <text x="14" y="24" fill={textPrimary} fontSize="12" fontWeight="800">
            {pick('WHEEL & AXLE WINCH', 'DEREK RODA & POROS', '輪軸ウインチ')}
          </text>
          <text x="14" y="46" fill={accentBlue} fontSize="11" fontWeight="700">
            R_wheel = {handleRadiusMm} mm
          </text>
          <text x="14" y="65" fill={accentAmber} fontSize="11" fontWeight="700">
            r_axle = {secondaryMm} mm
          </text>
          <text x="14" y="86" fill={textMuted} fontSize="11" fontWeight="600">
            IMA = {calc.ima.toFixed(2)} : 1
          </text>
          <text x="14" y="105" fill={accentEmerald} fontSize="11" fontWeight="700">
            AMA = {calc.ama.toFixed(2)} : 1 (η={efficiencyPct}%)
          </text>
          <text x="14" y="124" fill={textMuted} fontSize="10.5" fontWeight="600">
            {pick('Rope/rev', 'Tali/putaran', '巻取/回転')}: {calc.advancePerTurnMm.toFixed(0)} mm
          </text>
        </g>
      </svg>
    );
  }

  // SCREW JACK MODE
  const cx = 240;
  const baseBottomY = 330;
  const baseHeight = 76;
  const baseTopY = baseBottomY - baseHeight;
  // Lift travel: 12..68 px
  const screwExtension = 18 + liftProgress * 58;
  const collarY = baseTopY - screwExtension;
  // Visual pitch spacing (px) mapped from 2..20 mm -> 6..16 px
  const threadSpacing = 6 + ((Math.min(20, Math.max(2, secondaryMm)) - 2) / 18) * 10;
  const threadPhase = ((angleDeg % 360) / 360) * threadSpacing;
  // Handle bar visual half-length mapped from 100..500 mm -> 62..136 px
  const handleHalfLen = 62 + ((Math.min(500, Math.max(100, handleRadiusMm)) - 100) / 400) * 74;
  // 3D foreshortening as handle rotates around vertical axis
  const handleProjX = Math.cos(angleRad) * handleHalfLen;
  const handleDepthScale = Math.sin(angleRad); // -1..1
  const loadW = 104;
  const loadH = 54;

  const threadCount = Math.ceil((baseTopY - collarY + 24) / threadSpacing) + 2;

  return (
    <svg
      viewBox="0 0 640 360"
      className="h-full w-full select-none rounded-[22px]"
      style={{ background: bg }}
      role="img"
      aria-label={pick('Power Screw Jack Diagram', 'Diagram Dongkrak Ulir Daya', 'ねじジャッキ図')}
    >
      <defs>
        <marker
          id="sj-arrow-blue"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={accentBlue} />
        </marker>
        <marker
          id="sj-arrow-amber"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={accentAmber} />
        </marker>
        <clipPath id="screw-shaft-clip">
          <rect x={cx - 17} y={collarY} width="34" height={baseTopY - collarY} />
        </clipPath>
      </defs>

      {/* Subtle grid */}
      <pattern id="sj-grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path
          d="M 24 0 L 0 0 0 24"
          fill="none"
          stroke={isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.06)'}
          strokeWidth="1"
        />
      </pattern>
      <rect width="640" height="360" fill="url(#sj-grid)" />

      {/* Ground datum */}
      <line
        x1="36"
        y1={baseBottomY}
        x2="604"
        y2={baseBottomY}
        stroke={housingStroke}
        strokeWidth="2"
        strokeDasharray="6 4"
      />

      {/* Threaded Power Screw Shaft */}
      <rect
        x={cx - 17}
        y={collarY}
        width="34"
        height={baseTopY - collarY}
        fill={metalMid}
        stroke={metalDark}
        strokeWidth="2"
      />
      <g clipPath="url(#screw-shaft-clip)">
        {Array.from({ length: threadCount }).map((_, idx) => {
          const ty = collarY - threadSpacing + idx * threadSpacing + threadPhase;
          return (
            <line
              key={idx}
              x1={cx - 19}
              y1={ty}
              x2={cx + 19}
              y2={ty + threadSpacing * 0.45}
              stroke={metalLight}
              strokeWidth="2.4"
            />
          );
        })}
      </g>

      {/* Jack Base Housing (trapezoidal cast housing) */}
      <path
        d={`M ${cx - 58} ${baseBottomY} L ${cx - 38} ${baseTopY} L ${cx + 38} ${baseTopY} L ${cx + 58} ${baseBottomY} Z`}
        fill={housingFill}
        stroke={housingStroke}
        strokeWidth="2.2"
      />
      {/* Bronze Nut Collar on top of base */}
      <rect
        x={cx - 30}
        y={baseTopY - 12}
        width="60"
        height="12"
        rx="3"
        fill={accentAmber}
        opacity="0.85"
        stroke={metalDark}
        strokeWidth="1.5"
      />
      <text
        x={cx}
        y={baseTopY + 34}
        fill={textMuted}
        fontSize="10.5"
        fontWeight="700"
        textAnchor="middle"
      >
        {pick('JACK NUT HOUSING', 'RUMAH MUR DONGKRAK', 'ジャッキナット本体')}
      </text>

      {/* Rotating Handle / Tommy Bar */}
      <g>
        <line
          x1={cx}
          y1={collarY + 10}
          x2={cx + handleProjX}
          y2={collarY + 10 + handleDepthScale * 10}
          stroke={accentBlue}
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Handle grip knob */}
        <circle
          cx={cx + handleProjX}
          cy={collarY + 10 + handleDepthScale * 10}
          r={6.5 + handleDepthScale * 1.5}
          fill={accentBlue}
          stroke={isDark ? '#0f172a' : '#ffffff'}
          strokeWidth="2"
        />
        {/* Effort force vector */}
        <line
          x1={cx + handleProjX}
          y1={collarY + 10 + handleDepthScale * 10}
          x2={cx + handleProjX}
          y2={collarY + 46 + handleDepthScale * 10}
          stroke={accentBlue}
          strokeWidth="2.2"
          markerEnd="url(#sj-arrow-blue)"
        />
        <text
          x={cx + handleProjX}
          y={collarY + 60 + handleDepthScale * 10}
          fill={accentBlue}
          fontSize="11"
          fontWeight="700"
          textAnchor="middle"
        >
          Fe = {calc.effortForceN.toFixed(0)} N
        </text>
      </g>

      {/* Thrust Collar & Saddle */}
      <rect
        x={cx - 24}
        y={collarY - 8}
        width="48"
        height="18"
        rx="4"
        fill={metalLight}
        stroke={metalDark}
        strokeWidth="2"
      />

      {/* Lifted Load Block */}
      <g transform={`translate(${cx - loadW / 2}, ${collarY - 8 - loadH})`}>
        <rect
          x="0"
          y="0"
          width={loadW}
          height={loadH}
          rx="8"
          fill={housingFill}
          stroke={accentAmber}
          strokeWidth="2.4"
        />
        <text
          x={loadW / 2}
          y={loadH / 2 - 4}
          fill={textPrimary}
          fontSize="13"
          fontWeight="800"
          textAnchor="middle"
        >
          {loadMassKg} kg
        </text>
        <text
          x={loadW / 2}
          y={loadH / 2 + 12}
          fill={textMuted}
          fontSize="10"
          fontWeight="600"
          textAnchor="middle"
        >
          {calc.loadForceN.toFixed(0)} N
        </text>
        {/* Downward Load Vector */}
        <line
          x1={loadW / 2}
          y1="-24"
          x2={loadW / 2}
          y2="-4"
          stroke={accentAmber}
          strokeWidth="2.5"
          markerEnd="url(#sj-arrow-amber)"
        />
      </g>

      {/* Telemetry & Self-Locking Info Card (Right side) */}
      <g transform="translate(412, 34)">
        <rect
          x="0"
          y="0"
          width="202"
          height="162"
          rx="14"
          fill={housingFill}
          stroke={housingStroke}
          strokeWidth="1.2"
          opacity="0.92"
        />
        <text x="14" y="24" fill={textPrimary} fontSize="12" fontWeight="800">
          {pick('POWER SCREW JACK', 'DONGKRAK ULIR DAYA', '送りねじジャッキ')}
        </text>
        <text x="14" y="46" fill={accentBlue} fontSize="11" fontWeight="700">
          R_handle = {handleRadiusMm} mm
        </text>
        <text x="14" y="65" fill={accentAmber} fontSize="11" fontWeight="700">
          Pitch p = {secondaryMm} mm/rev
        </text>
        <text x="14" y="85" fill={textMuted} fontSize="11" fontWeight="600">
          IMA = {calc.ima.toFixed(1)} : 1
        </text>
        <text x="14" y="104" fill={accentEmerald} fontSize="11" fontWeight="700">
          AMA = {calc.ama.toFixed(1)} : 1 (η={efficiencyPct}%)
        </text>

        {/* Self-locking status pill */}
        <rect
          x="14"
          y="120"
          width="174"
          height="26"
          rx="13"
          fill={
            calc.isSelfLocking
              ? isDark
                ? 'rgba(16,185,129,0.2)'
                : '#d1fae5'
              : isDark
              ? 'rgba(244,63,94,0.2)'
              : '#ffe4e6'
          }
          stroke={calc.isSelfLocking ? accentEmerald : accentRose}
          strokeWidth="1.2"
        />
        <text
          x="101"
          y="137"
          fill={calc.isSelfLocking ? accentEmerald : accentRose}
          fontSize="10.5"
          fontWeight="800"
          textAnchor="middle"
        >
          {calc.isSelfLocking
            ? pick('SELF-LOCKING (η < 50%)', 'SELF-LOCKING (η < 50%)', 'セルフロック (η < 50%)')
            : pick('BACK-DRIVE RISK (η ≥ 50%)', 'RISIKO TURUN SENDIRI (η ≥ 50%)', '逆転リスク (η ≥ 50%)')}
        </text>
      </g>
    </svg>
  );
}
