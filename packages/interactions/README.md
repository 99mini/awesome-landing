# @99mini/interactions

React interactions built on [Motion](https://motion.dev). Each component ships its behavior and structure only: you bring the look with your own classes, in Tailwind v4 or plain CSS.

- Keyboard support for every gesture, focus handling for every overlay
- Honors `prefers-reduced-motion`
- Labels you can translate
- Motion's feature bundle loads after the first paint

**[Live demos](https://99mini.github.io/awesome-landing/)**: every component with adjustable props and its source. Also [Storybook](https://99mini.github.io/awesome-landing/storybook/).

## Install

```sh
npm install @99mini/interactions motion
```

Requires React 18.3+ or 19, and Motion 12, 13 or 14.

## Set up

Wrap your app once, and import the stylesheet.

```tsx
import { MotionProvider } from "@99mini/interactions/motion";

root.render(
  <MotionProvider>
    <App />
  </MotionProvider>,
);
```

Every interaction follows the OS "reduce motion" setting. For an in-app setting, pass `reducedMotion="always"` (or wrap the app in Motion's `<MotionConfig reducedMotion="always">`):

```tsx
<MotionProvider reducedMotion={settings.reduceMotion ? "always" : "user"}>
```

Popover, Tooltip, Select, Combobox, DateRangePicker, Marquee and `useViewTransition` animate with CSS or the browser. An app that imports only these bundles under 1 kB of Motion (Motion still needs to be installed).

With Tailwind v4, import the stylesheet into the `components` layer so that your utilities win:

```css
@import "tailwindcss";
@import "@99mini/interactions/style.css" layer(components);
```

Without Tailwind, a plain import is enough. The styles sit in `@layer awesome`, so any unlayered CSS of yours overrides them:

```css
@import "@99mini/interactions/style.css";
```

## Use

```tsx
import { PhotoViewer } from "@99mini/interactions";

<PhotoViewer
  className="grid grid-cols-3 gap-2"
  triggerClassName="aspect-square rounded-lg"
  items={photos.map((photo) => ({
    id: photo.id,
    label: photo.title,
    thumbnail: <img className="size-full object-cover" src={photo.small} alt={photo.title} />,
    content: <img src={photo.large} alt={photo.title} />,
  }))}
/>;
```

## What is inside

| Kind    | Components                                                                                       |
| ------- | ------------------------------------------------------------------------------------------------ |
| Overlay | `BottomSheet`, `CommandPalette`, `MorphModal`, `PhotoViewer`, `Popover`, `ToastStack`, `Tooltip` |
| Gesture | `Carousel`, `CompareSlider`, `ReorderList`, `SwipeCards`                                         |
| Cursor  | `CursorFollower`, `MagneticButton`, `TiltCard`                                                   |
| Form    | `Combobox`, `DateRangePicker`, `SegmentedControl`, `Select`                                      |
| Scroll  | `Parallax`, `ScrollHighlight`, `ScrollProgress`, `ScrollReveal`, `StickyStory`                   |
| Text    | `CountUp`, `NumberTicker`, `SplitText`, `TextScramble`                                           |
| Layout  | `Accordion`, `AnalogClock`, `LineDraw`, `Marquee`, `SevenSegment`, `Tabs`                        |
| Hooks   | `useViewTransition`, `useTransitionName`                                                         |

Props are documented in the type declarations. Each component exports its props type (`PhotoViewerProps`…), and components that write their own text take a `labels` prop to translate it.

## Migrating from 0.x

1.0 removes the names that 0.x marked deprecated. In the last 0.x release both names work, so you can switch first and then upgrade; your editor shows the old ones as deprecated there.

| Component                 | Old                          | New                                             |
| ------------------------- | ---------------------------- | ----------------------------------------------- |
| `PhotoViewer`             | `onActiveChange`             | `onActiveIdChange` (the pair of `activeId`)     |
| `DateRangePicker.Fields`  | `startLabel`, `endLabel`     | `labels={{ start, end }}`                       |
| `DateRangePicker.Summary` | `emptyLabel`                 | `labels={{ empty }}`                            |
| Types                     | `TabItem`, `SegmentedOption` | `TabsItem`, `SegmentedControlOption`            |
| `BottomSheet`             | `initialSnap`                | `defaultSnap` (like the other `default*` props) |
| `CompareSlider`           | `initial`                    | `defaultValue` (with `value` / `onValueChange`) |

Nothing else changed in 1.0: no behavior, styles or CSS variables.

## License

MIT
