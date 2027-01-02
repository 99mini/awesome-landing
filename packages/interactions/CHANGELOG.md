# Changelog

## 1.0.0

### Major Changes

- 4e07e57: 1.0: removes the names 0.x marked deprecated. Switch to the new names (they all work in the last 0.x release) before upgrading; the README's "Migrating from 0.x" table lists them.

  - `PhotoViewer`: `onActiveChange` → `onActiveIdChange`
  - `DateRangePicker.Fields`: `startLabel` / `endLabel` → `labels={{ start, end }}`
  - `DateRangePicker.Summary`: `emptyLabel` → `labels={{ empty }}`
  - `BottomSheet`: `initialSnap` → `defaultSnap`
  - `CompareSlider`: `initial` → `defaultValue`
  - Types: `TabItem` → `TabsItem`, `SegmentedOption` → `SegmentedControlOption`

  No behavior, style or CSS variable changes.

## 0.21.1

### Patch Changes

- c765b91: Array props accept readonly arrays: `ToastStack`'s `toasts`, `Combobox`'s `value` / `defaultValue` (with `multiple`) and `Command`'s `keywords`. Arrays built with `as const` or typed `readonly` no longer need a copy.

## 0.21.0

### Minor Changes

- 71ffb1a: `Select` jumps to the next option that starts with the typed letters (typeahead, like a native select): typing the same letter again cycles through the options that start with it, and letters typed within half a second are matched together. It moves focus only; Space or Enter still chooses.

## 0.20.0

### Minor Changes

- 399912d: `StickyStory` takes `onStepChange`, called with the index of the step that reaches the middle of the screen when it changes (for a progress indicator, the URL or analytics).

## 0.19.0

### Minor Changes

- 4f0fd50: `CompareSlider` takes `value` / `defaultValue` / `onValueChange` with the divider position (0 to 100). `defaultValue` replaces `initial`, which still works, is marked deprecated and is removed in 1.0.

## 0.18.0

### Minor Changes

- ea7d9fc: `BottomSheet` takes `snap` / `defaultSnap` / `onSnapChange` with the index of the snap point it rests at, so a page can raise the sheet from outside or remember its height. `defaultSnap` replaces `initialSnap`, which still works, is marked deprecated and is removed in 1.0.
- 2d06d12: `SwipeCards` works with the keyboard: the top card takes focus (Tab), ←/→ throw it, and focus moves to the next card. The key hint read with the card comes from `labels.hint` (new `SwipeCardsLabels` type). Dragging is unchanged.

### Patch Changes

- edd92aa: The README's component table lists the form components (`Combobox`, `DateRangePicker`, `SegmentedControl`, `Select`) and `ScrollProgress`, which were missing.

## 0.17.0

### Minor Changes

- 0a21ba2: `Carousel` takes `value` / `defaultValue` / `onValueChange` with the id of the slide at the start of the row: start somewhere other than the first slide, jump to one from outside, or keep the position.

## 0.16.0

### Minor Changes

- e34275e: `Accordion` takes `headingLevel` (2 to 6, default 3) so its item headings fit the page's outline, like the admin-ui components.

### Patch Changes

- 406b11a: The README lists the deprecated names and their replacements, all removed in 1.0.
- 4660fd3: Doc comments for the remaining 34 props without one, in `DateRangePicker`, `MorphModal`, `SegmentedControl` and `Tabs`. No behavior changes.

## 0.15.0

### Minor Changes

- b01e73d: Item types are named after their component like `AccordionItem` and `CarouselItem`: `TabsItem` replaces `TabItem` and `SegmentedControlOption` replaces `SegmentedOption`. The old names still work as aliases, are marked deprecated and are removed in 1.0.

### Patch Changes

- 1b16aea: Doc comments for 121 props that had none (item fields, `children`, the `*ClassName` props and the rest), so your editor explains them. No behavior changes.

## 0.14.0

### Minor Changes

- 9239ab1: `DateRangePicker.Fields` and `DateRangePicker.Summary` take their text as `labels` like the other components: `labels={{ start, end }}` and `labels={{ empty }}`, with the new `DateRangePickerFieldsLabels` and `DateRangePickerSummaryLabels` types. `startLabel`, `endLabel` and `emptyLabel` still work, are marked deprecated and are removed in 1.0.

