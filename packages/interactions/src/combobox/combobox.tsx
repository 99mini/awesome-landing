import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cx } from "../lib/cx";
import { isComposing } from "../lib/is-composing";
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
      value?: readonly string[];
      defaultValue?: readonly string[];
      onValueChange?: (value: string[]) => void;
    };

export interface ComboboxLabels {
  /** Accessible name of the list of chosen values (`Combobox.Values`) */
  selectedValues: string;
  /** Read after each chosen value on its remove button */
  remove: string;
}

const LABELS: ComboboxLabels = { selectedValues: "Selected values", remove: "Remove" };

/** What `filter` gets for each option */
export interface ComboboxFilterOption {
  /** Value of the option */
  value: string;
  /** Text the query is matched against */
  label: string;
}

/** Default `filter`: the label contains the query, ignoring case */
export function containsFilter(option: ComboboxFilterOption, query: string): boolean {
  return option.label.toLocaleLowerCase().includes(query.toLocaleLowerCase());
}

export type ComboboxRootProps = ComboboxSelectionProps & {
  /** Accessible name of the group and of its search input */
  label: string;
  /** Form field name; each chosen value is submitted under it (nothing when none is chosen) */
  name?: string;
  /** Turns off the input, the options and the remove buttons, and leaves the values out of form submission */
  disabled?: boolean;
  /**
   * Decides which options stay visible for the typed query (not called while the query is empty).
   * Defaults to `containsFilter`. Pass your own for fuzzy or initial-consonant (e.g. Hangul choseong) search.
   */
  filter?: (option: ComboboxFilterOption, query: string) => boolean;
  labels?: Partial<ComboboxLabels>;
  children: ReactNode;
  className?: string;
};

// 화살표가 지나가는 옵션: 걸러져 숨지 않았고 꺼지지 않은 것
const NAVIGABLE = '[role="option"]:not([hidden]):not([aria-disabled="true"])';

interface ComboboxContextValue {
  label: string;
  labels: ComboboxLabels;
  disabled: boolean;
  query: string;
  setQuery: (query: string) => void;
  matches: (option: ComboboxFilterOption) => boolean;
  selected: readonly string[];
  multiple: boolean;
  choose: (value: string) => void;
  /** id of the option the arrow keys point at (aria-activedescendant) */
  active?: string;
  setActive: (id: string | undefined) => void;
  listId: string;
  rootRef: React.RefObject<HTMLDivElement | null>;
}

const ComboboxContext = createContext<ComboboxContextValue | null>(null);

function useCombobox() {
  const context = useContext(ComboboxContext);
  if (!context) throw new Error("Combobox parts must be used inside Combobox.Root");
  return context;
}

/**
 * A searchable listbox. Focus stays in `Combobox.Input` while ↑/↓ (and Home/End once an option is active)
 * move the active option, Enter chooses it and Esc clears the query.
 */
export function ComboboxRoot(props: ComboboxRootProps) {
  const {
    label,
    name,
    disabled = false,
    filter = containsFilter,
    labels,
    children,
    className,
  } = props;
  // multiple 을 구조분해하면 props 의 판별 유니온 narrowing 이 끊긴다 — props.multiple 로 직접 분기
  const multiple = props.multiple === true;
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string>();
  const [single, setSingle] = useState(props.multiple ? undefined : props.defaultValue);
  const [many, setMany] = useState<readonly string[]>(
    props.multiple ? (props.defaultValue ?? []) : [],
  );
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  // 판별 유니온을 단일·다중 값으로 풀어 둔다 — 아래 useMemo 가 props 객체(매번 새것) 대신 이 값들에 기대게
  const valueMany = props.multiple ? props.value : undefined;
  const valueSingle = props.multiple ? undefined : props.value;
  const onMany = props.multiple ? props.onValueChange : undefined;
  const onSingle = props.multiple ? undefined : props.onValueChange;
  const selected = useMemo(
    () =>
      multiple
        ? (valueMany ?? many)
        : [valueSingle ?? single].filter((value): value is string => Boolean(value)),
    [multiple, valueMany, many, valueSingle, single],
  );

  // 검색어가 바뀌면 처음 맞는 옵션을 가리킨다 (Enter 로 바로 고르게). 비우면 아무것도 가리키지 않는다
  // (어느 옵션이 남는지는 걸러진 뒤의 DOM 을 봐야 안다)
  const mounted = useRef(false);
  useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    setActive(query ? rootRef.current?.querySelector<HTMLElement>(NAVIGABLE)?.id : undefined);
  }, [query]);

  // 값이 그대로면 같은 객체를 준다 — Root 가 다시 그려져도 옵션이 따라 그려지지 않게
  const context = useMemo<ComboboxContextValue>(
    () => ({
      label,
      labels: { ...LABELS, ...labels },
      disabled,
      query,
      setQuery,
      matches: (option) => query === "" || filter(option, query),
      selected,
      multiple,
      choose: (next) => {
        if (multiple) {
          const values = selected.includes(next)
            ? selected.filter((value) => value !== next)
            : [...selected, next];
          if (valueMany === undefined) setMany(values);
          onMany?.(values);
          return;
        }
        if (valueSingle === undefined) setSingle(next);
        onSingle?.(next);
      },
      active,
      setActive,
      listId,
      rootRef,
    }),
    [
      label,
      labels,
      disabled,
      query,
      filter,
      selected,
      multiple,
      valueMany,
      valueSingle,
      onMany,
      onSingle,
      active,
      listId,
    ],
  );

  return (
    <ComboboxContext.Provider value={context}>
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
  /** Shown while the input is empty */
  placeholder?: string;
  /** Class of the `<input>` */
  className?: string;
}

