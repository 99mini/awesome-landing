import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * 바깥 프로젝트처럼 쓴다 — vanilla-extract 플러그인 없이, 미리 빌드된 @99mini/interactions · @99mini/admin-ui(dist)를 가져온다.
 * (source 조건을 넣지 않으므로 package.json exports 의 default → dist 로 풀린다)
 * 페이지 둘: index.html(interactions), admin.html(admin-ui)
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: { input: { index: "index.html", admin: "admin.html" } },
  },
  server: { port: 5400 },
});
