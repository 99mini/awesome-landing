// 사용법: node scripts/release-preview.mjs [기준 브랜치]   (Release preview 워크플로가 부른다)
// PR 에 든 changeset 으로, 병합되면 패키지마다 무엇이 나갈지 마크다운으로 stdout 에 쓴다 (PR 댓글이 된다).
// 지금 버전은 기준 브랜치(origin/<기준>)의 것 — 없으면(새 패키지) 작업 트리의 것.
// 버전 계산은 병합 뒤 main 에서 한다(release.yml) — 이것은 미리보기일 뿐 아무것도 고치지 않는다.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { nextVersion, pendingChangesets } from "./release-bump.mjs";
import { PACKAGES } from "./release-packages.mjs";

const base = process.argv[2];
const currentVersion = (pkg) => {
  const path = `${pkg.dir}/package.json`;
  let text;
  try {
    text = base
      ? execFileSync("git", ["show", `origin/${base}:${path}`], { encoding: "utf8", stdio: "pipe" })
      : readFileSync(path, "utf8");
  } catch {
    text = readFileSync(path, "utf8");
  }
  return JSON.parse(text).version;
};

const lines = ["<!-- release-preview -->"];
for (const pkg of PACKAGES) {
  const current = currentVersion(pkg);
  const changesets = pendingChangesets(pkg.name);
  lines.push("", `### ${pkg.name}`, "");
  if (changesets.length === 0) {
    lines.push(
      `changeset 이 없다 — \`${pkg.dir}\` 를 바꿨으면 병합 뒤 canary 로 나간다` +
        (current === "0.0.0" ? " (첫 버전 전이라 canary 도 없다)." : "."),
    );
    continue;
  }
  const next = nextVersion(current, changesets);
  lines.push(
    `병합되면 **${next}** 이 나간다 (지금 main ${current}). version 과 CHANGELOG 는 병합 뒤 main 에서 만든다.`,
    "",
    "| changeset | 단계 |",
    "| --- | --- |",
    ...changesets.map((c) => `| \`.changeset/${c.file}\` | ${c.level} |`),
  );
  if (current === "0.0.0")
    lines.push(
      "",
      "npm 에 처음 나가는 패키지다 — Release 는 version 만 만들고 멈춘다. 첫 버전은 손으로 내고(README 의 npm 배포) 워크플로를 다시 돌린다.",
    );
}
lines.push(
  "",
  "먼저 병합되는 다른 PR 이 있으면 그 다음 버전이 된다. interactions 가 minor·major 로 오르면 admin-ui 도 patch 로 함께 오른다(의존 범위).",
);
console.log(lines.join("\n"));
