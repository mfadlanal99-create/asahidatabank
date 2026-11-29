import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import type {
  InclinedPlaneInputs,
  InclinedPlaneMetrics,
} from './inclinedPlanePhysics';

interface InclinedPlaneSvgProps {
  inputs: InclinedPlaneInputs;
  metrics: InclinedPlaneMetrics;
  /** 0..1 normalized position along ramp (inclined-plane) or penetration progress (wedge) */
  positionNorm: number;
  velocityMs: number;
}

interface ArrowProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  label: string;
  dashed?: boolean;
  labelOffsetX?: number;
  labelOffsetY?: number;
}

function ForceArrow({
  x1,
  y1,
  x2,
  y2,
  color,
  label,
  dashed = false,
  labelOffsetX = 0,
  labelOffsetY = 0,
}: ArrowProps) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 4) return null;

  const ux = dx / len;
  const uy = dy / len;
  const headLen = Math.min(10, len * 0.35);
  const headWidth = 5;

  const tipX = x2;
  const tipY = y2;
  const baseX = tipX - ux * headLen;
  const baseY = tipY - uy * headLen;
  const perpX = -uy * headWidth;
  const perpY = ux * headWidth;

  const lx = tipX + ux * 14 + labelOffsetX;
  const ly = tipY + uy * 14 + labelOffsetY;

  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={baseX}
        y2={baseY}
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray={dashed ? '5 4' : undefined}
      />
      <polygon
        points={`${tipX},${tipY} ${baseX + perpX},${baseY + perpY} ${baseX - perpX},${baseY - perpY}`}
        fill={color}
      />
      <rect
        x={lx - 26}
        y={ly - 9}
        width={52}
        height={18}
        rx={6}
        fill="var(--md-surface-container)"
        fillOpacity={0.9}
        stroke={color}
        strokeOpacity={0.45}
        strokeWidth={1}
      />
      <text
        x={lx}
        y={ly + 3.5}
        textAnchor="middle"
        fontSize={10}
        fontWeight={700}
        fontFamily="monospace"
        fill={color}
      >
        {label}
      </text>
    </g>
  );
}

