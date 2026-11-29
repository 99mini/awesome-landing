import type { ControlValues } from "../types.ts";
import * as css from "./demo.css.ts";
import { Tooltip } from "./tooltip.tsx";

const BUTTONS = [
  {
    label: "Bold",
    placement: "top",
    icon: "M5 3h4a2.5 2.5 0 0 1 0 5H5zm0 5h5a2.5 2.5 0 0 1 0 5H5z",
    tip: "Bold (⌘B)",
  },
  {
    label: "Link",
    placement: "bottom",
    icon: "M7 9l2-2M6 11l-1 1a2 2 0 0 1-3-3l2-2a2 2 0 0 1 3 0m2-2 1-1a2 2 0 0 1 3 3l-2 2a2 2 0 0 1-3 0",
    tip: "Insert a link",
  },
  {
    label: "Undo",
    placement: "left",
    icon: "M5 6H10a3 3 0 0 1 0 6H7M5 6l2-2M5 6l2 2",
    tip: "Undo the last change",
  },
  {
    label: "Share",
    placement: "right",
    icon: "M8 2v8M5 5l3-3 3 3M3 9v4h10V9",
    tip: "Copy a link to this page",
  },
] as const;

export default function Demo({ delay }: ControlValues) {
  return (
    <div className={css.area}>
      <div className={css.toolbar} role="toolbar" aria-label="Formatting">
        {BUTTONS.map((b) => (
          <Tooltip
            key={b.label}
            content={b.tip}
            placement={b.placement}
            delay={delay}
            className={css.tip}
          >
            <button type="button" className={css.button} aria-label={b.label}>
              <svg viewBox="0 0 16 16" width="18" height="18" fill="none" aria-hidden>
                <path
                  d={b.icon}
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </Tooltip>
        ))}
      </div>
      <p className={css.hint}>Hover, focus or tap a button. Each one prefers a different side.</p>
    </div>
  );
}
