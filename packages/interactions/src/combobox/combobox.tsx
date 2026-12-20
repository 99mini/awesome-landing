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
import { cx } from "../lib/cx";
import * as css from "./combobox.css";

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

export interface ComboboxLabels {
  /** Accessible name of the list of chosen values (`Combobox.Values`) */
  selectedValues: string;
  /** Read after each chosen value on its remove button */
  remove: string;
}

const LABELS: ComboboxLabels = { selectedValues: "Selected values", remove: "Remove" };

export type ComboboxRootProps = ComboboxSelectionProps & {
  /** Accessible name of the group and of its search input */
  label: string;
  /** Form field name; each chosen value is submitted under it (nothing when none is chosen) */
  name?: string;
  /** Turns off the input, the options and the remove buttons, and leaves the values out of form submission */
  disabled?: boolean;
  labels?: Partial<ComboboxLabels>;
  children: ReactNode;
  className?: string;
};

const ENABLED_OPTION = '[role="option"]:not([aria-hidden="true"]):not([aria-disabled="true"])';

interface ComboboxContextValue {
  label: string;
  labels: ComboboxLabels;
  disabled: boolean;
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
  const { label, name, disabled = false, labels, children, className } = props;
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
      value={{
        label,
        labels: { ...LABELS, ...labels },
        disabled,
        query,
        setQuery,
        selected,
        multiple,
        choose,
        listId,
        rootRef,
      }}
    >
      <div
        ref={rootRef}
        role="group"
        aria-label={label}
        aria-disabled={disabled || undefined}
        className={cx(css.root, className)}
      >
        {children}
        {name !== undefined &&
          selected.map((value) => (
            <input key={value} type="hidden" name={name} value={value} disabled={disabled} />
          ))}
      </div>
    </ComboboxContext.Provider>
  );
}

export interface ComboboxInputProps {
  placeholder?: string;
  className?: string;
}

export function ComboboxInput({ placeholder, className }: ComboboxInputProps) {
  const { label, disabled, query, setQuery, listId, rootRef } = useCombobox();

  const focusFirstOption = (event: KeyboardEvent<HTMLInputElement>) => {
    const option = rootRef.current?.querySelector<HTMLElement>(ENABLED_OPTION);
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
      aria-label={label}
      disabled={disabled}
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
  const { disabled: allOff, query, selected, choose, rootRef } = useCombobox();
  const off = disabled || allOff;
  const hidden = query.length > 0 && !label.toLocaleLowerCase().includes(query.toLocaleLowerCase());
  const checked = selected.includes(value);

  const move = (event: KeyboardEvent<HTMLButtonElement>, delta: number) => {
    const options = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>(ENABLED_OPTION) ?? [],
    );
    const current = options.indexOf(event.currentTarget);
    if (current < 0 || options.length === 0) return;
    event.preventDefault();
    // 첫 옵션에서 ↑ 는 검색창으로 돌아간다 (↓ 로 들어왔던 곳)
    if (current === 0 && delta < 0) return focusInput();
    options[(current + delta + options.length) % options.length]?.focus();
  };

  const focusInput = () =>
    rootRef.current?.querySelector<HTMLElement>('[role="combobox"]')?.focus();

  return (
    <button
      type="button"
      role="option"
      aria-selected={checked}
      aria-hidden={hidden || undefined}
      aria-disabled={off || undefined}
      disabled={off}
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
  const { selected, choose, multiple, disabled, labels } = useCombobox();
  if (!multiple || selected.length === 0) return null;

  return (
    <div role="group" className={cx(css.values, className)} aria-label={labels.selectedValues}>
      {selected.map((value) => (
        <button
          key={value}
          type="button"
          disabled={disabled}
          className={css.value}
          onClick={() => choose(value)}
        >
          {renderValue(value)}
          <span aria-hidden="true"> ×</span>
          <span className={css.srOnly}> {labels.remove}</span>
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