## 0.13.0

### Minor Changes

- 378a3a6: `MorphModal` takes `open` / `defaultOpen` / `onOpenChange`, so something other than its card (a link, a shortcut, the URL) can open it, and the page can tell when it closes.

## 0.12.0

### Minor Changes

- 104f548: `PhotoViewer`: `onActiveIdChange` replaces `onActiveChange` (the pair of `activeId`; the old name still works, is marked deprecated and is removed in 1.0), and `defaultActiveId` opens a photo once it mounts without controlling it.

## 0.11.0

### Minor Changes

- 0635833: `Accordion` takes `value` / `defaultValue` / `onValueChange` with the ids of the open items, so a page can open an item from a link, keep the state, or add an "Expand all" button.

## 0.10.0

### Minor Changes

- 1c343c4: `Popover` takes `defaultOpen` and `Marquee` takes `defaultPaused`, the uncontrolled starting state next to `open` / `paused`, like the other components' `default*` props.

## 0.9.0

### Minor Changes

- 8dbdea9: CommandPalette takes `open` / `defaultOpen` / `onOpenChange`, so another button or your own shortcut can open it. Opened from outside, it still starts with an empty query and the input focused, and closing by running a command reports `onOpenChange(false)` once.

## 0.8.0

### Minor Changes

- 1cb710d: Popover and Tooltip open and close with CSS transitions instead of Motion, so an app that uses them (with Select, Combobox or DateRangePicker) no longer bundles Motion's animation engine: Select + Popover goes from about 11.5 kB to 3 kB gzipped. The panels now expose `data-state="open" | "closed"` and `data-side` for styling, and the exit transition is visible (it used to be hidden while closing).

## 0.7.0

### Minor Changes

- 0190837: `Combobox` keeps focus in its input and gets the keys of a WAI-ARIA combobox, plus custom filtering, a single-value display and groups.

  - Focus stays in `Combobox.Input`. ↑/↓ move the active option (`aria-activedescendant`, styled through `[data-active]`), wrapping at the ends and skipping disabled ones; Home/End jump to the first or last option once one is active; Enter chooses it (without submitting a surrounding form); Esc clears the query. Typing points at the first matching option, so Enter picks the top result. Before, ↓ moved focus into the list and you could not keep typing. Options are no longer in the tab order.
  - `filter` on `Combobox.Root` replaces the default case-insensitive "label contains query" match (exported as `containsFilter`), for example to match Hangul initial consonants. New type `ComboboxFilterOption`.
  - `Combobox.Value` shows the chosen value (or the chosen values joined by commas), with `placeholder` and `renderValue`.
  - `Combobox.Group` and `Select.Group` put options under a heading. A `Combobox.Group` hides itself while the query leaves none of its options visible. New types `ComboboxGroupProps`, `ComboboxValueProps`, `SelectGroupProps`.
  - `Popover`: Esc in a `Combobox.Input` that holds a query clears the query first; the next Esc closes the popover.

## 0.6.0

### Minor Changes

- aa93cc2: Interactions follow an in-app "reduce motion" setting, not only the OS one.

  - Every interaction now also reduces motion inside `<MotionConfig reducedMotion="always">`. Before, only the OS setting (`prefers-reduced-motion`) was read, so a setting in your app had no effect (for example on `Popover`).
  - `MotionProvider` takes `reducedMotion` (`"user"` or `"always"`) as a shortcut for that. New type `MotionProviderProps`.
  - `Marquee` and the `ToastStack` loading spinner, which animate with CSS, stop as well.

## 0.5.0

### Minor Changes

- e6813a4: `Select`, `Combobox` and `DateRangePicker` work inside forms.

  - `Select.Root` and `Combobox.Root` take `name` (the chosen values are submitted with the form; a multiple `Combobox` submits one entry per value) and `disabled`.
  - `DateRangePicker.Fields` takes `startName` and `endName`, and `DateRangePicker.Root` takes `disabled` (turns off the fields and the presets).
  - `Combobox.Root` takes `labels` (`selectedValues`, `remove`) for the text `Combobox.Values` used to hard-code. New type `ComboboxLabels`.

### Patch Changes

