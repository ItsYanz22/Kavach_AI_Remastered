/**
 * Kavach AI Remastered - 3-Tier Reactive Live Field Background
 * Phase 4 / F2 — Quiet, ambient particle-grid instrument backdrop.
 *
 * Tiers:
 *  - FULL: Reactive canvas with low-contrast nodes (0.15 intensity at idle, converges on analysing)
 *  - LOW-POWER: Subtle CSS grid drift
 *  - STATIC: Zero-motion hairline grid (prefers-reduced-motion)
 */

import React, { useEffect, useRef } from "react";
import { useAiState, MotionTier } from "@/features/motion/aiStateStore";

export function LiveField() {
  const { status, verdictTone, motionTier } = useAiState();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (motionTier !== "FULL") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Grid nodes configuration
    const spacing = 72;
    const cols = Math.ceil(width / spacing) + 1;
    const rows = Math.ceil(height / spacing) + 1;

    interface Node {
      x: number;
      y: number;
      baseX: number;
      baseY: number;
      offset: number;
    }

    const nodes: Node[] = [];
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        nodes.push({
          x: i * spacing,
          y: j * spacing,
          baseX: i * spacing,
          baseY: j * spacing,
          offset: Math.random() * Math.PI * 2,
        });
      }
    }

    let lastTime = performance.now();
    let pulseProgress = 0;

    const computed = typeof window !== "undefined" ? getComputedStyle(document.documentElement) : null;
    const signalColor = computed?.getPropertyValue("--signal-border").trim() || "currentColor";
    const threatColor = computed?.getPropertyValue("--threat-border").trim() || "currentColor";
    const warnColor = computed?.getPropertyValue("--warn-border").trim() || "currentColor";
    const safeColor = computed?.getPropertyValue("--safe-border").trim() || "currentColor";
    const idleColor = computed?.getPropertyValue("--line-strong").trim() || "currentColor";

    const render = (now: number) => {
      // Throttle idle to 30fps; analysing runs at full 60fps
      const fpsThreshold = status === "analysing" ? 16 : 33;
      const elapsed = now - lastTime;

      if (elapsed > fpsThreshold && !document.hidden) {
        lastTime = now;
        ctx.clearRect(0, 0, width, height);

        // Determine node styling based on state
        const timeScale = status === "analysing" ? now * 0.003 : now * 0.0006;
        const centerX = width / 2;
        const centerY = height / 2;

        ctx.fillStyle = signalColor;
        if (status === "verdict") {
          pulseProgress = Math.min(1, pulseProgress + 0.02);
          if (verdictTone === "threat") ctx.fillStyle = threatColor;
          else if (verdictTone === "warn") ctx.fillStyle = warnColor;
          else ctx.fillStyle = safeColor;
        } else {
          pulseProgress = 0;
          if (status !== "analysing") {
            ctx.fillStyle = idleColor;
          }
        }

        // Render subtle hairline intersections
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          if (status === "analysing") {
            // Subtle convergence toward center
            const dx = centerX - n.baseX;
            const dy = centerY - n.baseY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const pull = Math.sin(timeScale + dist * 0.005) * 4;
            n.x = n.baseX + (dx / (dist || 1)) * pull;
            n.y = n.baseY + (dy / (dist || 1)) * pull;
          } else {
            n.x = n.baseX + Math.sin(timeScale + n.offset) * 1.5;
            n.y = n.baseY + Math.cos(timeScale + n.offset) * 1.5;
          }

          ctx.fillRect(n.x - 1, n.y - 1, 2, 2);
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [status, verdictTone, motionTier]);

  if (motionTier === "STATIC") {
    return (
      <div
        className="fixed inset-0 pointer-events-none z-[-1] opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
    );
  }

  if (motionTier === "LOW-POWER") {
    return (
      <div
        className="fixed inset-0 pointer-events-none z-[-1] opacity-30 transition-opacity duration-500"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--line-strong) 1px, transparent 0)",
          backgroundSize: "48px 48px",
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[-1] w-full h-full"
      style={{ backgroundColor: "var(--ink-0)" }}
    />
  );
}
