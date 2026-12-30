// 사용법: node scripts/release-publish.mjs <패키지> [--dry-run]   (Release 워크플로가 패키지마다 부른다)
// release-plan 의 계획대로 pack → npm publish → (정식) 태그 · GitHub Release / (canary) 태그.
// npm 토큰은 쓰지 않는다 — npm Trusted Publisher(OIDC). --dry-run 은 pack 과 npm publish --dry-run 까지만.
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findPackage } from "./release-packages.mjs";
import { plan } from "./release-plan.mjs";

const pkg = findPackage(process.argv[2]);
const dryRun = process.argv.includes("--dry-run");
const run = (cmd, args, options) =>
  execFileSync(cmd, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
    ...options,
  })?.trim() ?? "";
const summary = (line) => {
  console.log(line);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`);
};

const p = await plan(pkg);
console.log(pkg.short, JSON.stringify(p));

if (p.kind === "none") {
  summary(`### ${pkg.name}: 내지 않는다 — ${p.reason}`);
  process.exit(0);
}
if (p.kind === "first") {
  summary(`### ${pkg.name}: 첫 버전 ${p.version} 은 손으로 낸다`);
  console.log(
    `::warning::${pkg.name} 이 npm 에 아직 없다 — Trusted Publisher 는 있는 패키지에만 설정된다. ` +
      `README 의 "첫 배포" 대로 ${p.version} 을 손으로 낸 뒤 이 워크플로를 다시 돌리면 태그와 GitHub Release 를 만든다`,
  );
  process.exit(0);
}

// canary 는 버전만 바꿔 pack 하고 되돌린다 — 다른 패키지를 pack 할 때 workspace:^ 가 canary 범위로 바뀌지 않게
const out = process.env.RUNNER_TEMP ?? mkdtempSync(join(tmpdir(), "release-"));
const manifest = `${pkg.dir}/package.json`;
const original = readFileSync(manifest, "utf8");
try {
  if (p.kind === "canary")
    run("npm", ["version", p.version, "--no-git-tag-version", "--ignore-scripts"], {
      cwd: pkg.dir,
    });
  run("pnpm", ["--filter", pkg.name, "pack", "--pack-destination", out], { stdio: "inherit" });
} finally {
  writeFileSync(manifest, original);
}
const tarball = join(out, `${pkg.name.slice(1).replace("/", "-")}-${p.version}.tgz`);

if (p.publish) {
  const args = ["publish", tarball, "--access", "public", "--tag", p.tag];
  run("npm", dryRun ? [...args, "--dry-run"] : args, { stdio: "inherit" });
}
summary(`### ${pkg.name}: ${p.kind} ${p.version} (${p.gitTag})`);
summary(`npm publish: ${p.publish}${dryRun ? " (dry-run)" : ""}`);
if (dryRun) process.exit(0);

const repo = process.env.GITHUB_REPOSITORY;
const exists = (ref) => run("git", ["ls-remote", "--tags", "origin", `refs/tags/${ref}`]) !== "";

if (p.kind === "canary") {
  // 이미 있으면(같은 커밋을 다시 돌린 경우) 그대로 둔다
  if (exists(p.gitTag)) console.log(`${p.gitTag} already exists`);
  else
    run("gh", [
      "api",
      `repos/${repo}/git/refs`,
      "-f",
      `ref=refs/tags/${p.gitTag}`,
      "-f",
      `sha=${p.sha}`,
      "--silent",
    ]);
  process.exit(0);
}

// 정식: 본문은 CHANGELOG 의 이 버전 + 직전 정식 태그..이번 태그 사이에 병합된 PR 목록과 비교 링크 (GitHub 이 만든다).
// canary 태그(<prefix><x.y.z>-<커밋>)와 다른 패키지의 태그는 건너뛴다
const notes = join(out, `${pkg.short}-notes.md`);
writeFileSync(notes, run("node", ["scripts/release-notes.mjs", pkg.short, p.version]));
const stable = new RegExp(`^${pkg.tagPrefix.replace(/[.-]/g, "\\$&")}(\\d+)\\.(\\d+)\\.(\\d+)$`);
const previous = run("git", ["ls-remote", "--tags", "--refs", "origin", `${pkg.tagPrefix}*`])
  .split("\n")
  .map((line) => line.split("refs/tags/")[1] ?? "")
  .filter((tag) => stable.test(tag) && tag !== p.gitTag)
  .map((tag) => ({ tag, parts: stable.exec(tag).slice(1).map(Number) }))
  .toSorted((a, b) => a.parts[0] - b.parts[0] || a.parts[1] - b.parts[1] || a.parts[2] - b.parts[2])
  .at(-1)?.tag;
const title = pkg.tagPrefix === "v" ? p.gitTag : `${pkg.short} v${p.version}`;
let released = true;
try {
  run("gh", ["release", "view", p.gitTag, "--json", "tagName"]);
} catch {
  released = false;
}
if (released) console.log(`GitHub Release ${p.gitTag} already exists`);
else
  run("gh", [
    "release",
    "create",
    p.gitTag,
    tarball,
    "--target",
    p.sha,
    "--title",
    title,
    "--notes-file",
    notes,
    "--generate-notes",
    ...(previous ? ["--notes-start-tag", previous] : []),
    // 저장소의 "Latest" 는 대표 패키지 하나만 가져간다
    ...(pkg.latest ? [] : ["--latest=false"]),
  ]);
