"use client";

import { useEffect, useRef } from "react";

interface Flake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  phase: number;
  opacity: number;
  layer: 0 | 1 | 2;
}

/**
 * Lightweight 60fps HTML5 Canvas snowfall across 3 parallax depth layers.
 * Automatically honors `prefers-reduced-motion`.
 */
export function SnowfallCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = mediaQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const flakeCount = width < 520 ? 48 : 82;
    const flakes: Flake[] = Array.from({ length: flakeCount }, (_, i) => {
      const layer = (i % 3) as 0 | 1 | 2;
      const radius =
        layer === 0
          ? 0.9 + Math.random() * 0.9
          : layer === 1
            ? 1.5 + Math.random() * 1.1
            : 2.3 + Math.random() * 1.3;
      const speedY =
        layer === 0
          ? 0.25 + Math.random() * 0.25
          : layer === 1
            ? 0.52 + Math.random() * 0.35
            : 0.9 + Math.random() * 0.45;
      const opacity =
        layer === 0
          ? 0.22 + Math.random() * 0.2
          : layer === 1
            ? 0.4 + Math.random() * 0.25
            : 0.62 + Math.random() * 0.28;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius,
        speedY,
        driftX: 0.18 + layer * 0.14 + Math.random() * 0.15,
        phase: Math.random() * Math.PI * 2,
        opacity,
        layer,
      };
    });

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 250, 240, ${f.opacity * 0.7})`;
        ctx.fill();
      }
    };

    let rafId = 0;
    let tick = 0;

    const animate = () => {
      tick += 0.012;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY;
        f.x += Math.sin(tick + f.phase) * f.driftX;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 250, 242, ${f.opacity})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(animate);
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      window.cancelAnimationFrame(rafId);
      if (reducedMotion) {
        drawStatic();
      } else {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    window.addEventListener("resize", resize);
    mediaQuery.addEventListener?.("change", handleMotionChange);

    if (reducedMotion) {
      drawStatic();
    } else {
      rafId = window.requestAnimationFrame(animate);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      mediaQuery.removeEventListener?.("change", handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
}
