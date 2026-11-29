import type { ComponentType, LazyExoticComponent } from "react";

export type InteractionCategory = "cursor" | "scroll" | "hover" | "text" | "layout" | "gesture";

/**
 * A numeric prop exposed as a gallery control.
 * With `kind: "toggle"` it shows as a checkbox and the value is 0/1 (min/max/step are ignored).
 */
export interface NumberControl {
  label: string;
  kind?: "range" | "toggle";
  min: number;
  max: number;
  step: number;
  default: number;
  /** Unit shown after the value */
  unit?: string;
}

/** Prop name to control definition */
export type InteractionControls = Record<string, NumberControl>;

export type ControlValues = Record<string, number>;

export interface InteractionMeta {
  /** URL slug, same as the folder name */
  slug: string;
  title: string;
  description: string;
  category: InteractionCategory;
  tags?: string[];
  /**
   * Whether the gallery shows a replay button (default true).
   * true for interactions that play once, like entrances;
   * false for ones you keep operating, like hover and pointer.
   */
  replayable?: boolean;
  /** Props adjustable in the modal; the demo receives these keys as props */
  controls?: InteractionControls;
}

/**
 * Registry entry: `meta.ts` is read at once and the demo (`demo.tsx`) loads on first render.
 * `default` is a React.lazy component, so render it inside <Suspense>.
 */
export interface InteractionDemoModule {
  meta: InteractionMeta;
  /** Current control values, passed as props */
  default: LazyExoticComponent<ComponentType<ControlValues>>;
}

export interface SourceFile {
  /** File name relative to the folder (e.g. TiltCard.tsx) */
  name: string;
  code: string;
}
