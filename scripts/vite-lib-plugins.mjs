// vite.config 가 확장자를 붙여 가져올 수 있게 .mjs (Vite 의 native 설정 로더 대비)
// 빌드되는 패키지(@99mini/interactions · @99mini/admin-ui)의 vite.config 가 함께 쓰는 플러그인
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * 빌드된 CSS 를 `@layer <name>` 으로 감싼다.
 * 레이어 밖의 CSS 는 레이어 안의 CSS 를 언제나 이긴다 — 그래서 쓰는 쪽의 클래스(일반 CSS·Tailwind 등)가
 * 우선순위와 상관없이 이 패키지의 구조 스타일을 덮어쓸 수 있다.
 * (Tailwind v4 는 `@import "@99mini/interactions/style.css" layer(components);` 로 utilities 보다 앞에 둔다)
 * @param {string} name
 * @returns {import("vite").Plugin}
 */
export function cssLayer(name) {
  return {
    name: "awesome:css-layer",
    // Vite 는 CSS 파일을 자기 generateBundle 에서 만든다 — 파일이 써진 뒤에 감싼다
    writeBundle(options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type !== "asset" || !file.fileName.endsWith(".css")) continue;
        const path = join(options.dir ?? "dist", file.fileName);
        writeFileSync(path, `@layer ${name} {\n${readFileSync(path, "utf8")}\n}\n`);
        // `import ".../style.css"` 의 타입 — CSS 선언이 없는 프로젝트에서도 TypeScript 가 찾게
        writeFileSync(path.replace(/\.css$/, ".d.ts"), "export {};\n");
      }
    },
  };
}

/**
 * 진입점마다 `<이름>.client.js` 를 하나 더 만든다 — `"use client"` 를 붙여 그대로 다시 내보내는 얇은 파일.
 * exports 의 `react-server` 조건(Next.js 같은 서버 컴포넌트 환경)에서만 이것을 준다. 나머지 환경은 지시어 없는
 * 본체를 받아 번들러 경고가 없고, 두 길이 같은 본체를 가리켜 코드가 두 벌 들어가지 않는다.
 * (`export *` 는 클라이언트 경계에서 쓸 수 없어 이름을 하나씩 적는다)
 * @returns {import("vite").Plugin}
 */
export function clientEntries() {
  return {
    name: "awesome:client-entries",
    generateBundle(_, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== "chunk" || !chunk.isEntry) continue;
        this.emitFile({
          type: "asset",
          fileName: chunk.fileName.replace(/\.js$/, ".client.js"),
          source: `"use client";\nexport { ${chunk.exports.join(", ")} } from "./${chunk.fileName}";\n`,
        });
      }
    },
  };
}
