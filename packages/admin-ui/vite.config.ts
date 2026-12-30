import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { clientEntries, cssLayer } from "../../scripts/vite-lib-plugins.mjs";

/**
 * 패키지 빌드 — interactions 와 같은 방식 (JS 와 CSS 파일 하나, `@layer awesome`).
 * 차트·흐름도는 하위 경로 진입점이라 base 만 가져오면 그 코드가 따라오지 않는다.
 * 이 저장소의 앱은 `source` 조건으로 소스를 그대로 쓴다 (package.json exports 참고).
 */
export default defineConfig({
  plugins: [react(), vanillaExtractPlugin(), cssLayer("awesome"), clientEntries()],
  build: {
    lib: {
      entry: { index: "src/index.ts", charts: "src/charts/index.ts", flow: "src/flow/index.ts" },
      formats: ["es"],
      cssFileName: "style",
    },
    cssCodeSplit: false,
    sourcemap: false,
    rolldownOptions: {
      // 쓰는 쪽이 가진 것은 묶지 않는다 — interactions 는 의존성으로 따로 설치되고 CSS 도 따로 가져온다
      external: [
        /^react($|\/)/,
        /^react-dom($|\/)/,
        /^motion($|\/)/,
        /^@vanilla-extract\/dynamic/,
        /^@99mini\/interactions($|\/)/,
      ],
    },
  },
});
