// 사용법: node scripts/release-version.mjs   (Release 워크플로가 부른다)
// 쌓인 changeset 을 `changeset version` 으로 version · CHANGELOG 로 바꾸고, 올라간 패키지를
// "interactions 0.8.1, admin-ui 0.1.0" 처럼 stdout 에 쓴다 (version 커밋 제목이 된다). 없으면 아무것도 쓰지 않는다.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { PACKAGES } from "./release-packages.mjs";

const versions = () =>
  PACKAGES.map((p) => JSON.parse(readFileSync(`${p.dir}/package.json`, "utf8")).version);
const before = versions();
execFileSync("pnpm", ["changeset", "version"], { stdio: ["ignore", "ignore", "inherit"] });
const after = versions();
const bumped = PACKAGES.flatMap((p, i) =>
  before[i] === after[i] ? [] : [`${p.short} ${after[i]}`],
);
if (bumped.length > 0) console.log(bumped.join(", "));
