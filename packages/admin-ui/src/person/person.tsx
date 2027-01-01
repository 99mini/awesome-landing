import { useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./person.css";

export interface PersonProps {
  name: string;
  /** Second line, such as an email address or a role */
  description?: ReactNode;
  /** @deprecated Use `description`, the name other components use. Removed in 1.0 */
  detail?: ReactNode;
  /** Photo; initials show when it is missing or fails to load */
  src?: string;
  /** Avatar size in px (32) */
  size?: number;
  className?: string;
}

/** Initials from the first letters of the first two words ("Grace Kim" → "GK", "Linus" → "L") */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? "")
    .join("")
    .toUpperCase();
}

/**
 * A person as an avatar (photo or initials) beside their name and an optional second line.
 * The avatar is decorative; long text is cut with an ellipsis and kept in `title`.
 */
export function Person({
  name,
  description,
  detail: oldDescription,
  src,
  size = 32,
  className,
}: PersonProps) {
  const detail = description ?? oldDescription;
  // 사진을 못 불러오면 이니셜로 — src 가 바뀌면 다시 시도한다
  const [failed, setFailed] = useState<string | null>(null);
  const showPhoto = src !== undefined && failed !== src;
  return (
    <span className={cx(css.root, className)}>
      <span
        className={css.avatar}
        aria-hidden="true"
        style={{ "--person-size": `${size}px` } as CSSProperties}
      >
        {showPhoto ? (
          <img className={css.photo} src={src} alt="" onError={() => setFailed(src)} />
        ) : (
          initials(name)
        )}
      </span>
      <span className={css.text}>
        <span className={css.name} title={name}>
          {name}
        </span>
        {detail !== undefined && (
          <span className={css.detail} title={typeof detail === "string" ? detail : undefined}>
            {detail}
          </span>
        )}
      </span>
    </span>
  );
}
