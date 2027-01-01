import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cx } from "../lib/cx";
import * as css from "./select.css";

// 조합형(Root·Option) 으로 옵션 안에 아무 내용이나 넣고 스타일을 입히려고 listbox/option role 을 직접 쓴다 —
// <select>·<option> 으로는 이 구성을 만들 수 없다
/* oxlint-disable jsx-a11y/prefer-tag-over-role */

const ENABLED_OPTION = '[role="option"]:not([aria-disabled="true"])';

interface SelectContextValue {
  value?: string;
  // Tab 으로 들어올 옵션 — 고른 값, 없거나 꺼져 있으면 첫 번째 켜진 옵션
  tabStop?: string;
  disabled: boolean;
  onValueChange: (value: string) => void;
}

const SelectContext = createContext<SelectContextValue | null>(null);

export interface SelectRootProps {
  /** The chosen value (controlled) */
  value?: string;
  /** Starting value when `value` is not given (uncontrolled) */
  defaultValue?: string;
  /** Called with the value chosen */
  onValueChange?: (value: string) => void;
  /** Accessible name of the select */
  label: string;
  /** Form field name; the chosen value is submitted with the form (an empty string when nothing is chosen) */
  name?: string;
  /** Turns off every option and leaves the value out of form submission */
  disabled?: boolean;
  /** The options, `SelectOption`s and `SelectGroup`s */
  children: ReactNode;
  /** Class of the root element */
  className?: string;
}

export function SelectRoot({
  value: controlled,
  defaultValue,
  onValueChange,
  label,
  name,
  disabled = false,
  children,
  className,
}: SelectRootProps) {
  const [inner, setInner] = useState(defaultValue);
  const value = controlled ?? inner;
  const rootRef = useRef<HTMLDivElement>(null);
  const [tabStop, setTabStop] = useState<string>();

  // 고른 값이 없으면 옵션이 모두 tabIndex -1 이라 Tab 으로 들어올 수 없다 — 첫 켜진 옵션을 찾아 둔다
  // (옵션은 children 이라 무엇이 있는지 DOM 을 봐야 안다 — 값·children 이 바뀔 때마다)
  useLayoutEffect(() => {
    const options = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>(ENABLED_OPTION) ?? [],
    );
    const stop = options.find((option) => option.dataset.value === value) ?? options[0];
    setTabStop(stop?.dataset.value);
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- 옵션의 DOM 이 바뀌는 때를 알리는 값들
  }, [value, disabled, children]);

  // 값이 그대로면 같은 객체를 준다 — Root 가 다시 그려져도 옵션이 따라 그려지지 않게
  const context = useMemo<SelectContextValue>(
    () => ({
      value,
      tabStop: tabStop ?? value,
      disabled,
      onValueChange: (next) => {
        if (controlled === undefined) setInner(next);
        onValueChange?.(next);
      },
    }),
    [value, tabStop, disabled, controlled, onValueChange],
  );

  const focusOption = (
    event: KeyboardEvent<HTMLDivElement>,
    target: "first" | "last" | "next" | "previous",
  ) => {
    const options = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>(ENABLED_OPTION) ?? [],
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
    <SelectContext.Provider value={context}>
      {/* oxlint-disable-next-line jsx-a11y/interactive-supports-focus -- 포커스는 옵션이 roving tabindex 로 받는다 */}
      <div
        ref={rootRef}
        role="listbox"
        aria-label={label}
        aria-disabled={disabled || undefined}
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
      {name !== undefined && (
        <input type="hidden" name={name} value={value ?? ""} disabled={disabled} />
      )}
    </SelectContext.Provider>
  );
}

export interface SelectGroupProps {
  /** Heading shown above the group's options; also its accessible name */
  label: ReactNode;
  /** The group's options */
  children: ReactNode;
  /** Class of the group */
  className?: string;
  /** Class of the group's heading */
  labelClassName?: string;
}

/** Options under a heading. ↑/↓, Home and End move across groups as one list. */
export function SelectGroup({ label, children, className, labelClassName }: SelectGroupProps) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={cx(css.group, className)}>
      <div id={id} className={cx(css.groupLabel, labelClassName)}>
        {label}
      </div>
      {children}
    </div>
  );
}

export interface SelectOptionProps {
  /** Value chosen with this option */
  value: string;
  /** Content of the option */
  children: ReactNode;
  /** Shown but cannot be chosen */
  disabled?: boolean;
  /** Class of the option */
  className?: string;
}

export function SelectOption({ value, children, disabled = false, className }: SelectOptionProps) {
  const context = useContext(SelectContext);
  if (!context) throw new Error("Select.Option must be used inside Select.Root");

  const off = disabled || context.disabled;
  return (
    <button
      type="button"
      role="option"
      data-value={value}
      aria-selected={context.value === value}
      aria-disabled={off || undefined}
      disabled={off}
      tabIndex={context.tabStop === value ? 0 : -1}
      className={cx(css.option, className)}
      onClick={() => context.onValueChange(value)}
    >
      {children}
    </button>
  );
}

export const Select = {
  Root: SelectRoot,
  Group: SelectGroup,
  Option: SelectOption,
} as const;
