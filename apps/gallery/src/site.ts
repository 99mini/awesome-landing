import type { LandingMeta } from "./landings.ts";

/**
 * 공개 사이트(GitHub Pages)에서는 VITE_LANDINGS_URL 아래에 랜딩이 놓인다 (`/awesome-landing/landings/<name>/`).
 * 로컬에서는 `pnpm dev:all` 로 띄운 각 dev 서버.
 */
export const landingUrl = (landing: LandingMeta) => {
  const base = import.meta.env.VITE_LANDINGS_URL as string | undefined;
  return base ? `${base.replace(/\/$/, "")}/${landing.name}/` : `http://localhost:${landing.port}`;
};
