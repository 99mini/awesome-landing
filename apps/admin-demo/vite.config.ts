import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import react from "@vitejs/plugin-react";
import { defaultClientConditions, defineConfig } from "vite";

export default defineConfig({
  // 워크스페이스 패키지는 빌드 결과(dist)가 아니라 소스를 쓴다 (@99mini/admin-ui 의 exports 참고)
  resolve: { conditions: ["source", ...defaultClientConditions] },
  plugins: [react(), vanillaExtractPlugin()],
  // 공개 사이트에서는 /awesome-landing/admin/ 에 놓인다 — 상대 경로라 어디에 두어도 된다 (화면 이동은 # 주소)
  base: "./",
  server: { port: 5190, strictPort: true },
});