- e6813a4: Keyboard and screen reader fixes for `Select` and `Combobox`.

  - `Select`: Tab now reaches the list when nothing is chosen yet (it lands on the first enabled option). Before, every option was out of the tab order.
  - `Combobox`: the search input is named by `label`, the root and `Combobox.Values` are announced as groups, and ↑ on the first option goes back to the input.

## 0.4.1

### Patch Changes

- b628d24: `CountUp`: no longer stays at the start number when the Motion features load after it scrolls into view (most visible with reduced motion, where the value is set at once).

## 0.4.0

### Minor Changes

- 4068759: New composable primitives. Each is made of parts you put together yourself (`Root` plus parts), and leaves the popover to you so it can sit inline or inside `Popover`.

  - `Select` (`Select.Root`, `Select.Option`): a single-choice listbox. Controlled (`value` / `onValueChange`) or uncontrolled (`defaultValue`), with ↑/↓, Home and End.
  - `Combobox` (`Combobox.Root`, `Input`, `Content`, `Option`, `Values`): a searchable listbox. `multiple` turns it into a multi-select, and `Combobox.Values` lists the chosen values as removable buttons.
  - `DateRangePicker` (`DateRangePicker.Root`, `Fields`, `Presets`, `Summary`): start and end dates on native date inputs, plus preset ranges.

### Patch Changes

- 4068759: Relative imports inside the type declarations now end in `.js`, so projects using `moduleResolution: "node16"` or `"nodenext"` resolve the component types instead of falling back to `any`.

## 0.3.0

### Added

- `SegmentedControl`: mutually exclusive options whose highlight slides to the chosen one. Built on native radio buttons (arrow keys, form submission via `name`).
- `ScrollProgress`: a bar that fills as you scroll the page, a box (`container`) or one element (`target`). With `label` it is a progressbar for screen readers.
- `Marquee`: `control` shows a pause / resume button (content moving for more than five seconds needs a way to stop it, WCAG 2.2.2), `paused` / `onPausedChange` to drive it yourself, and `labels`. It also pauses while focus is inside it, not only on hover.

### Fixed

- `Marquee`: the hidden duplicate copy (used for the seamless loop) is now `inert`, so links inside it no longer take keyboard focus.

## 0.2.0

### Breaking changes

Text the components write themselves (button names, placeholders, announcements) now goes through one prop, `labels`, on every component. `label` stays the accessible name of the instance.

| Component        | Before                             | After                              |
| ---------------- | ---------------------------------- | ---------------------------------- |
| `CommandPalette` | `placeholder`, `emptyLabel`        | `labels={{ placeholder, empty }}`  |
| `MorphModal`     | `closeLabel`                       | `labels={{ close }}`               |
| `ToastStack`     | `dismissLabel`                     | `labels={{ dismiss }}`             |
| `ReorderList`    | `messages`, type `ReorderMessages` | `labels`, type `ReorderListLabels` |

### Added

- `PhotoViewer`: zoom (double tap, the zoom button, `+` / `-` / `0`) with panning while zoomed, swipe down to close, and `activeId` / `onActiveChange` to keep the open photo in the URL or open one from a link. New labels `zoomIn` and `zoomOut`.
- `CommandPalette`: submenus (`Command.children`; Backspace on an empty query goes back) and `recent` ids listed first under a "Recent" heading. New labels `recent` and `back`.
- `ToastStack`: `Toast.status` (`"loading"` shows a spinner and waits; `"success"` / `"error"` count down from the start).
- New components: `BottomSheet` (snap heights, drag or ↑/↓ to resize, flick down to close), `Tabs` (sliding indicator, WAI-ARIA keyboard), `Carousel` (native scroll snap with buttons, arrow keys and a progress bar), `Tooltip` and `Popover` (anchored, flip to fit, open in the browser's top layer so they work inside modals).
- Prop types for every component (`AccordionProps`, `PhotoViewerProps`, …) and label types (`CommandPaletteLabels`, `MorphModalLabels`, `ToastStackLabels`, `ReorderListLabels`).

### Changed

- Documentation comments in the type declarations are now in English.

## 0.1.1

Package metadata only: adds the `repository` field, required to publish from CI. No code changes.

## 0.1.0

First public release.
