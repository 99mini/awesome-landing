// 사용법: node scripts/release-plan.mjs   (Release 워크플로가 부른다)
// 이번 main 커밋을 정식으로 낼지 canary 로 낼지 정해 GITHUB_OUTPUT(없으면 stdout)에 적는다.
//   정식: packages/interactions 의 버전에 해당하는 git 태그 v<버전> 이 아직 없을 때
//         (버전을 올린 PR 이 병합된 직후. npm 에는 이미 있어도 — 이전 실행이 Release 만 만들지 못한 경우 — 이어서 마친다)
//   canary: 그 태그가 이미 있을 때. 버전은 <다음 패치>-canary.<커밋 시각>.g<커밋 8자리>
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const pkg = JSON.parse(readFileSync("packages/interactions/package.json", "utf8"));
const sha = process.env.GITHUB_SHA ?? git("rev-parse", "HEAD");

const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(pkg.version);
if (!match) throw new Error(`정식 버전 형식이 아니다: ${pkg.version}`);
const [, major, minor, patch] = match;

const tagged = git("ls-remote", "--tags", "origin", `refs/tags/v${pkg.version}`) !== "";
const time = new Date(Number(git("show", "-s", "--format=%ct", sha)) * 1000);
const stamp = time.toISOString().slice(2, 19).replace(/\D/g, "");
const version = tagged
  ? `${major}.${minor}.${Number(patch) + 1}-canary.${stamp}.g${sha.slice(0, 8)}`
  : pkg.version;

const registry = `https://registry.npmjs.org/${pkg.name.replace("/", "%2f")}/${version}`;
const status = (await fetch(registry)).status;
if (status !== 200 && status !== 404) throw new Error(`npm 조회 실패 (HTTP ${status})`);

const plan = {
  kind: tagged ? "canary" : "stable",
  version,
  tag: tagged ? "canary" : "latest",
  // 이미 npm 에 있으면 올리지 않는다 (같은 버전은 다시 올릴 수 없다)
  publish: status === 404 ? "true" : "false",
};
const lines = Object.entries(plan).map(([k, v]) => `${k}=${v}`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join("\n")}\n`);
console.log(lines.join("  "));
