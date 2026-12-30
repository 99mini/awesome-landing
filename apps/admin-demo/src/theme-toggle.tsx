import { useState } from "react";
import * as css from "./app.css";

type Theme = "system" | "light" | "dark";

// 갤러리와 같은 키 — 같은 사이트(GitHub Pages)에서 고른 테마를 함께 쓴다
const KEY = "al-theme";
const ORDER: Theme[] = ["system", "light", "dark"];
const LABEL: Record<Theme, string> = { system: "System", light: "Light", dark: "Dark" };

function stored(): Theme {
  try {
    const value = localStorage.getItem(KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

export function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
  try {
    if (theme === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    // 저장은 편의 기능 — 실패해도 이번 방문에는 적용된다
  }
}

/** 시스템 → 라이트 → 다크 순서로 바꾼다 (첫 화면은 index.html 의 스크립트가 먼저 적용) */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(stored);
  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length] ?? "system";
  return (
    <button
      type="button"
      className={css.button}
      aria-label={`Theme: ${LABEL[theme]}. Switch to ${LABEL[next]}`}
      onClick={() => {
        apply(next);
        setTheme(next);
      }}
    >
      {LABEL[theme]}
    </button>
  );
}
