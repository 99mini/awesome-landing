/** Values that animate: transform, opacity and clip-path only */
export type Frame = {
  x: number;
  y: number;
  scale: number;
  opacity: number;
  clipPath: string;
};

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Space around the photo (px); matches the frame size in photo-viewer.css.ts */
export const PADDING = {
  narrowBelow: 640,
  narrow: { x: 12, y: 64 },
  wide: { x: 80, y: 56 },
} as const;

/** The largest box with this aspect ratio that fits the area (centered) */
export function fit(area: Box, aspect: number): Box {
  const pad = area.width < PADDING.narrowBelow ? PADDING.narrow : PADDING.wide;
  const width = Math.min(area.width - pad.x * 2, (area.height - pad.y * 2) * aspect);
  const height = width / aspect;
  return {
    left: area.left + (area.width - width) / 2,
    top: area.top + (area.height - height) / 2,
    width,
    height,
  };
}

const inset = (y: number, x: number, round: number) =>
  `inset(${y}px ${x}px ${y}px ${x}px round ${round}px)`;

/** Fully open */
export const openFrame = (radius: number): Frame => ({
  x: 0,
  y: 0,
  scale: 1,
  opacity: 1,
  clipPath: inset(0, 0, radius),
});

/**
 * Fits frame to the thumb cell: scaled to cover it (object-fit: cover) and clipped to it.
 * Without a cell, it shrinks slightly and fades in place.
 */
export function closedFrame(thumb: Box | null, frame: Box, radius: number): Frame {
  if (!thumb || thumb.width === 0 || thumb.height === 0) {
    return { x: 0, y: 0, scale: 0.96, opacity: 0, clipPath: inset(0, 0, radius) };
  }
  const scale = Math.max(thumb.width / frame.width, thumb.height / frame.height);
  return {
    x: thumb.left + thumb.width / 2 - (frame.left + frame.width / 2),
    y: thumb.top + thumb.height / 2 - (frame.top + frame.height / 2),
    scale,
    opacity: 1,
    clipPath: inset(
      (frame.height - thumb.height / scale) / 2,
      (frame.width - thumb.width / scale) / 2,
      radius / scale,
    ),
  };
}
