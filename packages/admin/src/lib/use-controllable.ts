import { useState } from "react";

/** State that a prop can take over (controlled) — the setter always reports through `onChange`. */
export function useControllable<T>(
  controlled: T | undefined,
  initial: T,
  onChange: ((value: T) => void) | undefined,
): [T, (value: T) => void] {
  const [inner, setInner] = useState(initial);
  const value = controlled === undefined ? inner : controlled;
  const set = (next: T) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, set];
}
