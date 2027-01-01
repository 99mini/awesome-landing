import { AnimatePresence, m } from "motion/react";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "../lib/cx";
import { isComposing } from "../lib/is-composing";
import * as css from "./command-palette.css";
import { useReduceMotion } from "../lib/reduced-motion";

// 입력칸이 포커스를 갖고 aria-activedescendant 로 고른 줄을 알리는 combobox 패턴 —
// <dialog>·<select>·<option> 으로는 이 동작(걸러지는 목록, 입력칸 포커스 유지)을 만들 수 없다.
// 옵션의 키보드 조작은 입력칸이 대신 받는다
/* oxlint-disable jsx-a11y/prefer-tag-over-role, jsx-a11y/click-events-have-key-events */

export interface Command {
  /** Unique among the commands; used for the recent list */
  id: string;
  /** Name shown and matched against the query */
  label: string;
  /** Dimmed text on the right (category, shortcut…) */
  hint?: string;
  /** Extra search terms not in the label */
  keywords?: readonly string[];
  /** Commands with the same group are listed under one heading (in order of first appearance) */
  group?: string;
  /** Running it opens these instead (a submenu). Backspace on an empty query goes back */
  children?: readonly Command[];
}

export interface CommandPaletteLabels {
  /** Input placeholder */
  placeholder: string;
  /** Shown when nothing matches */
  empty: string;
  /** Heading of the recent commands */
  recent: string;
  /** Accessible name of the button that leaves a submenu */
  back: string;
}

const LABELS: CommandPaletteLabels = {
  placeholder: "Type a command",
  empty: "No matching commands",
  recent: "Recent",
  back: "Back",
};

export interface CommandPaletteProps {
  /** Commands to choose from, in order */
  commands: readonly Command[];
  /**
   * Ids of top-level commands to list first under a "Recent" heading while the query is empty.
   * Keep it yourself (e.g. the last few ids passed to onRun, saved in localStorage)
   */
  recent?: readonly string[];
  /** Called with the command chosen (not for commands with `children`, which open their submenu) */
  onRun: (command: Command) => void;
  /** Content of the button that opens the palette */
  trigger: ReactNode;
  /** Accessible name of the panel and its input */
  label?: string;
  /** Text the component writes itself. Pass them to translate */
  labels?: Partial<CommandPaletteLabels>;
  /** How a query matches a command. Defaults to case-insensitive substring matching (defaultMatch); swap it for e.g. Korean initial-consonant search */
  match?: CommandMatcher;
  /** Style of the matched part (<mark>) of a label */
  markClassName?: string;
  /**
   * Open with ⌘K / Ctrl+K.
   * "global": anywhere on the page; "focus": only while focus is inside this component
   * (for several palettes on one page); false: only with the button.
   */
  hotkey?: "global" | "focus" | false;
  /**
   * true: opens inside the nearest positioned ancestor (a card or demo)
   * false: opens above the whole page (e.g. a search in the page header)
   */
  contained?: boolean;
  /** Whether the palette is open (controlled) */
  open?: boolean;
  /** Starting state when `open` is not given (uncontrolled, default closed) */
  defaultOpen?: boolean;
  /** Called when the button, the hotkey, Esc, a run command or a press outside opens or closes it */
  onOpenChange?: (open: boolean) => void;
  /** Class of the root element */
  className?: string;
  /** Class of the panel in the dialog */
  panelClassName?: string;
}

/** A command that matched the query. Returning null leaves it out of the list */
export interface CommandMatch {
  /** Matched ranges [start, end) in the label, highlighted */
  ranges?: readonly (readonly [number, number])[];
  /** Higher ranks higher within its group (default 0) */
  score?: number;
}

export type CommandMatcher = (command: Command, query: string) => CommandMatch | null;

/** Every range where word occurs in label (case-insensitive) */
function occurrences(label: string, word: string) {
  const ranges: [number, number][] = [];
  const lower = label.toLowerCase();
  for (let at = lower.indexOf(word); at !== -1; at = lower.indexOf(word, at + word.length)) {
    ranges.push([at, at + word.length]);
  }
  return ranges;
}

