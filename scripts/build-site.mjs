// 사용법: pnpm build:site [출력 폴더]   (기본 site/)
// 공개 사이트(GitHub Pages)를 한 폴더로 모은다.
//   /            갤러리
//   /landings/<name>/  랜딩
//   /storybook/  Storybook
//   /admin/      관리자 데모 (@99mini/admin-ui 로 만든 대시보드)
// SITE_BASE 로 사이트가 놓일 하위 경로를 정한다 (기본 /awesome-landing/ — github.io/awesome-landing).
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(new URL("..", import.meta.url).pathname);
const out = resolve(root, process.argv[2] ?? "site");
const base = (process.env.SITE_BASE ?? "/awesome-landing/").replace(/\/?$/, "/");
const run = (args, env = {}) =>
  execFileSync("pnpm", args, { cwd: root, stdio: "inherit", env: { ...process.env, ...env } });

const env = {
  GALLERY_BASE: base,
  VITE_GALLERY_URL: base,
  VITE_LANDINGS_URL: `${base}landings`,
};
run(["--filter", "@awesome/gallery", "build"], env);
const landings = readdirSync(join(root, "landings")).filter((n) =>
  existsSync(join(root, "landings", n, "package.json")),
);
for (const name of landings) run(["--filter", `./landings/${name}`, "build"], env);
run(["--filter", "@awesome/storybook", "build"]);
run(["--filter", "@awesome/admin-demo", "build"]);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, "apps/gallery/dist"), out, { recursive: true });
// 주소를 직접 열어도(새로고침) 갤러리가 뜨게
cpSync(join(out, "index.html"), join(out, "404.html"));
for (const name of landings)
  cpSync(join(root, "landings", name, "dist"), join(out, "landings", name), { recursive: true });
cpSync(join(root, "apps/storybook/dist"), join(out, "storybook"), { recursive: true });
cpSync(join(root, "apps/admin-demo/dist"), join(out, "admin"), { recursive: true });
console.log(`✔ site → ${out} (base ${base}, landings: ${landings.join(", ")})`);
