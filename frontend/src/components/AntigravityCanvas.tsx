import { useEffect, useRef } from "react";

interface AntigravityCanvasProps {
  dark: boolean;
  variant?: "hero" | "workspace";
}

interface DashParticle {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  jitter: number;
}

export function AntigravityCanvas({ dark, variant = "workspace" }: AntigravityCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles: DashParticle[] = [];

    const buildGrid = () => {
      const targetCount = variant === "hero" ? 450 : 320;
      const area = Math.max(1, width * height);
      const step = Math.sqrt(area / targetCount);
      const cols = Math.ceil(width / step) + 1;
      const rows = Math.ceil(height / step) + 1;
      const next: DashParticle[] = [];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hx = (c + 0.5) * step + (Math.random() - 0.5) * step * 0.72;
          const hy = (r + 0.5) * step + (Math.random() - 0.5) * step * 0.72;
          next.push({
            homeX: hx,
            homeY: hy,
            x: hx,
            y: hy,
            vx: 0,
            vy: 0,
            jitter: 0.78 + Math.random() * 0.44,
          });
        }
      }
      particles = next;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildGrid();
    };

    resize();

    const mouse = {
      x: width * 0.48,
      y: height * 0.48,
      hasMoved: false,
    };
    let fx = mouse.x;
    let fy = mouse.y;

    const onPointerMove = (e: MouseEvent | PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.hasMoved = true;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onPointerMove, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let time = 0;
    const alphaScale = variant === "workspace" ? 0.45 : 1.0;

    const tick = () => {
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      if (!mouse.hasMoved) {
        mouse.x = width * 0.48 + Math.cos(time * 0.42) * Math.min(95, width * 0.1);
        mouse.y = height * 0.48 + Math.sin(time * 0.35) * Math.min(60, height * 0.07);
      }

      fx += (mouse.x - fx) * 0.09;
      fy += (mouse.y - fy) * 0.09;

      const ringCenter = 295;
      const ringWidth = 185;
      ctx.lineCap = "round";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.homeX - fx;
        const dy = p.homeY - fy;
        const dist = Math.hypot(dx, dy) || 1;
        const angle = Math.atan2(dy, dx);
        const ux = dx / dist;
        const uy = dy / dist;

        const norm = (dist - ringCenter) / ringWidth;
        const ringEnv = Math.exp(-norm * norm * 1.75);

        const ripple = Math.sin(dist * 0.032 - time * 2.2) * 14 * ringEnv;
        const push = dist < 230 ? Math.pow(1 - dist / 230, 1.5) * 55 : 0;
        const tx = p.homeX + ux * (ripple + push);
        const ty = p.homeY + uy * (ripple + push);

        // Spring inertia
        p.vx = (p.vx + (tx - p.x) * 0.09) * 0.80;
        p.vy = (p.vy + (ty - p.y) * 0.09) * 0.80;
        p.x += p.vx;
        p.y += p.vy;

        // Pure radial orientation pointing outward from cursor focus (fx, fy)
        const dashAngle = Math.atan2(p.y - fy, p.x - fx);
        const halfLen = (0.65 + ringEnv * 2.55) * p.jitter;
        const baseAlpha =
          (0.075 + ringEnv * 0.80) * (dist < 135 ? (dist / 135) * 0.28 : 1) * alphaScale;

        // Color gradient: Left/upper-left Crimson/Rose -> Violet -> Right/outer Cobalt Blue
        const leftness = Math.max(0, Math.min(1, (-Math.cos(angle) + 0.35) / 1.35));
        const activeMix = Math.min(1, ringEnv * 1.2);

        let r: number;
        let g: number;
        let b: number;

        if (leftness > 0.5 && activeMix > 0.12) {
          const t = (leftness - 0.5) * 2 * activeMix;
          r = Math.round(124 + (225 - 124) * t);
          g = Math.round(58 + (29 - 58) * t);
          b = Math.round(237 + (72 - 237) * t);
        } else {
          const t = leftness * activeMix;
          r = Math.round(37 + (124 - 37) * t);
          g = Math.round(99 + (58 - 99) * t);
          b = Math.round(235 + (237 - 235) * t);
        }

        if (dark) {
          r = Math.min(255, r + 35);
          g = Math.min(255, g + 35);
          b = Math.min(255, b + 15);
        }

        const cosA = Math.cos(dashAngle);
        const sinA = Math.sin(dashAngle);

        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${baseAlpha.toFixed(3)})`;
        ctx.lineWidth = 1.5 + ringEnv * 0.75;
        ctx.beginPath();
        ctx.moveTo(p.x - cosA * halfLen, p.y - sinA * halfLen);
        ctx.lineTo(p.x + cosA * halfLen, p.y + sinA * halfLen);
        ctx.stroke();
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [dark, variant]);

  return <canvas ref={canvasRef} className="gm-antigravity-canvas" aria-hidden="true" />;
}
