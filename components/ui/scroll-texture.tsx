"use client";

import { useEffect } from "react";

/**
 * Inertial scroll reactive texture driver.
 * Smoothly interpolates `--texture-y` via requestAnimationFrame and wraps
 * modulo 256px (matching the 256x256 repeating tile) so the overlay never
 * runs out of bleed or cuts off on long pages.
 */
export function ScrollTexture() {
  useEffect(() => {
    if (typeof window === "undefined" || window.innerWidth < 768) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId: number | null = null;
    let currentY = -(window.scrollY || window.pageYOffset || 0) * 0.12;
    let targetY = currentY;

    const applyOffset = (y: number) => {
      const wrapped = ((y % 256) + 256) % 256;
      document.documentElement.style.setProperty("--texture-y", `${wrapped.toFixed(2)}px`);
    };

    const tick = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.05) {
        currentY = targetY;
        applyOffset(currentY);
        rafId = null;
        return;
      }
      currentY += diff * 0.14;
      applyOffset(currentY);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      targetY = -(scrollY * 0.12);
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    applyOffset(currentY);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return null;
}
