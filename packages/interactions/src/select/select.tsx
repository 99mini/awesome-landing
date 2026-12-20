import {
  createContext,
  useContext,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cx } from "../lib/cx.ts";
import * as css from "./select.css.ts";

// 조합형(Root·Option) 으로 옵션 안에 아무 내용이나 넣고 스타일을 입히려고 listbox/option role 을 직접 쓴다 —
// <select>·<option> 으로는 이 구성을 만들 수 없다
/* oxlint-disable jsx-a11y/prefer-tag-over-role */

interface SelectContextValue {
  value?: string;
  onValueChange: (value: string) => void;
}

const SelectContext = createContext<SelectContextValue | null>(null);

export interface SelectRootProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label: string;
  children: ReactNode;
  className?: string;
}

export function SelectRoot({
  value: controlled,
  defaultValue,
  onValueChange,
  label,
  children,
  className,
}: SelectRootProps) {
  const [inner, setInner] = useState(defaultValue);
  const value = controlled ?? inner;
  const rootRef = useRef<HTMLDivElement>(null);

  const setValue = (next: string) => {
    if (controlled === undefined) setInner(next);
    onValueChange?.(next);
  };

  const focusOption = (
    event: KeyboardEvent<HTMLDivElement>,
    target: "first" | "last" | "next" | "previous",
  ) => {
    const options = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>(
        '[role="option"]:not([aria-disabled="true"])',
      ) ?? [],
    );
    if (!options.length) return;
    const current = options.indexOf(document.activeElement as HTMLElement);
    const index =
      target === "first"
        ? 0
        : target === "last"
          ? options.length - 1
          : current < 0
            ? 0
            : (current + (target === "next" ? 1 : -1) + options.length) % options.length;
    event.preventDefault();
    options[index]?.focus();
  };

  return (
    <SelectContext.Provider value={{ value, onValueChange: setValue }}>
      {/* oxlint-disable-next-line jsx-a11y/interactive-supports-focus -- 포커스는 옵션이 roving tabindex 로 받는다 */}
      <div
        ref={rootRef}
        role="listbox"
        aria-label={label}
        className={cx(css.root, className)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") focusOption(event, "next");
          if (event.key === "ArrowUp") focusOption(event, "previous");
          if (event.key === "Home") focusOption(event, "first");
          if (event.key === "End") focusOption(event, "last");
        }}
      >
        {children}
      </div>
    </SelectContext.Provider>
  );
}

export interface SelectOptionProps {
  value: string;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}

export function SelectOption({ value, children, disabled = false, className }: SelectOptionProps) {
  const context = useContext(SelectContext);
  if (!context) throw new Error("Select.Option must be used inside Select.Root");

  const selected = context.value === value;
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      tabIndex={selected ? 0 : -1}
      className={cx(css.option, className)}
      onClick={() => context.onValueChange(value)}
    >
      {children}
    </button>
  );
}

export const Select = {
  Root: SelectRoot,
  Option: SelectOption,
} as const;
