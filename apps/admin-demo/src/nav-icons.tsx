// 사이드바 아이콘 — 접힌 사이드바(아이콘 줄)에서 항목을 알아보게. 장식이라 AdminNav 가 aria-hidden 으로 감싼다
const ICON = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export const NAV_ICONS = {
  overview: (
    <svg {...ICON}>
      <path d="M4 13h6V4H4zM14 20h6v-9h-6zM14 8h6V4h-6zM4 20h6v-3H4z" />
    </svg>
  ),
  orders: (
    <svg {...ICON}>
      <path d="M6 3h12l1 4H5z" />
      <path d="M5 7v13h14V7M9 11h6" />
    </svg>
  ),
  calendar: (
    <svg {...ICON}>
      <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" />
    </svg>
  ),
  approvals: (
    <svg {...ICON}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  ),
  settings: (
    <svg {...ICON}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
    </svg>
  ),
};
