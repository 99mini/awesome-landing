import { useEffect, useRef } from "react";

/**
 * A shortcut is one or more steps separated by spaces; each step is a key with optional modifiers
 * joined by `+`: `"mod+shift+e"`, `"g o"` (press G, then O), `"?"`. `mod` is ⌘ on Apple devices and Ctrl elsewhere.
 */
export type Shortcut = string;

interface Step {
  key: string;
  mod: boolean;
  alt: boolean;
  shift: boolean;
}

/** Time allowed between the steps of a sequence such as `g o` */
const SEQUENCE_MS = 1000;

const isApple = () =>
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);

function parse(shortcut: Shortcut): Step[] {
  return shortcut
    .trim()
    .split(/\s+/)
    .map((step) => {
      const parts = step.toLowerCase().split("+");
      // "+" 키 자체는 "shift++" 처럼 끝이 빈 조각으로 온다
      const key = step.endsWith("++") || step === "+" ? "+" : (parts.at(-1) ?? "");
      return {
        key,
        mod: parts.includes("mod"),
        alt: parts.includes("alt"),
        shift: parts.includes("shift"),
      };
    });
}

function matches(step: Step, event: KeyboardEvent) {
  const mod = isApple() ? event.metaKey : event.ctrlKey;
  const other = isApple() ? event.ctrlKey : event.metaKey;
  if (step.mod !== mod || other || step.alt !== event.altKey) return false;
  const key = event.key.toLowerCase();
  // 글자 키만 Shift 를 따진다 — "?" 는 이미 Shift 가 눌린 키다
  if (/^[a-z0-9]$/.test(step.key) && step.shift !== event.shiftKey) return false;
  // Alt 를 누르면 event.key 가 다른 글자가 되는 자판이 있어 code 로도 본다
  return key === step.key || event.code.toLowerCase() === `key${step.key}`;
}

const editable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/** Names of the modifier keys outside Apple devices, as printed on the keyboard */
export interface ShortcutKeyNames {
  /** Default "Ctrl"; "Strg" on German keyboards */
  ctrl: string;
  /** Default "Alt" */
  alt: string;
  /** Default "Shift"; "Umschalt" on German keyboards */
  shift: string;
}

const KEY_NAMES: ShortcutKeyNames = { ctrl: "Ctrl", alt: "Alt", shift: "Shift" };

/**
 * Shortcut as shown to people: `⌘⇧E` on Apple devices, `Ctrl+Shift+E` elsewhere, `G O` for sequences.
 * Pass `keyNames` to write the modifier keys as your users' keyboards do; Apple symbols stay as they are
 */
export function formatShortcut(shortcut: Shortcut, keyNames?: Partial<ShortcutKeyNames>): string {
  const apple = isApple();
  const names = { ...KEY_NAMES, ...keyNames };
  return parse(shortcut)
    .map((step) => {
      const key =
        step.key.length === 1
          ? step.key.toUpperCase()
          : step.key[0]?.toUpperCase() + step.key.slice(1);
      const mods = [
        step.mod && (apple ? "⌘" : names.ctrl),
        step.alt && (apple ? "⌥" : names.alt),
        step.shift && (apple ? "⇧" : names.shift),
      ].filter(Boolean);
      return apple ? `${mods.join("")}${key}` : [...mods, key].join("+");
    })
    .join(" ");
}

/**
 * Runs `onMatch(id)` when one of the shortcuts is pressed anywhere on the page. Shortcuts without `mod` or
 * `alt` stay quiet while typing in a field, and keys pressed while composing text (IME) are ignored.
 */
export function useShortcuts(
  shortcuts: readonly { id: string; shortcut: Shortcut }[],
  onMatch: (id: string) => void,
  enabled = true,
) {
  // 최신 목록·콜백을 리스너가 읽는다 — 매 렌더마다 다시 달지 않게
  const latest = useRef({ shortcuts, onMatch });
  useEffect(() => {
    latest.current = { shortcuts, onMatch };
  });

  useEffect(() => {
    if (!enabled) return;
    // 진행 중인 순서: 몇 번째 단계까지 맞았는지
    let progress = new Map<string, number>();
    let last = 0;

    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.isComposing || event.keyCode === 229)
        return;
      if (/^(Shift|Control|Alt|Meta)$/.test(event.key)) return;
      if (event.timeStamp - last > SEQUENCE_MS) progress = new Map();
      last = event.timeStamp;
      const typing = editable(event.target);
      const next = new Map<string, number>();
      for (const { id, shortcut } of latest.current.shortcuts) {
        const steps = parse(shortcut);
        const at = progress.get(id) ?? 0;
        const step = steps[at];
        if (!step || (typing && !step.mod && !step.alt)) continue;
        if (!matches(step, event)) {
          // 순서가 끊겨도 이 키가 첫 단계면 새로 시작한다
          if (at > 0 && steps[0] && matches(steps[0], event)) next.set(id, 1);
          continue;
        }
        if (at + 1 < steps.length) {
          next.set(id, at + 1);
          continue;
        }
        event.preventDefault();
        progress = new Map();
        latest.current.onMatch(id);
        return;
      }
      progress = next;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
}
