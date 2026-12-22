// 사용법: node scripts/release-plan.mjs   (Release 워크플로가 부른다)
// 이번 main 커밋을 정식으로 낼지 canary 로 낼지 정해 GITHUB_OUTPUT(없으면 stdout)에 적는다.
//   정식: packages/interactions 의 버전에 해당하는 git 태그 v<버전> 이 아직 없을 때
//         (앞 단계가 changeset 으로 version 을 올린 직후. npm 에는 이미 있어도 — 이전 실행이 Release 만 만들지 못한 경우 — 이어서 마친다)
//   canary: 그 태그가 이미 있을 때. npm 버전은 <다음 버전>-canary.<커밋 8자리>, git 태그는 v<다음 버전>-<커밋 8자리>
//           다음 버전은 남은 changeset 중 가장 큰 단계로 정한다 (없거나 patch 뿐이면 다음 패치)
//           — Release 가 changeset 을 바로 version 으로 바꾸므로 보통은 다음 패치. 이미 나간 정식보다 낮아지지 않게
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import { nextVersion, pendingChangesets } from "./release-bump.mjs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const pkg = JSON.parse(readFileSync("packages/interactions/package.json", "utf8"));
// GITHUB_SHA 가 아니라 HEAD — 앞 단계가 main 에 version 커밋을 더했으면 그 커밋이다
const sha = git("rev-parse", "HEAD");

const tagged = git("ls-remote", "--tags", "origin", `refs/tags/v${pkg.version}`) !== "";
const next = nextVersion(pkg.version, pendingChangesets());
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
  sha,
  // 이미 npm 에 있으면 올리지 않는다 (같은 버전은 다시 올릴 수 없다)
  publish: status === 404 ? "true" : "false",
};
const lines = Object.entries(plan).map(([k, v]) => `${k}=${v}`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join("\n")}\n`);
console.log(lines.join("  "));
