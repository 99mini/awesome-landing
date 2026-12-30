import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./copy-button.css";

export interface CopyButtonLabels {
  /** Shown and announced after copying */
  copied: string;
  /** Shown and announced when the clipboard refuses */
  failed: string;
}

const LABELS: CopyButtonLabels = { copied: "Copied", failed: "Couldn't copy" };

export interface CopyButtonProps {
  /** Text put on the clipboard */
  value: string;
  /** Accessible name of the button, e.g. "Copy order ID" */
  label: string;
  /** Visible content such as an icon (default: `label`); `label` stays the button's name */
  children?: ReactNode;
  /** Milliseconds the result stays before the button goes back (2000) */
  resetAfter?: number;
  onCopy?: (value: string) => void;
  labels?: Partial<CopyButtonLabels>;
  className?: string;
}

/**
 * Copies a value to the clipboard. The result shows beside the button for a moment in an `<output>`
 * (status region), so it is seen and heard; the button keeps its name.
 */
export function CopyButton({
  value,
  label,
  children,
  resetAfter = 2000,
  onCopy,
  labels: labelOverrides,
  className,
}: CopyButtonProps) {
  const labels = { ...LABELS, ...labelOverrides };
  const [result, setResult] = useState<"copied" | "failed" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setResult("copied");
      onCopy?.(value);
    } catch {
      setResult("failed");
    }
    timer.current = setTimeout(() => setResult(null), resetAfter);
  };

  const message = result ? labels[result] : "";
  return (
    <span className={cx(css.root, className)}>
      <button
        type="button"
        className={css.button}
        // 보이는 내용이 이름과 다를 때만 (아이콘 등) — 이름은 결과와 상관없이 그대로
        aria-label={children === undefined ? undefined : label}
        onClick={() => void copy()}
      >
        {children ?? label}
      </button>
      {/* 결과는 버튼 옆에 보이고 상태 영역이라 읽힌다 — 버튼 이름 · 너비는 바뀌지 않는다 */}
      <output className={css.result} data-result={result ?? undefined}>
        {message}
      </output>
    </span>
  );
}