export function ComboboxInput({ placeholder, className }: ComboboxInputProps) {
  const { label, disabled, query, setQuery, active, setActive, listId, rootRef } = useCombobox();

  const options = () => Array.from(rootRef.current?.querySelectorAll<HTMLElement>(NAVIGABLE) ?? []);

  const point = (event: KeyboardEvent<HTMLInputElement>, target: HTMLElement | undefined) => {
    if (!target) return;
    event.preventDefault();
    setActive(target.id);
    target.scrollIntoView?.({ block: "nearest" });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // 한글 조합 중의 Enter·화살표는 IME 의 것
    if (isComposing(event.nativeEvent)) return;
    const list = options();
    const index = list.findIndex((option) => option.id === active);

    switch (event.key) {
      case "ArrowDown":
        return point(event, list[index < 0 ? 0 : (index + 1) % list.length]);
      case "ArrowUp":
        return point(
          event,
          list[index < 0 ? list.length - 1 : (index - 1 + list.length) % list.length],
        );
      // 옵션을 가리키고 있을 때만 — 아니면 입력창 안의 커서 이동
      case "Home":
        return index < 0 ? undefined : point(event, list[0]);
      case "End":
        return index < 0 ? undefined : point(event, list.at(-1));
      case "Enter":
        if (index < 0) return;
        // 폼 안이어도 제출하지 않고 고른다
        event.preventDefault();
        list[index]?.click();
        return;
      case "Escape":
        // 검색어가 있으면 지운다. 비어 있으면 그대로 두어 바깥(Popover 등)이 닫는다
        if (!query) return;
        event.preventDefault();
        setQuery("");
        return;
    }
  };

  return (
    <input
      type="text"
      role="combobox"
      aria-autocomplete="list"
      aria-expanded="true"
      aria-controls={listId}
      aria-activedescendant={active}
      aria-label={label}
      disabled={disabled}
      value={query}
      placeholder={placeholder}
      className={cx(css.input, className)}
      onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)}
      onKeyDown={onKeyDown}
      onBlur={() => setActive(undefined)}
    />
  );
}

export interface ComboboxContentProps {
  /** The options, usually `ComboboxOption`s and `ComboboxGroup`s */
  children: ReactNode;
  /** Class of the list of options */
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

export interface ComboboxGroupProps {
  /** Heading shown above the group's options; also its accessible name */
  label: ReactNode;
  /** The group's options */
  children: ReactNode;
  /** Class of the group */
  className?: string;
  /** Class of the group's heading */
  labelClassName?: string;
}

/** Options under a heading. Hidden while the query leaves none of its options visible. */
export function ComboboxGroup({ label, children, className, labelClassName }: ComboboxGroupProps) {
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

export interface ComboboxOptionProps {
  /** Value chosen with this option */
  value: string;
  /** Text the query is matched against; also shown when there are no children */
  label: string;
  /** Content of the option (its `label` by default) */
  children?: ReactNode;
  /** Shown but cannot be chosen */
  disabled?: boolean;
  /** Class of the option */
  className?: string;
}

export function ComboboxOption({
  value,
  label,
  children,
  disabled = false,
  className,
}: ComboboxOptionProps) {
  const { disabled: allOff, matches, selected, choose, active, setActive } = useCombobox();
  const id = useId();
  const off = disabled || allOff;
  const hidden = !matches({ value, label });

  return (
    // 포커스는 입력창에 남고 이 옵션은 aria-activedescendant 로 가리켜진다 — Tab 순서에 넣지 않는다
    <button
      id={id}
      type="button"
      role="option"
      tabIndex={-1}
      aria-selected={selected.includes(value)}
      aria-disabled={off || undefined}
      disabled={off}
      hidden={hidden}
      data-active={active === id || undefined}
      className={cx(css.option, className)}
      // 누르는 동안 입력창의 포커스를 빼앗지 않는다
      onPointerDown={(event) => event.preventDefault()}
      onPointerMove={() => {
        if (active !== id) setActive(id);
      }}
      onClick={() => choose(value)}
    >
      {children ?? label}
    </button>
  );
}

export interface ComboboxValueProps {
  /** Shown while nothing is chosen */
  placeholder?: ReactNode;
  /** Turns a chosen value into what is shown; defaults to the value itself */
  renderValue?: (value: string) => ReactNode;
  /** Class of the text */
  className?: string;
}

/** The chosen value as text (a single `Combobox`), or the chosen values joined by commas (`multiple`). */
export function ComboboxValue({ placeholder, renderValue, className }: ComboboxValueProps) {
  const { selected } = useCombobox();
  if (selected.length === 0)
    return placeholder ? <span className={className}>{placeholder}</span> : null;
  return (
    <span className={className}>
      {selected.map((value, index) => (
        <span key={value}>
          {index > 0 && ", "}
          {renderValue ? renderValue(value) : value}
        </span>
      ))}
    </span>
  );
}

export interface ComboboxValuesProps {
  /** Content of each chosen value's chip (the value by default) */
  renderValue?: (value: string) => ReactNode;
  /** Class of the list of chips */
  className?: string;
}

const showValue = (value: string): ReactNode => value;

export function ComboboxValues({ renderValue = showValue, className }: ComboboxValuesProps) {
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
  Group: ComboboxGroup,
  Option: ComboboxOption,
  Value: ComboboxValue,
  Values: ComboboxValues,
} as const;
