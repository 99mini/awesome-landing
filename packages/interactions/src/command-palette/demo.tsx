import { m } from "motion/react";
import { useState } from "react";
import { CommandPalette, type Command } from "./command-palette";
import * as css from "./demo.css";
import { useReduceMotion } from "../lib/reduced-motion";

const COMMANDS: Command[] = [
  {
    id: "shape",
    label: "Change shape",
    hint: "Shape",
    keywords: ["round", "square", "circle"],
    children: [
      { id: "round", label: "Make it round", keywords: ["circle"] },
      { id: "square", label: "Make it square" },
    ],
  },
  { id: "yellow", label: "Use yellow", hint: "Color" },
  { id: "teal", label: "Use teal", hint: "Color", keywords: ["green", "blue"] },
  { id: "rotate", label: "Rotate a quarter turn", hint: "Transform", keywords: ["spin", "turn"] },
  { id: "reset", label: "Reset everything", hint: "General", keywords: ["clear", "undo"] },
];

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

export default function Demo() {
  const reduce = useReduceMotion();
  const [round, setRound] = useState(false);
  const [teal, setTeal] = useState(false);
  const [turns, setTurns] = useState(0);
  const [last, setLast] = useState("");
  // 맨 위 단계에서 실행한 것만 최근 목록에 (하위 메뉴의 항목은 그 메뉴로 묶는다)
  const [recent, setRecent] = useState<string[]>([]);

  function run(command: Command) {
    setLast(command.label);
    const top = COMMANDS.find(
      (c) => c.id === command.id || c.children?.some((x) => x.id === command.id),
    );
    if (top) setRecent((ids) => [top.id, ...ids.filter((id) => id !== top.id)].slice(0, 3));
    if (command.id === "round") setRound(true);
    if (command.id === "square") setRound(false);
    if (command.id === "yellow") setTeal(false);
    if (command.id === "teal") setTeal(true);
    if (command.id === "rotate") setTurns((t) => t + 1);
    if (command.id === "reset") {
      setRound(false);
      setTeal(false);
      setTurns(0);
    }
  }

  return (
    <div className={css.root}>
      <m.div
        className={`${css.tile} ${round ? css.round : ""} ${teal ? css.teal : css.yellow}`}
        animate={{ rotate: turns * 90 }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 22 }}
      />
      <CommandPalette
        commands={COMMANDS}
        recent={recent}
        onRun={run}
        hotkey="focus"
        panelClassName={css.panel}
        trigger={
          <span className={css.trigger}>
            Open commands
            <kbd className={css.kbd}>{isMac ? "⌘K" : "Ctrl K"}</kbd>
          </span>
        }
      />
      <p className={css.status} aria-live="polite">
        {last ? `Ran "${last}"` : "Try typing rot, or open Change shape"}
      </p>
    </div>
  );
}
