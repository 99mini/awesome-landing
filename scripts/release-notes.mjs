// 사용법: node scripts/release-notes.mjs <패키지> <버전>
// 그 패키지의 CHANGELOG.md 에서 그 버전의 항목만 꺼내 출력한다 (GitHub Release 본문)
import { readFileSync } from "node:fs";
import { findPackage } from "./release-packages.mjs";

const [name, version] = process.argv.slice(2);
const text = readFileSync(`${findPackage(name).dir}/CHANGELOG.md`, "utf8");
const start = text.indexOf(`\n## ${version}\n`);
if (start < 0) throw new Error(`CHANGELOG.md 에 ${version} 항목이 없다`);
const body = text.slice(start + `\n## ${version}\n`.length);
const end = body.search(/\n## \d/);
console.log((end < 0 ? body : body.slice(0, end)).trim());
