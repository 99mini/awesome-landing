# Changelog

## Unreleased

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
