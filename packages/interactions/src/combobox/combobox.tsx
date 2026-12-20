import {
  createContext,
  useContext,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cx } from "../lib/cx.ts";
import * as css from "./combobox.css.ts";

// 걸러지는 목록과 여러 개 고르기를 조합형으로 만들려고 listbox/option role 을 직접 쓴다 —
// <select>·<datalist>·<option> 으로는 이 구성을 만들 수 없다
/* oxlint-disable jsx-a11y/prefer-tag-over-role */

type ComboboxSelectionProps =
  | {
      multiple?: false;
      value?: string;
      defaultValue?: string;
      onValueChange?: (value: string) => void;
    }
  | {
      multiple: true;
      value?: string[];
      defaultValue?: string[];
      onValueChange?: (value: string[]) => void;
    };

export type ComboboxRootProps = ComboboxSelectionProps & {
  label: string;
  children: ReactNode;
  className?: string;
};

interface ComboboxContextValue {
  query: string;
  setQuery: (query: string) => void;
  selected: string[];
  multiple: boolean;
  choose: (value: string) => void;
  listId: string;
  rootRef: React.RefObject<HTMLDivElement | null>;
}

const ComboboxContext = createContext<ComboboxContextValue | null>(null);

function useCombobox() {
  const context = useContext(ComboboxContext);
  if (!context) throw new Error("Combobox parts must be used inside Combobox.Root");
  return context;
}

export function ComboboxRoot(props: ComboboxRootProps) {
  const { label, children, className } = props;
  // multiple 을 구조분해하면 props 의 판별 유니온 narrowing 이 끊긴다 — props.multiple 로 직접 분기
  const multiple = props.multiple === true;
  const [query, setQuery] = useState("");
  const [single, setSingle] = useState(props.multiple ? undefined : props.defaultValue);
  const [many, setMany] = useState<string[]>(props.multiple ? (props.defaultValue ?? []) : []);
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  const selected = props.multiple
    ? (props.value ?? many)
    : [props.value ?? single].filter((value): value is string => Boolean(value));

  const choose = (next: string) => {
    if (props.multiple) {
      const current = props.value ?? many;
      const values = current.includes(next)
        ? current.filter((value) => value !== next)
        : [...current, next];
      if (props.value === undefined) setMany(values);
      props.onValueChange?.(values);
      return;
    }

    if (props.value === undefined) setSingle(next);
    props.onValueChange?.(next);
  };

  return (
    <ComboboxContext.Provider
      value={{ query, setQuery, selected, multiple, choose, listId, rootRef }}
    >
      <div ref={rootRef} aria-label={label} className={cx(css.root, className)}>
        {children}
      </div>
    </ComboboxContext.Provider>
  );
}

export interface ComboboxInputProps {
  placeholder?: string;
  className?: string;
}

export function ComboboxInput({ placeholder, className }: ComboboxInputProps) {
  const { query, setQuery, listId, rootRef } = useCombobox();

  const focusFirstOption = (event: KeyboardEvent<HTMLInputElement>) => {
    const option = rootRef.current?.querySelector<HTMLElement>(
      '[role="option"]:not([aria-hidden="true"]):not([aria-disabled="true"])',
    );
    if (!option) return;
    event.preventDefault();
    option.focus();
  };

  return (
    <input
      type="text"
      role="combobox"
      aria-autocomplete="list"
      aria-expanded="true"
      aria-controls={listId}
      value={query}
      placeholder={placeholder}
      className={cx(css.input, className)}
      onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown") focusFirstOption(event);
      }}
    />
  );
}

export interface ComboboxContentProps {
  children: ReactNode;
  className?: string;
}

export function ComboboxContent({ children, className }: ComboboxContentProps) {
  const { listId, multiple } = useCombobox();
  return (
    <div
      id={listId}
      role="listbox"
      aria-multiselectable={multiple || undefined}
      className={cx(css.content, className)}
    >
      {children}
    </div>
  );
}

export interface ComboboxOptionProps {
  value: string;
  label: string;
  children?: ReactNode;
  disabled?: boolean;
  className?: string;
}

export function ComboboxOption({
  value,
  label,
  children,
  disabled = false,
  className,
}: ComboboxOptionProps) {
  const { query, selected, choose, rootRef } = useCombobox();
  const hidden = query.length > 0 && !label.toLocaleLowerCase().includes(query.toLocaleLowerCase());
  const checked = selected.includes(value);

  const move = (event: KeyboardEvent<HTMLButtonElement>, delta: number) => {
    const options = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>(
        '[role="option"]:not([aria-hidden="true"]):not([aria-disabled="true"])',
      ) ?? [],
    );
    const current = options.indexOf(event.currentTarget);
    if (current < 0 || options.length === 0) return;
    event.preventDefault();
    options[(current + delta + options.length) % options.length]?.focus();
  };

  return (
    <button
      type="button"
      role="option"
      aria-selected={checked}
      aria-hidden={hidden || undefined}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      hidden={hidden}
      className={cx(css.option, className)}
      onClick={() => choose(value)}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown") move(event, 1);
        if (event.key === "ArrowUp") move(event, -1);
      }}
    >
      {children ?? label}
    </button>
  );
}

export interface ComboboxValuesProps {
  renderValue?: (value: string) => ReactNode;
  className?: string;
}

export function ComboboxValues({ renderValue = (value) => value, className }: ComboboxValuesProps) {
  const { selected, choose, multiple } = useCombobox();
  if (!multiple || selected.length === 0) return null;

  return (
    <div className={cx(css.values, className)} aria-label="Selected values">
      {selected.map((value) => (
        <button key={value} type="button" className={css.value} onClick={() => choose(value)}>
          {renderValue(value)}
          <span aria-hidden="true"> ×</span>
          <span className={css.srOnly}>Remove</span>
        </button>
      ))}
    </div>
  );
}

export const Combobox = {
  Root: ComboboxRoot,
  Input: ComboboxInput,
  Content: ComboboxContent,
  Option: ComboboxOption,
  Values: ComboboxValues,
} as const;
