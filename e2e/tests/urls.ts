/** vite preview 주소 — playwright.config.ts 의 webServer 포트와 같다 */
export const URLS = {
  gallery: "http://localhost:4310",
  aurora: "http://localhost:4320",
  editorial: "http://localhost:4321",
  index: "http://localhost:4322",
  ochre: "http://localhost:4323",
  tailwind: "http://localhost:4330",
  admin: "http://localhost:4340",
} as const;
