"use client";

import { motion } from "motion/react";
import { type ReactNode } from "react";

type Direction = "up" | "down" | "left" | "right" | "none";
type AnimateInVariant =
  | "default"
  | "mask"
  | "structural"
  | "scale-zoom"
  | "slide-left"
  | "slide-right"
  | "fade-rise"
  | "iso"
  | "iso-card"
  | "jitter-pop"
  | "jitter-slide";

interface AnimateInProps {
  children: ReactNode;
  className?: string;
  from?: Direction;
  distance?: number;
  duration?: number;
  delay?: number;
  staggerIndex?: number;
  viewport?: boolean;
  viewportAmount?: number;
  as?: keyof typeof motion;
  ease?: [number, number, number, number];
  variant?: AnimateInVariant;
  initialScale?: number;
}

/**
 * High-performance, SSR-safe entrance animation.
 *
 * Core principles:
 * - Only opacity + single-axis translate (strictly GPU compositor, 0 paint/layout cost).
 * - Deterministic initial values between SSR and client to prevent hydration mismatches.
 * - Uses `amount: "some"` for small thresholds so tall sections never remain stuck invisible.
 */
// Smooth ease — not too snappy, not too slow
const DEFAULT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function AnimateIn({
  children,
  className,
  from = "none",
  distance = 0,
  duration = 0.42,
  delay = 0,
  staggerIndex = 0,
  viewport = false,
  viewportAmount = 0.05,
  as = "div",
  ease = DEFAULT_EASE,
  variant = "default",
  initialScale = 3.0,
}: AnimateInProps) {
  const stagger = 0.045;
  const totalDelay = delay + staggerIndex * stagger;

  const d = Math.min(duration, 0.42);
  const dist = Math.min(distance || 14, 20);
  const opacityDuration = d * 1.08;
  const resolvedViewportAmount: "some" | number =
    viewportAmount <= 0.15 ? "some" : viewportAmount;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Component = (motion as any)[as];

  // ── Scale-Zoom ─────────────────────────────────────────────────────────────
  if (variant === "scale-zoom") {
    const scale = Math.min(initialScale, 1.8);
    return (
      <Component
        initial={{ scale, opacity: 1 }}
        {...(viewport
          ? { whileInView: { scale: 1 }, viewport: { once: true, amount: resolvedViewportAmount } }
          : { animate: { scale: 1 } })}
        transition={{ scale: { delay: totalDelay, duration: d * 3.5, ease } }}
        className={className}
        style={{ transformOrigin: "top" }}
      >
        {children}
      </Component>
    );
  }

  // ── Slide-Left ────────────────────────────────────────────────────────────
  if (variant === "slide-left") {
    const dx = Math.min(distance || 18, 24);
    return (
      <Component
        initial={{ opacity: 0, x: dx }}
        {...(viewport
          ? { whileInView: { opacity: 1, x: 0 }, viewport: { once: true, amount: resolvedViewportAmount } }
          : { animate: { opacity: 1, x: 0 } })}
        transition={{
          x: { duration: d, delay: totalDelay, ease },
          opacity: { duration: opacityDuration, delay: totalDelay, ease },
        }}
        className={className}
      >
        {children}
      </Component>
    );
  }

  // ── Slide-Right ───────────────────────────────────────────────────────────
  if (variant === "slide-right") {
    const dx = Math.min(distance || 18, 24);
    return (
      <Component
        initial={{ opacity: 0, x: -dx }}
        {...(viewport
          ? { whileInView: { opacity: 1, x: 0 }, viewport: { once: true, amount: resolvedViewportAmount } }
          : { animate: { opacity: 1, x: 0 } })}
        transition={{
          x: { duration: d, delay: totalDelay, ease },
          opacity: { duration: opacityDuration, delay: totalDelay, ease },
        }}
        className={className}
      >
        {children}
      </Component>
    );
  }

  // ── Fade-Rise: opacity + gentle Y rise ───────────────────────────────────
  if (variant === "fade-rise") {
    const dy = Math.min(distance || 14, 18);
    return (
      <Component
        initial={{ opacity: 0, y: dy }}
        {...(viewport
          ? { whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: resolvedViewportAmount } }
          : { animate: { opacity: 1, y: 0 } })}
        transition={{
          y: { duration: d, delay: totalDelay, ease },
          opacity: { duration: opacityDuration, delay: totalDelay, ease },
        }}
        className={className}
      >
        {children}
      </Component>
    );
  }

  // ── Mask: clip-path reveal ────────────────────────────────────────────────
  if (variant === "mask") {
    return (
      <Component
        initial={{ clipPath: "inset(100% 0% 0% 0%)", opacity: 0 }}
        {...(viewport
          ? {
              whileInView: { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 },
              viewport: { once: true, amount: resolvedViewportAmount },
            }
          : { animate: { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 } })}
        transition={{
          clipPath: { duration: d * 1.25, delay: totalDelay, ease },
          opacity: { duration: d * 1.35, delay: totalDelay, ease },
        }}
        className={className}
        style={{ overflow: "hidden" }}
      >
        {children}
      </Component>
    );
  }

  // ── Structural: opacity fade only ─────────────────────────────────────────
  if (variant === "structural") {
    return (
      <Component
        initial={{ opacity: 0 }}
        {...(viewport
          ? { whileInView: { opacity: 1 }, viewport: { once: true, amount: resolvedViewportAmount } }
          : { animate: { opacity: 1 } })}
        transition={{ duration: d, delay: totalDelay, ease }}
        className={className}
      >
        {children}
      </Component>
    );
  }

  // ── Isometric Entrance (simplified to clean elevation) ───────────────────
  if (variant === "iso") {
    return (
      <Component
        initial={{ opacity: 0, y: 12 }}
        {...(viewport
          ? {
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true, amount: resolvedViewportAmount },
            }
          : { animate: { opacity: 1, y: 0 } })}
        transition={{
          duration: d,
          delay: totalDelay,
          ease: [0.16, 1, 0.3, 1],
        }}
        className={className}
      >
        {children}
      </Component>
    );
  }

  // ── Isometric Card (simplified to clean subtle entrance) ───────────────────
  if (variant === "iso-card") {
    return (
      <Component
        initial={{ opacity: 0, y: 12 }}
        {...(viewport
          ? {
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true, amount: resolvedViewportAmount },
            }
          : { animate: { opacity: 1, y: 0 } })}
        transition={{
          duration: d,
          delay: totalDelay,
          ease: [0.16, 1, 0.3, 1],
        }}
        className={className}
      >
        {children}
      </Component>
    );
  }

  // ── Jitter Pop: bouncy spring overshoot for badges and buttons ───────────
  if (variant === "jitter-pop") {
    return (
      <Component
        initial={{ opacity: 0, scale: 0.84 }}
        {...(viewport
          ? {
              whileInView: { opacity: 1, scale: 1 },
              viewport: { once: true, amount: resolvedViewportAmount },
            }
          : { animate: { opacity: 1, scale: 1 } })}
        transition={{
          duration: d,
          delay: totalDelay,
          ease: [0.34, 1.56, 0.64, 1],
        }}
        className={className}
      >
        {children}
      </Component>
    );
  }

  // ── Jitter Slide: snappy slide with subtle spring overshoot ──────────────
  if (variant === "jitter-slide") {
    const dy = Math.min(distance || 16, 20);
    return (
      <Component
        initial={{ opacity: 0, y: dy, scale: 0.98 }}
        {...(viewport
          ? {
              whileInView: { opacity: 1, y: 0, scale: 1 },
              viewport: { once: true, amount: resolvedViewportAmount },
            }
          : { animate: { opacity: 1, y: 0, scale: 1 } })}
        transition={{
          duration: d,
          delay: totalDelay,
          ease: [0.25, 1.25, 0.5, 1],
        }}
        className={className}
      >
        {children}
      </Component>
    );
  }

  // ── Default: opacity + single-axis translate ──────────────────────────────
  const offset = {
    up:    { x: 0, y: dist },
    down:  { x: 0, y: -dist },
    left:  { x: dist, y: 0 },
    right: { x: -dist, y: 0 },
    none:  { x: 0, y: 0 },
  }[from];

  const isAxisMove = from !== "none";

  return (
    <Component
      initial={{ opacity: 0, x: offset.x, y: offset.y }}
      {...(viewport
        ? {
            whileInView: { opacity: 1, x: 0, y: 0 },
            viewport: { once: true, amount: resolvedViewportAmount },
          }
        : { animate: { opacity: 1, x: 0, y: 0 } })}
      transition={isAxisMove
        ? {
            x: { duration: d, delay: totalDelay, ease },
            y: { duration: d, delay: totalDelay, ease },
            opacity: { duration: opacityDuration, delay: totalDelay, ease },
          }
        : { duration: d, delay: totalDelay, ease }
      }
      className={className}
    >
      {children}
    </Component>
  );
}
