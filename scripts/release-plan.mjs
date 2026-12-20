// 사용법: node scripts/release-plan.mjs   (Release 워크플로가 부른다)
// 이번 main 커밋을 정식으로 낼지 canary 로 낼지 정해 GITHUB_OUTPUT(없으면 stdout)에 적는다.
//   정식: packages/interactions 의 버전에 해당하는 git 태그 v<버전> 이 아직 없을 때
//         (버전을 올린 PR 이 병합된 직후. npm 에는 이미 있어도 — 이전 실행이 Release 만 만들지 못한 경우 — 이어서 마친다)
//   canary: 그 태그가 이미 있을 때. npm 버전은 <다음 버전>-canary.<커밋 8자리>, git 태그는 v<다음 버전>-<커밋 8자리>
//           다음 버전은 main 에 쌓인 changeset 중 가장 큰 단계로 정한다 (없거나 patch 뿐이면 다음 패치)
//           — canary 가 다음에 나갈 정식을 가리키고, 이미 나간 정식보다 낮은 버전이 되지 않게
import { execFileSync } from "node:child_process";
import { appendFileSync, readdirSync, readFileSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const pkg = JSON.parse(readFileSync("packages/interactions/package.json", "utf8"));
const sha = process.env.GITHUB_SHA ?? git("rev-parse", "HEAD");

const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(pkg.version);
if (!match) throw new Error(`정식 버전 형식이 아니다: ${pkg.version}`);
const [major, minor, patch] = match.slice(1).map(Number);

// changeset 머리말의 `"@99mini/interactions": minor` 줄만 본다 (git 이력이 필요 없다 — CI 는 얕게 체크아웃한다)
const levels = ["patch", "minor", "major"];
const pending = readdirSync(".changeset")
  .filter((f) => f.endsWith(".md") && f !== "README.md")
  .flatMap((f) => {
    const front = /^---\n([\s\S]*?)\n---/.exec(readFileSync(`.changeset/${f}`, "utf8"))?.[1] ?? "";
    const line = front.split("\n").find((l) => /^\s*["']?@99mini\/interactions["']?\s*:/.test(l));
    const level = line?.split(":").at(-1)?.trim();
    if (line && !levels.includes(level))
      throw new Error(`.changeset/${f}: 알 수 없는 단계 ${level}`);
    return level ? [levels.indexOf(level)] : [];
  });
const bump = Math.max(0, ...pending);

const tagged = git("ls-remote", "--tags", "origin", `refs/tags/v${pkg.version}`) !== "";
// semver 의 0.x 도 changesets 와 같이 계산한다 (0.x 의 minor 는 0.(x+1).0)
const next = [`${major}.${minor}.${patch + 1}`, `${major}.${minor + 1}.0`, `${major + 1}.0.0`][
  bump
];
const short = sha.slice(0, 8);
// semver 는 숫자로만 된 식별자가 0 으로 시작하는 것을 막는다 — 그런 해시(드물다)는 npm 버전에서만 g 를 붙인다
const id = /^0\d*$/.test(short) ? `g${short}` : short;
const version = tagged ? `${next}-canary.${id}` : pkg.version;
const gitTag = tagged ? `v${next}-${short}` : `v${pkg.version}`;

const registry = `https://registry.npmjs.org/${pkg.name.replace("/", "%2f")}/${version}`;
const status = (await fetch(registry)).status;
if (status !== 200 && status !== 404) throw new Error(`npm 조회 실패 (HTTP ${status})`);

const plan = {
  kind: tagged ? "canary" : "stable",
  version,
  tag: tagged ? "canary" : "latest",
  gitTag,
  // 이미 npm 에 있으면 올리지 않는다 (같은 버전은 다시 올릴 수 없다)
  publish: status === 404 ? "true" : "false",
};
const lines = Object.entries(plan).map(([k, v]) => `${k}=${v}`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join("\n")}\n`);
console.log(lines.join("  "));