export function InclinedPlaneSvg({
  inputs,
  metrics,
  positionNorm,
  velocityMs,
}: InclinedPlaneSvgProps) {
  const { pick } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const bgFill = 'var(--md-surface-container-lowest)';
  const gridStroke = isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.05)';
  const panelFill = 'var(--md-surface-container)';
  const panelStroke = 'var(--md-outline-variant)';
  const textPrimary = 'var(--md-on-surface)';
  const textMuted = 'var(--md-on-surface-variant)';
  const steelFill = isDark ? '#334155' : '#cbd5e1';
  const steelStroke = isDark ? '#64748b' : '#64748b';
  const crateFill = isDark ? '#78350f' : '#f59e0b';
  const crateStroke = isDark ? '#f59e0b' : '#b45309';

  const thetaRad = (inputs.angleDeg * Math.PI) / 180;
  const sinT = Math.sin(thetaRad);
  const cosT = Math.cos(thetaRad);

  // Scale force magnitudes into 28..95 px for clean FBD readability
  const maxRefForce = Math.max(
    metrics.gravityN,
    Math.abs(inputs.appliedForceN),
    metrics.splittingForceN,
    100
  );
  const scaleForce = (f: number) => {
    const absF = Math.abs(f);
    if (absF < 0.5) return 0;
    return 24 + (absF / maxRefForce) * 68;
  };

  // Status badge styling
  const statusColor =
    metrics.motionState === 'stationary' || metrics.motionState === 'wedge-stalled'
      ? '#f59e0b'
      : metrics.motionState === 'sliding-up' || metrics.motionState === 'wedge-driving'
        ? '#10b981'
        : '#0ea5e9';

  const statusText =
    metrics.motionState === 'stationary'
      ? pick('Static Equilibrium', 'Setimbang Statis', '静止つり合い')
      : metrics.motionState === 'sliding-up'
        ? pick('Accelerating Up Ramp', 'Meluncur Naik', '斜面を上昇加速')
        : metrics.motionState === 'sliding-down'
          ? pick('Sliding Down Ramp', 'Meluncur Turun', '斜面を滑降')
          : metrics.motionState === 'wedge-driving'
            ? pick('Splitting Workpiece', 'Membelah Benda Kerja', 'ワークを分割中')
            : pick('Wedge Stalled', 'Baji Tertahan', 'くさび停止');

  // Inclined plane geometry
  const hingeX = 110;
  const groundY = 334;
  const rampLenPx = 285;
  const topX = hingeX + rampLenPx * cosT;
  const topY = groundY - rampLenPx * sinT;

  // Block placement along ramp (0.12..0.88 of rampLenPx)
  const blockDistPx = (0.12 + positionNorm * 0.72) * rampLenPx;
  const blockW = 54;
  const blockH = 36;
  // Center of block shifted perpendicular to ramp by blockH/2
  const contactX = hingeX + blockDistPx * cosT;
  const contactY = groundY - blockDistPx * sinT;
  const blockCx = contactX - (blockH / 2) * sinT;
  const blockCy = contactY - (blockH / 2) * cosT;

  // Angle arc
  const arcR = 52;
  const arcEndX = hingeX + arcR * cosT;
  const arcEndY = groundY - arcR * sinT;

  // Wedge geometry
  const wedgeCenterX = 300;
  const halfAlphaRad = thetaRad / 2;
  const wedgeTopW = 110;
  const wedgeHeightPx = (wedgeTopW / 2) / Math.tan(halfAlphaRad);
  const clampedWedgeH = Math.min(185, Math.max(85, wedgeHeightPx));
  const actualHalfTopW = clampedWedgeH * Math.tan(halfAlphaRad);
  const wedgeDropPx = positionNorm * 52;
  const wedgeTipY = 238 + wedgeDropPx;
  const wedgeTopY = wedgeTipY - clampedWedgeH;
  const splitGapPx = 10 + positionNorm * 44;

  return (
    <div className="overflow-hidden rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-lowest)]">
      <svg
        viewBox="0 0 780 390"
        className="h-auto w-full select-none"
        role="img"
        aria-label={pick(
          'Inclined Plane and Wedge Free-Body Diagram',
          'Diagram Benda Bebas Bidang Miring dan Baji',
          '斜面とくさびの自由体図'
        )}
      >
        <defs>
          <pattern
            id="ip-cad-grid"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke={gridStroke}
              strokeWidth="1"
            />
          </pattern>
        </defs>

        {/* Background */}
        <rect width="780" height="390" fill={bgFill} />
        <rect width="780" height="390" fill="url(#ip-cad-grid)" />

        {/* Header Title */}
        <text
          x={22}
          y={28}
          fontSize={12}
          fontWeight={800}
          letterSpacing={0.8}
          fill={textPrimary}
        >
          {inputs.mode === 'inclined-plane'
            ? pick('INCLINED PLANE — FREE-BODY DIAGRAM', 'BIDANG MIRING — DIAGRAM BENDA BEBAS', '斜面 — 自由体図')
            : pick('SPLITTING WEDGE — FORCE MULTIPLICATION', 'BAJI PEMISAH — PELIPATGANDAAN GAYA', 'くさび — 力の倍増')}
        </text>
        <text x={22} y={44} fontSize={10.5} fill={textMuted}>
          {inputs.mode === 'inclined-plane'
            ? pick(
                `θ = ${inputs.angleDeg}° | m = ${inputs.massKg} kg | μ = ${inputs.frictionCoeff.toFixed(2)}`,
                `θ = ${inputs.angleDeg}° | m = ${inputs.massKg} kg | μ = ${inputs.frictionCoeff.toFixed(2)}`,
                `θ = ${inputs.angleDeg}° | m = ${inputs.massKg} kg | μ = ${inputs.frictionCoeff.toFixed(2)}`
              )
            : pick(
                `Included θ = ${inputs.angleDeg}° (α = ${(inputs.angleDeg / 2).toFixed(1)}°) | μ = ${inputs.frictionCoeff.toFixed(2)}`,
                `Sudut Total θ = ${inputs.angleDeg}° (α = ${(inputs.angleDeg / 2).toFixed(1)}°) | μ = ${inputs.frictionCoeff.toFixed(2)}`,
                `くさび角 θ = ${inputs.angleDeg}° (α = ${(inputs.angleDeg / 2).toFixed(1)}°) | μ = ${inputs.frictionCoeff.toFixed(2)}`
              )}
        </text>

        {/* Ground / Base Plate */}
        <line
          x1={40}
          y1={groundY}
          x2={530}
          y2={groundY}
          stroke={steelStroke}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <rect
          x={40}
          y={groundY}
          width={490}
          height={12}
          fill={steelFill}
          fillOpacity={0.45}
        />

        {inputs.mode === 'inclined-plane' ? (
          <g>
            {/* Ramp Triangle Structure */}
            <polygon
              points={`${hingeX},${groundY} ${topX},${groundY} ${topX},${topY}`}
              fill={steelFill}
              fillOpacity={0.35}
              stroke={steelStroke}
              strokeWidth={2}
              strokeLinejoin="round"
            />

            {/* Ramp Top Surface Line */}
            <line
              x1={hingeX}
              y1={groundY}
              x2={topX}
              y2={topY}
              stroke={textPrimary}
              strokeWidth={4}
              strokeLinecap="round"
            />

            {/* Hinge Pin */}
            <circle
              cx={hingeX}
              cy={groundY}
              r={6}
              fill={panelFill}
              stroke={textPrimary}
              strokeWidth={2}
            />

            {/* Angle Arc */}
            <path
              d={`M ${hingeX + arcR},${groundY} A ${arcR},${arcR} 0 0,0 ${arcEndX},${arcEndY}`}
              fill="none"
              stroke="#f59e0b"
              strokeWidth={2}
            />
            <text
              x={hingeX + arcR + 10}
              y={groundY - 10}
              fontSize={11}
              fontWeight={700}
              fontFamily="monospace"
              fill="#f59e0b"
            >
              θ={inputs.angleDeg}°
            </text>

            {/* Height h dimension */}
            <line
              x1={topX + 18}
              y1={topY}
              x2={topX + 18}
              y2={groundY}
              stroke={textMuted}
              strokeWidth={1.2}
              strokeDasharray="3 3"
            />
            <text
              x={topX + 24}
              y={(topY + groundY) / 2 + 4}
              fontSize={10.5}
              fontWeight={700}
              fontFamily="monospace"
              fill={textMuted}
            >
              h
            </text>

            {/* Length L label */}
            <text
              x={(hingeX + topX) / 2 + 10}
              y={(groundY + topY) / 2 + 18}
              fontSize={10.5}
              fontWeight={700}
              fontFamily="monospace"
              fill={textMuted}
            >
              L
            </text>

            {/* Sliding Crate / Block */}
            <g transform={`translate(${blockCx}, ${blockCy}) rotate(${-inputs.angleDeg})`}>
              <rect
                x={-blockW / 2}
                y={-blockH / 2}
                width={blockW}
                height={blockH}
                rx={5}
                fill={crateFill}
                fillOpacity={0.85}
                stroke={crateStroke}
                strokeWidth={2}
              />
              <line
                x1={-blockW / 2 + 5}
                y1={-blockH / 2 + 5}
                x2={blockW / 2 - 5}
                y2={blockH / 2 - 5}
                stroke={crateStroke}
                strokeOpacity={0.5}
                strokeWidth={1.5}
              />
              <text
                x={0}
                y={4}
                textAnchor="middle"
                fontSize={10}
                fontWeight={800}
                fontFamily="monospace"
                fill={isDark ? '#fef3c7' : '#451a03'}
              >
                {inputs.massKg}kg
              </text>
            </g>

            {/* Center of Mass Dot */}
            <circle cx={blockCx} cy={blockCy} r={3.5} fill={textPrimary} />

            {/* FBD Force Vectors */}
            {/* 1. Gravity mg (straight down) */}
            <ForceArrow
              x1={blockCx}
              y1={blockCy}
              x2={blockCx}
              y2={blockCy + scaleForce(metrics.gravityN)}
              color="#f43f5e"
              label={`mg ${metrics.gravityN.toFixed(0)}N`}
              labelOffsetY={4}
            />

            {/* 2. Normal Force N (perpendicular up-left) */}
            <ForceArrow
              x1={blockCx}
              y1={blockCy}
              x2={blockCx - scaleForce(metrics.normalForceN) * sinT}
              y2={blockCy - scaleForce(metrics.normalForceN) * cosT}
              color="#10b981"
              label={`N ${metrics.normalForceN.toFixed(0)}N`}
              labelOffsetY={-4}
            />

            {/* 3. Parallel Gravity F_parallel (down-ramp, dashed) */}
            <ForceArrow
              x1={blockCx}
              y1={blockCy}
              x2={blockCx - scaleForce(metrics.parallelForceN) * cosT}
              y2={blockCy + scaleForce(metrics.parallelForceN) * sinT}
              color="#f59e0b"
              label={`F∥ ${metrics.parallelForceN.toFixed(0)}N`}
              dashed
              labelOffsetX={-10}
              labelOffsetY={10}
            />

            {/* 4. Friction Force f (opposes motion/tendency) */}
            {Math.abs(metrics.frictionForceN) >= 0.5 && (
              <ForceArrow
                x1={blockCx}
                y1={blockCy}
                x2={
                  blockCx +
                  Math.sign(metrics.frictionForceN) *
                    scaleForce(metrics.frictionForceN) *
                    cosT
                }
                y2={
                  blockCy -
                  Math.sign(metrics.frictionForceN) *
                    scaleForce(metrics.frictionForceN) *
                    sinT
                }
                color="#8b5cf6"
                label={`f ${Math.abs(metrics.frictionForceN).toFixed(0)}N`}
                labelOffsetY={-12}
              />
            )}

            {/* 5. Applied Force F_app (along ramp) */}
            {Math.abs(inputs.appliedForceN) >= 0.5 && (
              <ForceArrow
                x1={blockCx}
                y1={blockCy}
                x2={
                  blockCx +
                  Math.sign(inputs.appliedForceN) *
                    scaleForce(inputs.appliedForceN) *
                    cosT
                }
                y2={
                  blockCy -
                  Math.sign(inputs.appliedForceN) *
                    scaleForce(inputs.appliedForceN) *
                    sinT
                }
                color="#0ea5e9"
                label={`Fapp ${inputs.appliedForceN.toFixed(0)}N`}
                labelOffsetX={12}
                labelOffsetY={-14}
              />
            )}
          </g>
        ) : (
          <g>
            {/* WEDGE SPLITTING MODE */}
            {/* Left Workpiece Half */}
            <rect
              x={wedgeCenterX - splitGapPx - 120}
              y={230}
              width={120}
              height={104}
              rx={6}
              fill={crateFill}
              fillOpacity={0.75}
              stroke={crateStroke}
              strokeWidth={2}
            />
            <text
              x={wedgeCenterX - splitGapPx - 60}
              y={286}
              textAnchor="middle"
              fontSize={11}
              fontWeight={700}
              fontFamily="monospace"
              fill={isDark ? '#fef3c7' : '#451a03'}
            >
              {pick('Left Half', 'Belahan Kiri', '左半分')}
            </text>

            {/* Right Workpiece Half */}
            <rect
              x={wedgeCenterX + splitGapPx}
              y={230}
              width={120}
              height={104}
              rx={6}
              fill={crateFill}
              fillOpacity={0.75}
              stroke={crateStroke}
              strokeWidth={2}
            />
            <text
              x={wedgeCenterX + splitGapPx + 60}
              y={286}
              textAnchor="middle"
              fontSize={11}
              fontWeight={700}
              fontFamily="monospace"
              fill={isDark ? '#fef3c7' : '#451a03'}
            >
              {pick('Right Half', 'Belahan Kanan', '右半分')}
            </text>

            {/* Symmetric Splitting Wedge */}
            <polygon
              points={`${wedgeCenterX - actualHalfTopW},${wedgeTopY} ${wedgeCenterX + actualHalfTopW},${wedgeTopY} ${wedgeCenterX},${wedgeTipY}`}
              fill={steelFill}
              stroke={textPrimary}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />

            {/* Wedge Included Angle Label */}
            <text
              x={wedgeCenterX}
              y={wedgeTopY + 26}
              textAnchor="middle"
              fontSize={11}
              fontWeight={800}
              fontFamily="monospace"
              fill="#f59e0b"
            >
              θ={inputs.angleDeg}°
            </text>

            {/* Applied Downward Input Force F_in */}
            {inputs.appliedForceN >= 1 && (
              <ForceArrow
                x1={wedgeCenterX}
                y1={Math.max(45, wedgeTopY - 68)}
                x2={wedgeCenterX}
                y2={wedgeTopY - 4}
                color="#0ea5e9"
                label={`Fin ${inputs.appliedForceN.toFixed(0)}N`}
                labelOffsetY={-4}
              />
            )}

            {/* Left & Right Normal Forces from Workpiece */}
            {metrics.normalForceN >= 1 && (
              <>
                <ForceArrow
                  x1={wedgeCenterX - actualHalfTopW * 0.45}
                  y1={wedgeTipY - clampedWedgeH * 0.45}
                  x2={
                    wedgeCenterX -
                    actualHalfTopW * 0.45 -
                    scaleForce(metrics.normalForceN) * Math.cos(halfAlphaRad)
                  }
                  y2={
                    wedgeTipY -
                    clampedWedgeH * 0.45 +
                    scaleForce(metrics.normalForceN) * Math.sin(halfAlphaRad)
                  }
                  color="#10b981"
                  label={`N ${metrics.normalForceN.toFixed(0)}N`}
                  labelOffsetX={-10}
                />
                <ForceArrow
                  x1={wedgeCenterX + actualHalfTopW * 0.45}
                  y1={wedgeTipY - clampedWedgeH * 0.45}
                  x2={
                    wedgeCenterX +
                    actualHalfTopW * 0.45 +
                    scaleForce(metrics.normalForceN) * Math.cos(halfAlphaRad)
                  }
                  y2={
                    wedgeTipY -
                    clampedWedgeH * 0.45 +
                    scaleForce(metrics.normalForceN) * Math.sin(halfAlphaRad)
                  }
                  color="#10b981"
                  label={`N ${metrics.normalForceN.toFixed(0)}N`}
                  labelOffsetX={10}
                />
              </>
            )}

            {/* Horizontal Splitting Output Forces */}
            {metrics.splittingForceN >= 1 && (
              <>
                <ForceArrow
                  x1={wedgeCenterX - splitGapPx - 20}
                  y1={256}
                  x2={
                    wedgeCenterX -
                    splitGapPx -
                    20 -
                    scaleForce(metrics.splittingForceN * 0.5)
                  }
                  y2={256}
                  color="#f59e0b"
                  label={`Fsplit ${(metrics.splittingForceN / 2).toFixed(0)}N`}
                  labelOffsetX={-10}
                  labelOffsetY={-16}
                />
                <ForceArrow
                  x1={wedgeCenterX + splitGapPx + 20}
                  y1={256}
                  x2={
                    wedgeCenterX +
                    splitGapPx +
                    20 +
                    scaleForce(metrics.splittingForceN * 0.5)
                  }
                  y2={256}
                  color="#f59e0b"
                  label={`Fsplit ${(metrics.splittingForceN / 2).toFixed(0)}N`}
                  labelOffsetX={10}
                  labelOffsetY={-16}
                />
              </>
            )}
          </g>
        )}

        {/* Top-Right Status & FBD Legend Card */}
        <g transform="translate(550, 20)">
          <rect
            x={0}
            y={0}
            width={210}
            height={178}
            rx={16}
            fill={panelFill}
            stroke={panelStroke}
            strokeWidth={1.2}
          />
          {/* Motion State Pill */}
          <rect
            x={12}
            y={12}
            width={186}
            height={26}
            rx={13}
            fill={statusColor}
            fillOpacity={0.16}
            stroke={statusColor}
            strokeOpacity={0.5}
          />
          <circle cx={26} cy={25} r={4} fill={statusColor} />
          <text
            x={36}
            y={29}
            fontSize={10.5}
            fontWeight={800}
            fill={statusColor}
          >
            {statusText}
          </text>

          {/* Live Velocity & Position */}
          <text
            x={14}
            y={56}
            fontSize={10}
            fontWeight={700}
            fontFamily="monospace"
            fill={textMuted}
          >
            {inputs.mode === 'inclined-plane'
              ? `v = ${velocityMs.toFixed(2)} m/s | s = ${(positionNorm * 100).toFixed(0)}%`
              : `Split = ${(positionNorm * 100).toFixed(0)}% | IMA = ${metrics.ima.toFixed(2)}×`}
          </text>

          {/* Legend Items */}
          <g transform="translate(14, 72)" fontSize={10.5} fontWeight={600}>
            <circle cx={6} cy={4} r={4} fill="#f43f5e" />
            <text x={16} y={8} fill={textPrimary}>
              {pick('Gravity (mg)', 'Gaya Berat (mg)', '重力 (mg)')}
            </text>

            <circle cx={6} cy={24} r={4} fill="#10b981" />
            <text x={16} y={28} fill={textPrimary}>
              {pick('Normal Force (N)', 'Gaya Normal (N)', '垂直抗力 (N)')}
            </text>

            <circle cx={6} cy={44} r={4} fill="#f59e0b" />
            <text x={16} y={48} fill={textPrimary}>
              {inputs.mode === 'inclined-plane'
                ? pick('Parallel Gravity (F∥)', 'Gravitasi Sejajar (F∥)', '斜面平行成分 (F∥)')
                : pick('Splitting Force (Fsplit)', 'Gaya Belah (Fsplit)', '分割力 (Fsplit)')}
            </text>

            <circle cx={6} cy={64} r={4} fill="#8b5cf6" />
            <text x={16} y={68} fill={textPrimary}>
              {pick('Friction (f = μN)', 'Gesekan (f = μN)', '摩擦力 (f = μN)')}
            </text>

            <circle cx={6} cy={84} r={4} fill="#0ea5e9" />
            <text x={16} y={88} fill={textPrimary}>
              {pick('Applied Force (Fapp)', 'Gaya Luar (Fapp)', '外力 (Fapp)')}
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}
