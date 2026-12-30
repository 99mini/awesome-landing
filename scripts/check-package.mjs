// 사용법: pnpm check:package [패키지 이름...]   (기본: 빌드되는 패키지 전부)
// npm 에 올라갈 tarball 을 실제로 만들어, 공개돼도 되는 것만 들어 있는지 확인한다.
// 아직 private 인 패키지(@99mini/admin)도 같은 검사를 하되, private 과 CHANGELOG 는 공개할 때 본다.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(new URL("..", import.meta.url).pathname);
const PACKAGES = {
  "@99mini/interactions": "packages/interactions",
  "@99mini/admin": "packages/admin",
};
const names = process.argv.slice(2);
for (const name of names) if (!(name in PACKAGES)) throw new Error(`모르는 패키지: ${name}`);
const problems = [];

for (const name of names.length > 0 ? names : Object.keys(PACKAGES)) check(name);

for (const problem of problems) console.error(`✘ ${problem}`);
if (problems.length > 0) process.exit(1);

function check(name) {
  const source = JSON.parse(readFileSync(join(root, PACKAGES[name], "package.json"), "utf8"));
  const unpublished = source.private === true;
  const dir = mkdtempSync(join(tmpdir(), "package-check-"));
  const expect = (ok, message) => ok || problems.push(`${name}: ${message}`);

  try {
    const run = (cmd, args, options) =>
      execFileSync(cmd, args, { cwd: root, encoding: "utf8", stdio: "pipe", ...options });
    run("pnpm", ["--filter", name, "pack", "--pack-destination", dir]);
    const tarball = join(
      dir,
      readdirSync(dir).find((f) => f.endsWith(".tgz")),
    );
    run("tar", ["-xzf", tarball, "-C", dir]);

    const pkg = join(dir, "package");
    const files = readdirSync(pkg, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => join(f.parentPath, f.name).slice(pkg.length + 1));
    const manifest = JSON.parse(readFileSync(join(pkg, "package.json"), "utf8"));

    const required = ["README.md", "LICENSE", "dist/style.css"];
    if (!unpublished) required.push("CHANGELOG.md");
    for (const file of required) expect(files.includes(file), `없음: ${file}`);

    const allowed = /^(package\.json|README\.md|LICENSE|CHANGELOG\.md|dist\/.+\.(js|css|d\.ts))$/;
    for (const file of files) expect(allowed.test(file), `올리면 안 되는 파일: ${file}`);

    const text = JSON.stringify(manifest);
    for (const leak of ["workspace:", "catalog:", "@awesome/"])
      expect(!text.includes(leak), `package.json 에 ${leak} 가 남아 있다`);
    // npm Trusted Publisher 는 이 주소가 저장소와 정확히 같아야 올려 준다
    expect(
      manifest.repository?.url === "git+https://github.com/99mini/awesome-landing.git",
      "repository.url 이 GitHub 저장소와 다르다",
    );
    if (!unpublished) expect(!manifest.private, "private 이라 배포되지 않는다");
    expect(!manifest.devDependencies && !manifest.scripts, "개발용 항목이 남아 있다");

    // exports 가 가리키는 파일이 모두 있고, 저장소 안에서만 쓰는 조건·경로는 없다
    for (const [entry, target] of Object.entries(manifest.exports)) {
      const paths = typeof target === "string" ? { default: target } : target;
      expect(!paths.source, `${entry}: source 조건이 남아 있다`);
      for (const path of Object.values(paths))
        expect(existsSync(join(pkg, path)), `${entry}: ${path} 가 없다`);
    }

    // JS 가 가져오는 패키지는 모두 선언돼 있다
    const declared = { ...manifest.dependencies, ...manifest.peerDependencies };
    // 저장소 안 패키지끼리의 의존성은 버전 범위로 바뀌어 있다
    for (const [dep, range] of Object.entries(manifest.dependencies ?? {}))
      expect(/^[\^~]?\d/.test(range), `dependencies.${dep} 가 버전 범위가 아니다: ${range}`);
    for (const file of files.filter((f) => /\.(js|d\.ts)$/.test(f))) {
      const code = readFileSync(join(pkg, file), "utf8");
      for (const [, specifier] of code.matchAll(/(?:from|import\()\s*"([^".][^"]*)"/g)) {
        const base = specifier
          .split("/")
          .slice(0, specifier.startsWith("@") ? 2 : 1)
          .join("/");
        expect(base in declared, `${file}: ${base} 가 dependencies 에 없다`);
      }
      // .d.ts 의 상대 경로는 `.js` 로 끝나고 실제 .d.ts 를 가리킨다 — 아니면 node16/nodenext 사용자는 타입이 any 가 된다
      if (file.endsWith(".d.ts"))
        for (const [, path] of code.matchAll(/(?:from|import\()\s*"(\.{1,2}\/[^"]*)"/g))
          expect(
            path.endsWith(".js") &&
              existsSync(join(pkg, file, "..", path.replace(/\.js$/, ".d.ts"))),
            `${file}: "${path}" 가 .js 로 끝나는 실제 .d.ts 경로가 아니다`,
          );
      // "use client" 는 서버 컴포넌트 환경에 주는 얇은 파일에만
      if (file.endsWith(".js"))
        expect(
          code.startsWith('"use client"') === file.endsWith(".client.js"),
          `${file}: "use client" 가 ${file.endsWith(".client.js") ? "없다" : "있다"}`,
        );
    }

    // 그 파일이 본체와 같은 것을 내보낸다
    const exported = (path) =>
      [...readFileSync(join(pkg, path), "utf8").matchAll(/export \{([^}]+)\}/g)]
        .flatMap(([, list]) => list.split(",").map((n) => n.trim().split(" as ").at(-1)))
        .toSorted()
        .join();
    for (const [entry, target] of Object.entries(manifest.exports)) {
      if (typeof target === "string" || !target.default.endsWith(".js")) continue;
      expect(target["react-server"], `${entry}: react-server 조건이 없다`);
      if (target["react-server"])
        expect(
          exported(target["react-server"]) === exported(target.default),
          `${entry}: react-server 파일이 본체와 다른 것을 내보낸다`,
        );
    }

    // CHANGELOG 에 이 버전의 항목이 있다
    if (!unpublished) {
      const changelog = readFileSync(join(pkg, "CHANGELOG.md"), "utf8");
      expect(
        changelog.includes(`\n## ${manifest.version}\n`),
        `CHANGELOG.md 에 ${manifest.version} 항목이 없다`,
      );
    }

    if (!problems.some((p) => p.startsWith(`${name}: `)))
      console.log(
        `✔ ${manifest.name}@${manifest.version} (파일 ${files.length}개)${unpublished ? " — private, 공개 전 검사" : ""}`,
      );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
