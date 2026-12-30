// npm 에 내는 패키지 목록 — Release 워크플로와 release-* · check-package 스크립트가 함께 쓴다.
//   tagPrefix: git 태그 앞부분. interactions 는 처음부터 v<버전> 이라 그대로 두고, 나머지는 이름을 붙인다
//   latest: GitHub Release 의 "Latest" 표시를 가져갈 패키지 (저장소의 대표 패키지 하나)
//   watch: 이 경로가 마지막 태그 뒤로 바뀌었을 때만 canary 를 낸다 (패키지 폴더 + 빌드에 쓰이는 공유 파일)
const SHARED = [
  "scripts/vite-lib-plugins.mjs",
  "scripts/dts-extensions.mjs",
  "pnpm-workspace.yaml",
];

export const PACKAGES = [
  {
    name: "@99mini/interactions",
    short: "interactions",
    dir: "packages/interactions",
    tagPrefix: "v",
    latest: true,
    watch: ["packages/interactions", ...SHARED],
  },
  {
    name: "@99mini/admin-ui",
    short: "admin-ui",
    dir: "packages/admin-ui",
    tagPrefix: "admin-ui-v",
    latest: false,
    watch: ["packages/admin-ui", ...SHARED],
  },
];

/** 이름(@99mini/x) 이나 짧은 이름(x)으로 찾는다 */
export function findPackage(name) {
  const pkg = PACKAGES.find((p) => p.name === name || p.short === name);
  if (!pkg) throw new Error(`모르는 패키지: ${name} (${PACKAGES.map((p) => p.short).join(", ")})`);
  return pkg;
}
