// 사용법: node scripts/release-plan.mjs [패키지...]   (release-publish 가 plan() 을 쓴다. 직접 부르면 계획만 출력)
// 이번 main 커밋에서 패키지마다 무엇을 낼지 정한다.
//   stable: 패키지 버전에 해당하는 git 태그 <tagPrefix><버전> 이 아직 없을 때
//           (앞 단계가 changeset 으로 version 을 올린 직후. npm 에는 이미 있어도 — 이전 실행이 Release 만 만들지 못한 경우 — 이어서 마친다)
//   first:  stable 인데 npm 에 패키지가 아직 없을 때. Trusted Publisher(OIDC)는 있는 패키지에만 설정되므로 첫 버전은 손으로 낸다
//           (README 의 npm 배포). 낸 뒤 워크플로를 다시 돌리면 태그 · GitHub Release 를 이어서 만든다
//   canary: 그 태그가 이미 있고, 마지막 태그 뒤로 패키지(watch 경로)가 바뀌었을 때.
//           npm 버전은 <다음 버전>-canary.<커밋 8자리>, git 태그는 <tagPrefix><다음 버전>-<커밋 8자리>
//           다음 버전은 남은 changeset 중 가장 큰 단계로 정한다 (없거나 patch 뿐이면 다음 패치)
//   none:   낼 것이 없다 (아직 0.0.0 이거나, 바뀌지 않았다)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { nextVersion, pendingChangesets } from "./release-bump.mjs";
import { PACKAGES, findPackage } from "./release-packages.mjs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: "pipe" }).trim();

/** git 이 0 으로 끝나면 true (diff --quiet 처럼 결과를 종료 코드로 주는 명령) */
function gitOk(...args) {
  try {
    git(...args);
    return true;
  } catch {
    return false;
  }
}

async function npmStatus(path) {
  const status = (await fetch(`https://registry.npmjs.org/${path}`)).status;
  if (status !== 200 && status !== 404) throw new Error(`npm 조회 실패 (HTTP ${status})`);
  return status;
}

export async function plan(pkg) {
  const { name, version: current } = JSON.parse(readFileSync(`${pkg.dir}/package.json`, "utf8"));
  // GITHUB_SHA 가 아니라 HEAD — 앞 단계가 main 에 version 커밋을 더했으면 그 커밋이다
  const sha = git("rev-parse", "HEAD");
  const none = (reason) => ({ kind: "none", reason, sha, publish: false });
  if (current === "0.0.0") return none("아직 첫 버전 전 (changeset 으로 첫 버전을 정한다)");

  const tagged =
    git("ls-remote", "--tags", "origin", `refs/tags/${pkg.tagPrefix}${current}`) !== "";
  if (tagged) {
    // 가장 가까운 이 패키지의 태그(정식이든 canary 든) 뒤로 바뀐 것이 없으면 내지 않는다
    let last;
    try {
      last = git("describe", "--tags", "--abbrev=0", "--match", `${pkg.tagPrefix}[0-9]*`, "HEAD");
    } catch {
      last = undefined;
    }
    if (last && gitOk("diff", "--quiet", last, "HEAD", "--", ...pkg.watch))
      return none(`${last} 뒤로 바뀐 것이 없다`);
  }

  const next = nextVersion(current, pendingChangesets(name));
  const short = sha.slice(0, 8);
  // semver 는 숫자로만 된 식별자가 0 으로 시작하는 것을 막는다 — 그런 해시(드물다)는 npm 버전에서만 g 를 붙인다
  const id = /^0\d*$/.test(short) ? `g${short}` : short;
  const version = tagged ? `${next}-canary.${id}` : current;
  const encoded = name.replace("/", "%2f");
  const exists = (await npmStatus(encoded)) === 200;
  const published = exists && (await npmStatus(`${encoded}/${version}`)) === 200;

  return {
    kind: tagged ? "canary" : exists ? "stable" : "first",
    version,
    tag: tagged ? "canary" : "latest",
    gitTag: tagged ? `${pkg.tagPrefix}${next}-${short}` : `${pkg.tagPrefix}${current}`,
    sha,
    // 이미 npm 에 있으면 올리지 않는다 (같은 버전은 다시 올릴 수 없다)
    publish: exists && !published,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const names = process.argv.slice(2);
  const pkgs = names.length > 0 ? names.map(findPackage) : PACKAGES;
  const plans = await Promise.all(pkgs.map(plan));
  for (const [i, pkg] of pkgs.entries()) console.log(pkg.short, JSON.stringify(plans[i]));
}
