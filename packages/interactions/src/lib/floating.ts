import { useLayoutEffect, useState, type RefObject } from "react";

export type Placement = "top" | "bottom" | "left" | "right";

export interface FloatingPosition {
  x: number;
  y: number;
  /** The side actually used after flipping */
  placement: Placement;
}

const OPPOSITE: Record<Placement, Placement> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

/** Viewport margin kept around a floating element (px) */
const EDGE = 8;

const clamp = (value: number, max: number) =>
  Math.min(Math.max(value, EDGE), Math.max(EDGE, max - EDGE));

/**
 * Where to put a floating box next to an anchor, in viewport coordinates (for position: fixed).
 * Flips to the other side when there is no room, then shifts along the side to stay on screen.
 */
export function place(
  anchor: DOMRect,
  size: { width: number; height: number },
  placement: Placement,
  offset: number,
  viewport = { width: innerWidth, height: innerHeight },
): FloatingPosition {
  const fits = (side: Placement) =>
    side === "top"
      ? anchor.top - offset - size.height >= EDGE
      : side === "bottom"
        ? anchor.bottom + offset + size.height <= viewport.height - EDGE
        : side === "left"
          ? anchor.left - offset - size.width >= EDGE
          : anchor.right + offset + size.width <= viewport.width - EDGE;
  const side = fits(placement) || !fits(OPPOSITE[placement]) ? placement : OPPOSITE[placement];

  if (side === "top" || side === "bottom") {
    return {
      placement: side,
      x: clamp(anchor.left + anchor.width / 2 - size.width / 2, viewport.width - size.width),
      y: side === "top" ? anchor.top - offset - size.height : anchor.bottom + offset,
    };
  }
  return {
    placement: side,
    x: side === "left" ? anchor.left - offset - size.width : anchor.right + offset,
    y: clamp(anchor.top + anchor.height / 2 - size.height / 2, viewport.height - size.height),
  };
}

/**
 * Keeps a fixed-position element next to its anchor while open: on scroll (any ancestor), resize,
 * and when either element changes size.
 */
export function useFloating(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  floatingRef: RefObject<HTMLElement | null>,
  placement: Placement,
  offset: number,
) {
  const [position, setPosition] = useState<FloatingPosition | null>(null);

  useLayoutEffect(() => {
    if (!open) return;
    let frame = 0;
    const update = () => {
      const anchor = anchorRef.current;
      const floating = floatingRef.current;
      if (!anchor || !floating) return;
      // 애니메이션 중인 scale 이 섞이지 않게 layout 크기를 쓴다
      const size = { width: floating.offsetWidth, height: floating.offsetHeight };
      const next = place(anchor.getBoundingClientRect(), size, placement, offset);
      setPosition((prev) =>
        prev && prev.x === next.x && prev.y === next.y && prev.placement === next.placement
          ? prev
          : next,
      );
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    const observer = new ResizeObserver(schedule);
    if (anchorRef.current) observer.observe(anchorRef.current);
    if (floatingRef.current) observer.observe(floatingRef.current);
    addEventListener("scroll", schedule, { capture: true, passive: true });
    addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("scroll", schedule, { capture: true });
      removeEventListener("resize", schedule);
    };
  }, [open, anchorRef, floatingRef, placement, offset]);

  return open ? position : null;
}

/** Where a floating box starts growing from: the side facing its anchor */
export const ORIGIN: Record<Placement, string> = {
  top: "50% 100%",
  bottom: "50% 0%",
  left: "100% 50%",
  right: "0% 50%",
};

/** A small nudge toward the anchor for the entrance */
export const NUDGE: Record<Placement, { x: number; y: number }> = {
  top: { x: 0, y: 4 },
  bottom: { x: 0, y: -4 },
  left: { x: 4, y: 0 },
  right: { x: -4, y: 0 },
};

/**
 * Puts an element in the browser's top layer (Popover API) as soon as it mounts.
 * It then shows above everything, escapes ancestors' overflow, transform and z-index, and still sits in
 * place in the DOM, so a surrounding modal's focus trap treats it as inside.
 */
export function showInTopLayer(el: HTMLElement | null) {
  if (el && "showPopover" in el && !el.matches(":popover-open")) el.showPopover();
}
