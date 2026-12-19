import { useEffect, useRef } from 'react';
import { ThemeMode } from '../types/dream';

interface SkyCanvasProps {
  theme: ThemeMode;
}

export function SkyCanvas({ theme }: SkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let w = 0;
    let h = 0;
    let rafId = 0;

    function syncSize() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      if (nw !== w || nh !== h) {
        w = nw;
        h = nh;
        canvas.width = Math.round(nw * dpr);
        canvas.height = Math.round(nh * dpr);
        ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    syncSize();
    window.addEventListener('resize', syncSize);

    const isDark = theme === 'dark';

    const stars = Array.from({ length: isDark ? 88 : 56 }, (_, i) => ({
      xRatio: ((i * 67) % 1000) / 1000,
      yRatio: ((i * 37) % 940) / 940,
      r: i % 5 === 0 ? (isDark ? 2.2 : 2.4) : i % 2 === 0 ? 1.45 : 1.0,
      speed: (isDark ? 0.00004 : 0.00006) + (i % 5) * 0.000018,
      phase: i * 0.65,
      gold: isDark && i % 5 === 0,
      sparkle: i % (isDark ? 8 : 6) === 0,
    }));

    const darkClouds = [
      {
        xRatio: 0.16,
        yRatio: 0.14,
        s: 1.45,
        speed: 0.00009,
        color: 'rgba(116,132,218,0.22)',
        glow: 'rgba(184,195,255,0.12)',
      },
      {
        xRatio: 0.72,
        yRatio: 0.28,
        s: 1.35,
        speed: 0.00006,
        color: 'rgba(154,122,214,0.20)',
        glow: 'rgba(210,189,243,0.11)',
      },
      {
        xRatio: 0.3,
        yRatio: 0.52,
        s: 1.6,
        speed: 0.00008,
        color: 'rgba(105,120,205,0.20)',
        glow: 'rgba(241,191,95,0.09)',
      },
      {
        xRatio: 0.78,
        yRatio: 0.74,
        s: 1.3,
        speed: 0.00007,
        color: 'rgba(130,115,205,0.18)',
        glow: 'rgba(184,195,255,0.10)',
      },
      {
        xRatio: 0.5,
        yRatio: 0.88,
        s: 1.2,
        speed: 0.00005,
        color: 'rgba(98,112,190,0.16)',
        glow: 'rgba(184,195,255,0.08)',
      },
    ];

    const lightClouds = [
      {
        xRatio: 0.14,
        yRatio: 0.12,
        s: 1.45,
        speed: 0.00011,
        tint: 'rgba(255,255,255,0.84)',
        shade: 'rgba(155,168,232,0.38)',
      },
      {
        xRatio: 0.72,
        yRatio: 0.22,
        s: 1.25,
        speed: 0.00008,
        tint: 'rgba(255,255,255,0.78)',
        shade: 'rgba(176,162,232,0.32)',
      },
      {
        xRatio: 0.28,
        yRatio: 0.44,
        s: 1.55,
        speed: 0.00006,
        tint: 'rgba(255,255,255,0.74)',
        shade: 'rgba(155,168,232,0.30)',
      },
      {
        xRatio: 0.8,
        yRatio: 0.64,
        s: 1.35,
        speed: 0.00009,
        tint: 'rgba(255,255,255,0.74)',
        shade: 'rgba(218,184,238,0.30)',
      },
      {
        xRatio: 0.2,
        yRatio: 0.82,
        s: 1.4,
        speed: 0.00008,
        tint: 'rgba(255,255,255,0.72)',
        shade: 'rgba(155,168,232,0.26)',
      },
    ];

    const puffs: [number, number, number, number][] = [
      [-38, 4, 30, 20],
      [0, -8, 38, 26],
      [38, 4, 28, 19],
      [-16, 10, 34, 18],
      [18, 10, 32, 18],
    ];

    function drawDarkCloud(x: number, y: number, s: number, color: string, glow: string) {
      if (!ctx) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(0, 8, 86, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      for (const [px, py, rx, ry] of puffs) {
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawLightCloud(x: number, y: number, s: number, tint: string, shade: string) {
      if (!ctx) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.ellipse(0, 12, 74, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tint;
      for (const [px, py, rx, ry] of puffs) {
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawSparkle(x: number, y: number, size: number, alpha: number, gold: boolean) {
      if (!ctx) return;
      ctx.save();
      ctx.translate(x, y);
      if (isDark) {
        ctx.fillStyle = gold
          ? `rgba(241,191,95,${alpha})`
          : `rgba(220,228,255,${alpha})`;
      } else {
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      }
      ctx.beginPath();
      ctx.moveTo(0, -size * 2.5);
      ctx.quadraticCurveTo(0, 0, size * 2.5, 0);
      ctx.quadraticCurveTo(0, 0, 0, size * 2.5);
      ctx.quadraticCurveTo(0, 0, -size * 2.5, 0);
      ctx.quadraticCurveTo(0, 0, 0, -size * 2.5);
      ctx.fill();
      ctx.restore();
    }

    let t = 0;

    function renderFrame() {
      if (!ctx) return;
      syncSize();
      ctx.clearRect(0, 0, w, h);

      if (isDark) {
        for (const c of darkClouds) {
          if (!prefersReducedMotion) {
            c.xRatio = (c.xRatio + c.speed + 0.16) % 1.32 - 0.16;
          }
          drawDarkCloud(c.xRatio * w, c.yRatio * h, c.s, c.color, c.glow);
        }
      } else {
        for (const c of lightClouds) {
          if (!prefersReducedMotion) {
            c.xRatio = (c.xRatio + c.speed + 0.16) % 1.32 - 0.16;
          }
          drawLightCloud(c.xRatio * w, c.yRatio * h, c.s, c.tint, c.shade);
        }
      }

      for (const s of stars) {
        if (!prefersReducedMotion) {
          s.xRatio = (s.xRatio + s.speed) % 1;
        }
        const sx = s.xRatio * w;
        const sy = s.yRatio * h;
        const alpha = prefersReducedMotion
          ? 0.72
          : isDark
          ? 0.45 + 0.5 * Math.sin(t * 0.04 + s.phase)
          : 0.45 + 0.45 * Math.sin(t * 0.035 + s.phase);

        if (s.sparkle) {
          drawSparkle(sx, sy, s.r * 1.3, alpha, s.gold);
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
          if (isDark) {
            ctx.fillStyle = s.gold
              ? `rgba(241,191,95,${alpha})`
              : `rgba(226,232,255,${alpha})`;
          } else {
            ctx.fillStyle =
              s.r > 2
                ? `rgba(255,250,235,${alpha})`
                : `rgba(67,85,185,${alpha * 0.65})`;
          }
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        t += 1;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    }

    renderFrame();

    return () => {
      window.removeEventListener('resize', syncSize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}
