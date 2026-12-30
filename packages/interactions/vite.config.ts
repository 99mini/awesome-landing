import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { clientEntries, cssLayer } from "../../scripts/vite-lib-plugins.mjs";

/**
 * 패키지 빌드 — 쓰는 쪽은 vanilla-extract 플러그인 없이 JS 와 CSS 파일 하나만 가져다 쓴다.
 * 이 저장소의 앱은 `source` 조건으로 소스를 그대로 쓴다 (package.json exports 참고).
 */
export default defineConfig({
  plugins: [react(), vanillaExtractPlugin(), cssLayer("awesome"), clientEntries()],
  build: {
    lib: {
      entry: { index: "src/index.ts", motion: "src/motion/motion-provider.tsx" },
      formats: ["es"],
      cssFileName: "style",
    },
    cssCodeSplit: false,
    // 소스맵은 소스 전체를 담는다 — 저장소가 비공개인 동안은 배포물에 넣지 않는다
    sourcemap: false,
    rolldownOptions: {
      // 쓰는 쪽이 가진 것은 묶지 않는다
      external: [/^react($|\/)/, /^react-dom($|\/)/, /^motion($|\/)/, /^@vanilla-extract\/dynamic/],
    },
  },
});
