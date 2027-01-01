import {
  CommandPalette,
  type Command,
  type CommandMatcher,
  type CommandPaletteLabels,
} from "@99mini/interactions";
import { useMemo, useState, type ReactNode } from "react";
import type { AdminNavSection } from "../shell/admin-nav";
import { formatShortcut, useShortcuts, type Shortcut, type ShortcutKeyNames } from "./shortcuts";

export interface AdminCommand {
  id: string;
  label: string;
  /** Commands with the same group are listed under one heading */
  group?: string;
  /** Extra search terms not in the label */
  keywords?: string[];
  /** Runs it from anywhere on the page without opening the menu, and is shown next to it */
  shortcut?: Shortcut;
  /** What running it does; for a link, use `href` instead */
  perform?: () => void;
  /** Where running it goes; handed to `onNavigate` */
  href?: string;
  /** Running it opens these instead (a submenu) */
  children?: readonly AdminCommand[];
}

/** Text the menu writes itself; the same keys as `CommandPalette` in `@99mini/interactions` */
export type CommandMenuLabels = CommandPaletteLabels;
export type { CommandMatcher };

export interface CommandMenuProps {
  commands: readonly AdminCommand[];
  /** Content of the button that opens the menu */
  trigger: ReactNode;
  /** Accessible name of the menu and its input */
  label?: string;
  /**
   * Called for commands with `href`. Defaults to a full page load (`location.assign`);
   * pass your router's navigate.
   */
  onNavigate?: (href: string, command: AdminCommand) => void;
  /** Called after any command runs, by the menu or by its shortcut */
  onRun?: (command: AdminCommand) => void;
  /** Ids of recently run top-level commands, newest first (controlled) */
  recent?: readonly string[];
  defaultRecent?: readonly string[];
  onRecentChange?: (recent: string[]) => void;
  /** Keeps the recent list in localStorage under this key (uncontrolled only) */
  storageKey?: string;
  /** How many recent commands to keep (5) */
  recentLimit?: number;
  /** Turns the commands' own shortcuts on (true) */
  enableShortcuts?: boolean;
  /** @deprecated Use `enableShortcuts`; `shortcuts` is the list `ShortcutHelp` takes. Removed in 1.0 */
  shortcuts?: boolean;
  /** ⌘K / Ctrl+K opens the menu: "global", "focus" (inside the button only) or false */
  hotkey?: "global" | "focus" | false;
  /** How the modifier keys are written outside Apple devices, such as `{ ctrl: "Strg" }` */
  keyNames?: Partial<ShortcutKeyNames>;
  /** Text the palette writes itself (placeholder, empty result, group names). Pass them to translate */
  labels?: Partial<CommandMenuLabels>;
  /** How typed text matches a command; defaults to the palette's own matching */
  match?: CommandMatcher;
  /** Whether the menu is open (controlled) */
  open?: boolean;
  /** Starting state when `open` is not given (uncontrolled, default closed) */
  defaultOpen?: boolean;
  /** Called when the button, ⌘K, Esc, a run command or a press outside opens or closes the menu */
  onOpenChange?: (open: boolean) => void;
  className?: string;
  panelClassName?: string;
  markClassName?: string;
}

const NONE: readonly string[] = [];

function readStored(key: string | undefined): string[] | undefined {
  if (!key) return undefined;
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    return Array.isArray(value)
      ? value.filter((v): v is string => typeof v === "string")
      : undefined;
  } catch {
    return undefined;
  }
}

/** Every command with its top-level ancestor's id — recent lists only hold top-level commands */
function flatten(commands: readonly AdminCommand[], top?: string): [AdminCommand, string][] {
  return commands.flatMap((command) => [
    [command, top ?? command.id] as [AdminCommand, string],
    ...flatten(command.children ?? [], top ?? command.id),
  ]);
}

function toPalette(
  commands: readonly AdminCommand[],
  keyNames: Partial<ShortcutKeyNames> | undefined,
): Command[] {
  return commands.map((command) => ({
    id: command.id,
    label: command.label,
    group: command.group,
    keywords: command.keywords,
    hint: command.shortcut ? formatShortcut(command.shortcut, keyNames) : undefined,
    children: command.children ? toPalette(command.children, keyNames) : undefined,
  }));
}

/**
 * An admin command menu on top of `CommandPalette`: commands run a function or follow a link, can have
 * their own keyboard shortcuts that work with the menu closed, and the ones run lately are listed first.
 */
export function CommandMenu({
  commands,
  trigger,
  label = "Commands",
  onNavigate,
  onRun,
  recent: controlled,
  defaultRecent = NONE,
  onRecentChange,
  storageKey,
  recentLimit = 5,
  enableShortcuts,
  shortcuts,
  hotkey = "global",
  keyNames,
  labels,
  match,
  open,
  defaultOpen,
  onOpenChange,
  className,
  panelClassName,
  markClassName,
}: CommandMenuProps) {
  const [inner, setInner] = useState<readonly string[]>(
    () => readStored(storageKey) ?? defaultRecent,
  );
  const recent = controlled ?? inner;
  const all = useMemo(
    () => new Map(flatten(commands).map(([c, top]) => [c.id, { c, top }])),
    [commands],
  );
  const palette = useMemo(() => toPalette(commands, keyNames), [commands, keyNames]);

  const run = (id: string) => {
    const entry = all.get(id);
    if (!entry) return;
    const { c: command, top } = entry;
    const next = [top, ...recent.filter((r) => r !== top)].slice(0, recentLimit);
    if (controlled === undefined) {
      setInner(next);
      if (storageKey) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // 저장이 막힌 브라우저에서도 메뉴는 동작한다
        }
      }
    }
    onRecentChange?.(next);
    if (command.perform) command.perform();
    else if (command.href) {
      if (onNavigate) onNavigate(command.href, command);
      else window.location.assign(command.href);
    }
    onRun?.(command);
  };

  const bound = useMemo(
    () =>
      [...all.values()]
        .filter(({ c }) => c.shortcut && !c.children)
        .map(({ c }) => ({ id: c.id, shortcut: c.shortcut as string })),
    [all],
  );
  useShortcuts(bound, run, enableShortcuts ?? shortcuts ?? true);

  return (
    <CommandPalette
      commands={palette}
      recent={recent}
      onRun={(command) => run(command.id)}
      trigger={trigger}
      label={label}
      labels={labels}
      match={match}
      hotkey={hotkey}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      contained={false}
      className={className}
      panelClassName={panelClassName}
      markClassName={markClassName}
    />
  );
}

/**
 * Commands that go to each link of an `AdminNav`, grouped by section (sections without a label go under
 * `group`, "Go to" by default).
 */
export function navigationCommands(
  sections: readonly AdminNavSection[],
  group = "Go to",
): AdminCommand[] {
  return sections.flatMap((section) =>
    section.items.map((item) => ({
      id: `nav:${item.id}`,
      label: item.label,
      group: section.label ?? group,
      href: item.href,
    })),
  );
}
