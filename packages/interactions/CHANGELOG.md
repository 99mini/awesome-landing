# Changelog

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

- Prop types for every component (`AccordionProps`, `PhotoViewerProps`, …) and label types (`CommandPaletteLabels`, `MorphModalLabels`, `ToastStackLabels`, `ReorderListLabels`).

### Changed

- Documentation comments in the type declarations are now in English.

## 0.1.1

Package metadata only: adds the `repository` field, required to publish from CI. No code changes.

## 0.1.0

First public release.
