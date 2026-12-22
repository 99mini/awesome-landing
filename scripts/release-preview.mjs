// 사용법: node scripts/release-preview.mjs [지금 main 의 버전]   (Release preview 워크플로가 부른다)
// PR 에 든 changeset 으로, 병합되면 무엇이 나갈지 마크다운으로 stdout 에 쓴다 (PR 댓글이 된다).
// 버전 계산은 병합 뒤 main 에서 한다(release.yml) — 이것은 미리보기일 뿐 아무것도 고치지 않는다.
import { readFileSync } from "node:fs";
import { nextVersion, pendingChangesets } from "./release-bump.mjs";

const current =
  process.argv[2] ?? JSON.parse(readFileSync("packages/interactions/package.json", "utf8")).version;
const changesets = pendingChangesets();
const lines = ["<!-- release-preview -->", "### @99mini/interactions"];

if (changesets.length === 0) {
  lines.push(
    "",
    "changeset 이 없다 — `packages/interactions` 를 바꿨으면 병합 뒤 canary 로 나간다.",
    "사용자에게 보이는 변경이면 `pnpm changeset` 으로 하나 더한다.",
  );
} else {
  const next = nextVersion(current, changesets);
  lines.push(
    "",
    `병합되면 **${next}** 이 나간다 (지금 main ${current}). version 과 CHANGELOG 는 병합 뒤 main 에서 만든다.`,
    "",
    "| changeset | 단계 |",
    "| --- | --- |",
    ...changesets.map((c) => `| \`.changeset/${c.file}\` | ${c.level} |`),
    "",
    "먼저 병합되는 다른 PR 이 있으면 그 다음 버전이 된다.",
  );
}

console.log(lines.join("\n"));
