// 사용법: node ../../scripts/dts-extensions.mjs [dist/types]   (패키지의 build 가 tsc 다음에 부른다)
// 소스는 확장자 없이 import 한다(moduleResolution: bundler). tsc 는 .d.ts 에도 그 경로를 그대로 쓰는데,
// moduleResolution 이 node16/nodenext 인 사용자는 ESM 상대 경로에 확장자가 없으면 타입을 찾지 못해
// 조용히 any 가 된다. 그래서 .d.ts 의 상대 경로마다 실제 파일을 찾아 `.js` 를 붙인다.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const root = resolve(process.argv[2] ?? "dist/types");
const specifier = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.{1,2}\/[^"']+)\2/g;
const problems = [];

for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith(".d.ts")) continue;
  const file = join(entry.parentPath, entry.name);
  const code = readFileSync(file, "utf8");
  const next = code.replace(specifier, (match, pre, quote, path) => {
    if (path.endsWith(".js")) return match;
    const base = resolve(dirname(file), path);
    if (existsSync(`${base}.d.ts`)) return `${pre}${quote}${path}.js${quote}`;
    if (existsSync(join(base, "index.d.ts"))) return `${pre}${quote}${path}/index.js${quote}`;
    problems.push(`${file}: "${path}" 에 맞는 .d.ts 가 없다`);
    return match;
  });
  if (next !== code) writeFileSync(file, next);
}

for (const problem of problems) console.error(`✘ ${problem}`);
if (problems.length > 0) process.exit(1);
