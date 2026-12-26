import { useEffect, useLayoutEffect, useState, type RefObject } from "react";

export type PresenceState = "open" | "closed";

/**
 * Keeps an element rendered while its CSS exit transition runs — AnimatePresence without Motion.
 * `state` starts "closed" on mount and turns "open" right after, so the enter transition runs too;
 * style both states with `[data-state]`. With `instant` (reduced motion) it unmounts at once.
 */
export function usePresence(
  open: boolean,
  ref: RefObject<HTMLElement | null>,
  instant: boolean,
): { present: boolean; state: PresenceState } {
  const [present, setPresent] = useState(open);
  const [shown, setShown] = useState(false);
  // 그리는 중에 맞춘다 — effect 로 미루면 한 프레임 늦게 나타나거나 닫힌 뒤에도 "open" 으로 한 번 그려진다
  if (open && !present) setPresent(true);
  if (!open && shown) setShown(false);

  useLayoutEffect(() => {
    if (!open || !present || shown) return;
    // 닫힌 모습을 먼저 계산시켜야 열린 모습으로 전환이 일어난다 (그리기 전이라 깜빡이지 않는다)
    ref.current?.getBoundingClientRect();
    // 그리는 중에는 맞출 수 없다 — 닫힌 모습이 한 번 계산된 다음이어야 한다
    // oxlint-disable-next-line react/set-state-in-effect
    setShown(true);
  }, [open, present, shown, ref]);

  useEffect(() => {
    if (open || !present) return;
    const el = ref.current;
    let live = true;
    const end = () => {
      if (live) setPresent(false);
    };
    // 전환이 없으면(동작 줄이기, 스타일을 덮어씀) 바로, 있으면 끝나거나 끊길 때 뺀다 — 다시 열면 이 effect 가 정리된다
    if (!el || instant) end();
    else void Promise.allSettled(el.getAnimations().map((a) => a.finished)).then(end);
    return () => {
      live = false;
    };
  }, [open, present, instant, ref]);

  return { present, state: shown ? "open" : "closed" };
}
