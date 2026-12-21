import { m, useMotionValue, useSpring } from "motion/react";
import type { ComponentProps, PointerEvent } from "react";
import { useReduceMotion } from "../lib/reduced-motion";

export interface MagneticButtonProps extends ComponentProps<typeof m.button> {
  /** How strongly it follows the cursor (0 to 1) */
  strength?: number;
}

export function MagneticButton({ strength = 0.35, style, ...props }: MagneticButtonProps) {
  const reduce = useReduceMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 250, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 250, damping: 18 });

  function handleMove(e: PointerEvent<HTMLButtonElement>) {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left - rect.width / 2) * strength);
    y.set((e.clientY - rect.top - rect.height / 2) * strength);
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <m.button
      {...props}
      style={{ ...style, x, y }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      whileTap={{ scale: 0.95 }}
    />
  );
}
