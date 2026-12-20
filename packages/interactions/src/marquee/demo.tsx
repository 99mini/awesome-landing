import { Fragment } from "react";
import type { ControlValues } from "../types";
import { Marquee } from "./marquee";
import * as css from "./demo.css";

const WORDS = ["React", "Motion", "Vanilla Extract", "Vite", "TypeScript"];

export default function Demo({ duration }: ControlValues) {
  return (
    <Marquee control className={css.marquee} controlClassName={css.control} duration={duration}>
      {WORDS.map((word) => (
        <Fragment key={word}>
          <span className={css.item}>{word}</span>
          <span className={css.dot} aria-hidden>
            ✦
          </span>
        </Fragment>
      ))}
    </Marquee>
  );
}