/**
 * Default search: a command matches when every space-separated word appears in its label, hint or keywords.
 * Matches in the label are highlighted, and commands rank higher when the label starts with the query, then when a word starts with it.
 * Use the `match` prop for other languages (e.g. Korean initial-consonant search).
 */
export const defaultMatch: CommandMatcher = (command, query) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return {};
  const haystack = [command.label, command.hint ?? "", ...(command.keywords ?? [])]
    .join(" ")
    .toLowerCase();
  if (!words.every((word) => haystack.includes(word))) return null;
  const label = command.label.toLowerCase();
  const whole = query.trim().toLowerCase();
  const score = label.startsWith(whole)
    ? 3
    : new RegExp(`(^|\\s)${whole.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(label)
      ? 2
      : label.includes(whole)
        ? 1
        : 0;
  return { ranges: words.flatMap((word) => occurrences(command.label, word)), score };
};

/** Merges overlapping or touching ranges */
function merge(ranges: readonly (readonly [number, number])[]) {
  const sorted = [...ranges].filter(([a, b]) => b > a).toSorted((x, y) => x[0] - y[0]);
  const out: [number, number][] = [];
  for (const [a, b] of sorted) {
    const last = out.at(-1);
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}

/** Splits a label so matched ranges are wrapped in <mark> */
function highlight(label: string, ranges: CommandMatch["ranges"], markClassName?: string) {
  if (!ranges?.length) return label;
  const parts: ReactNode[] = [];
  let at = 0;
  for (const [a, b] of merge(ranges)) {
    if (a > at) parts.push(label.slice(at, a));
    parts.push(
      <mark key={a} className={cx(css.mark, markClassName)}>
        {label.slice(a, b)}
      </mark>,
    );
    at = b;
  }
  if (at < label.length) parts.push(label.slice(at));
  return parts;
}

/** Key of the recent section inside the grouping map */
const RECENT = Symbol("recent");

const isHotkey = (e: KeyboardEvent | ReactKeyboardEvent) =>
  e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey) && !e.altKey;

/**
 * Command list opened with ⌘K. Typing filters it, ↑/↓ choose, Enter runs.
 * The active row's background slides between rows with layoutId.
 */
export function CommandPalette({
  commands,
  recent,
  onRun,
  trigger,
  label = "Command palette",
  labels,
  match = defaultMatch,
  markClassName,
  hotkey = "global",
  contained = true,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  panelClassName,
}: CommandPaletteProps) {
  const text = { ...LABELS, ...labels };
  const id = useId();
  const reduce = useReduceMotion();
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const open = openProp ?? innerOpen;
  // 실행으로 닫힌 직후 따라오는 blur 처럼 다시 렌더되기 전에 오는 두 번째 닫기는 알리지 않는다 —
  // 그 순간의 open 은 아직 옛 값이라 마지막으로 보낸 값과 비교한다
  const sent = useRef(open);
  useEffect(() => {
    sent.current = open;
  }, [open]);
  const setOpen = (next: boolean) => {
    if (next === sent.current) return;
    sent.current = next;
    if (openProp === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  /** Submenus entered, outermost first */
  const [path, setPath] = useState<readonly Command[]>([]);
  // 바깥에서 열어도(open prop) 빈 검색어·맨 위 단계부터 — 렌더 중에 이전 값과 비교해 맞춘다
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      setActive(0);
      setPath([]);
    }
  }
  const parent = path.at(-1);
  const list = parent?.children ?? commands;
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // 걸러진 명령을 group 별로 묶는다 — ↑/↓ 순서도 화면에 보이는 순서(묶음 순서)를 따른다
  // 묶음 순서는 명령 순서 그대로, 묶음 안에서는 점수가 높은 것부터 (같으면 원래 순서)
  const { sections, hits } = useMemo(() => {
    const found = new Map<Command, CommandMatch>();
    const groups = new Map<string | symbol | undefined, Command[]>();
    // 검색어가 없을 때 맨 위 단계에서는 최근 실행한 명령을 먼저
    const recentIds = !parent && query === "" ? (recent ?? []) : [];
    const isRecent = (c: Command) => recentIds.includes(c.id);
    for (const c of recentIds.map((rid) => list.find((x) => x.id === rid))) {
      if (!c) continue;
      found.set(c, { ranges: [], score: 0 });
      groups.set(RECENT, [...(groups.get(RECENT) ?? []), c]);
    }
    for (const c of list) {
      if (isRecent(c)) continue;
      const hit = match(c, query);
      if (!hit) continue;
      found.set(c, hit);
      groups.set(c.group, [...(groups.get(c.group) ?? []), c]);
    }
    const ordered = [...groups].map(([group, items]) => ({
      group: group === RECENT ? text.recent : (group as string | undefined),
      items:
        group === RECENT
          ? items
          : items.toSorted((a, b) => (found.get(b)?.score ?? 0) - (found.get(a)?.score ?? 0)),
    }));
    return { sections: ordered, hits: found };
  }, [list, parent, recent, query, match, text.recent]);
  const results = useMemo(() => sections.flatMap((s) => s.items), [sections]);
  const current = results[Math.min(active, results.length - 1)];

  // 렌더마다 새로 만들어진다 — 리스너는 actions(최신 show·hide)로 부른다
  function show() {
    setQuery("");
    setActive(0);
    setPath([]);
    setOpen(true);
  }
  function hide(returnFocus: boolean) {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus({ preventScroll: true });
  }
  const actions = useRef({ show, hide });
  useEffect(() => {
    actions.current = { show, hide };
  });
  // 화면 전체를 덮을 때는 body 로 꺼낸다 — sticky·transform 조상이 만드는 쌓임 맥락에 갇히면
  // 뒤따르는 본문 아래에 깔린다. className 은 꺼낸 쪽에도 붙여 쓰는 쪽이 준 CSS 변수(--palette-*)가 그대로 닿게 한다.
  // (서버 렌더에는 document 가 없고 닫혀 있으므로 꺼낼 것도 없다)
  const portal = (node: ReactNode) =>
    contained || typeof document === "undefined"
      ? node
      : createPortal(<div className={cx(css.root, className)}>{node}</div>, document.body);

  function run(command: Command) {
    // 하위 메뉴가 있으면 닫지 않고 그 안으로
    if (command.children) {
      setPath((p) => [...p, command]);
      setQuery("");
      setActive(0);
      inputRef.current?.focus();
      return;
    }
    hide(true);
    onRun(command);
  }

  function back() {
    setPath((p) => p.slice(0, -1));
    setQuery("");
    setActive(0);
    inputRef.current?.focus();
  }

  // 페이지 어디서나 ⌘K
  useEffect(() => {
    if (hotkey !== "global") return;
    const onKey = (e: KeyboardEvent) => {
      if (!isHotkey(e) || e.defaultPrevented) return;
      e.preventDefault();
      actions.current.show();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey]);

  // Esc 는 캡처 단계에서 먼저 받아 멈춘다 — 바깥 모달이 같은 Esc 로 함께 닫히지 않도록.
  // 포커스가 패널 밖에 있으면 그쪽의 Esc 다
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !panelRef.current?.contains(document.activeElement)) return;
      e.stopImmediatePropagation();
      // 조합을 취소하는 Esc 로는 닫지 않는다
      if (!isComposing(e)) actions.current.hide(true);
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, [open]);

  // 고른 줄이 목록 밖으로 나가면 보이게
  useEffect(() => {
    if (current)
      document.getElementById(`${id}-${current.id}`)?.scrollIntoView({ block: "nearest" });
  }, [current, id]);

  function renderOption(command: Command) {
    const selected = command === current;
    return (
      <div
        key={command.id}
        id={`${id}-${command.id}`}
        role="option"
        tabIndex={-1}
        aria-selected={selected}
        className={css.option}
        onPointerMove={() => setActive(results.indexOf(command))}
        // 입력칸의 포커스를 지키고 click 으로 실행한다
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => run(command)}
      >
        {selected && (
          <m.span
            layoutId={`${id}-active`}
            className={css.highlight}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 600, damping: 40 }}
          />
        )}
        <span className={css.label}>
          {highlight(command.label, hits.get(command)?.ranges, markClassName)}
        </span>
        {command.hint && <span className={css.hint}>{command.hint}</span>}
        {command.children && (
          <svg
            className={css.chevron}
            viewBox="0 0 16 16"
            width="14"
            height="14"
            fill="none"
            aria-hidden
          >
            <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        )}
      </div>
    );
  }

  function onInputKey(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (isComposing(e.nativeEvent)) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (results.length === 0) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (Math.min(i, results.length - 1) + step + results.length) % results.length);
    } else if (e.key === "Enter" && current) {
      e.preventDefault();
      run(current);
    } else if (e.key === "Backspace" && query === "" && parent) {
      e.preventDefault();
      back();
    }
  }

  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- 포커스가 안에 있을 때의 ⌘K
    <div
      className={cx(css.root, className)}
      onKeyDown={(e) => {
        if (hotkey === "focus" && isHotkey(e)) {
          e.preventDefault();
          show();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={css.trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={show}
      >
        {trigger}
      </button>

      {portal(
        <AnimatePresence>
          {open && (
            <m.div
              className={contained ? css.layer : css.layerFixed}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, pointerEvents: "none" }}
              transition={{ duration: reduce ? 0 : 0.15 }}
            >
              <div className={css.backdrop} aria-hidden onClick={() => hide(false)} />
              <m.div
                ref={panelRef}
                role="dialog"
                aria-label={label}
                className={cx(css.panel, panelClassName)}
                initial={reduce ? false : { scale: 0.96, y: -8 }}
                animate={{ scale: 1, y: 0 }}
                exit={reduce ? undefined : { scale: 0.98, y: -4 }}
                transition={
                  reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 36 }
                }
                onBlur={(e) => {
                  // Tab 등으로 패널을 떠나면 닫는다 (포커스는 옮겨 간 곳에 둔다)
                  if (!e.currentTarget.contains(e.relatedTarget)) hide(false);
                }}
              >
                {parent && (
                  <div className={css.crumbs}>
                    <button
                      type="button"
                      className={css.back}
                      aria-label={text.back}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={back}
                    >
                      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
                        <path
                          d="M10 3L5 8l5 5"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                    <span className={css.crumbLabel}>{path.map((c) => c.label).join(" / ")}</span>
                  </div>
                )}
                <input
                  ref={inputRef}
                  // oxlint-disable-next-line jsx-a11y/no-autofocus -- 열자마자 입력하도록
                  autoFocus
                  className={css.input}
                  role="combobox"
                  aria-label={parent ? `${label}: ${parent.label}` : label}
                  aria-expanded
                  aria-controls={`${id}-list`}
                  aria-autocomplete="list"
                  aria-activedescendant={current ? `${id}-${current.id}` : undefined}
                  placeholder={text.placeholder}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActive(0);
                  }}
                  onKeyDown={onInputKey}
                />
                <div id={`${id}-list`} role="listbox" aria-label={label} className={css.list}>
                  {sections.map(({ group, items }, g) =>
                    group === undefined ? (
                      items.map(renderOption)
                    ) : (
                      <div key={group} role="group" aria-labelledby={`${id}-g${g}`}>
                        <div id={`${id}-g${g}`} role="presentation" className={css.groupLabel}>
                          {group}
                        </div>
                        {items.map(renderOption)}
                      </div>
                    ),
                  )}
                </div>
                {results.length === 0 && <p className={css.empty}>{text.empty}</p>}
              </m.div>
            </m.div>
          )}
        </AnimatePresence>,
      )}
    </div>
  );
}
