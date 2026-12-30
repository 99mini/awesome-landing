// .changeset/*.md 에 쌓인 패키지별 단계로 다음 버전을 계산한다 (release-plan · release-preview 가 쓴다).
// changeset 머리말의 `"@99mini/interactions": minor` 같은 줄만 본다 (git 이력이 필요 없다 — CI 는 얕게 체크아웃한다)
import { readdirSync, readFileSync } from "node:fs";

export const LEVELS = ["patch", "minor", "major"];

/** [{ file, level }] — 그 패키지(name)를 올리는 changeset 만 */
export function pendingChangesets(name, dir = ".changeset") {
  const key = new RegExp(`^\\s*["']?${name.replace(/[/.]/g, "\\$&")}["']?\\s*:`);
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md") && f !== "README.md")
    .flatMap((f) => {
      const front = /^---\n([\s\S]*?)\n---/.exec(readFileSync(`${dir}/${f}`, "utf8"))?.[1] ?? "";
      const line = front.split("\n").find((l) => key.test(l));
      const level = line
        ?.split(":")
        .at(-1)
        ?.trim()
        .replace(/^["']|["']$/g, "");
      if (line && !LEVELS.includes(level)) throw new Error(`${dir}/${f}: 알 수 없는 단계 ${level}`);
      return level ? [{ file: f, level }] : [];
    });
}

/** 가장 큰 단계(없으면 patch)로 올린 다음 버전. semver 의 0.x 도 changesets 와 같이 (0.x 의 minor 는 0.(x+1).0) */
export function nextVersion(version, changesets) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!match) throw new Error(`정식 버전 형식이 아니다: ${version}`);
  const [major, minor, patch] = match.slice(1).map(Number);
  const bump = Math.max(0, ...changesets.map((c) => LEVELS.indexOf(c.level)));
  return [`${major}.${minor}.${patch + 1}`, `${major}.${minor + 1}.0`, `${major + 1}.0.0`][bump];
}
