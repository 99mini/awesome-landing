# awesome-landing

**데모:** [갤러리](https://99mini.github.io/awesome-landing/) · [Storybook](https://99mini.github.io/awesome-landing/storybook/) · [관리자 데모](https://99mini.github.io/awesome-landing/admin/) · 랜딩 [Aurora](https://99mini.github.io/awesome-landing/landings/aurora/), [Editorial](https://99mini.github.io/awesome-landing/landings/editorial/), [Index](https://99mini.github.io/awesome-landing/landings/index/), [Ochre](https://99mini.github.io/awesome-landing/landings/ochre/)  
**npm:** [`@99mini/interactions`](https://www.npmjs.com/package/@99mini/interactions), [`@99mini/admin-ui`](https://www.npmjs.com/package/@99mini/admin-ui)

멋진 랜딩 페이지 예제와 재사용 가능한 UX 인터랙션 모음.

**Stack** — React 19 · TypeScript 7 · Vite 8 (Rolldown/Oxc) · Motion (Framer Motion) · vanilla-extract · oxlint · oxfmt · pnpm workspace · mise

## 시작하기

```sh
mise install        # node 24, pnpm 12 (mise.toml)
pnpm install
pnpm dev            # 갤러리 → http://localhost:5173
pnpm dev:all        # 갤러리 + 모든 랜딩 동시 실행
```

## 구조

```
.
├─ apps/
│  └─ gallery/              # 허브: 랜딩 목록 + 인터랙션 데모 뷰어 (:5173)
├─ landings/                # 랜딩 예제 — 각각 독립된 Vite 앱
│  └─ aurora/               #   landing.json(메타·포트) 으로 갤러리에 자동 노출 (:5200~)
├─ apps/admin-demo/         # 관리자 데모 — @99mini/admin-ui 로 만든 대시보드 (Pages 의 /admin/, :5190)
├─ packages/
│  ├─ theme/                # @awesome/theme — 디자인 토큰(--al-*) + 공통 reset
│  ├─ admin-ui/             # @99mini/admin-ui — 관리자 대시보드 부품 (#60)
│  └─ interactions/         # @99mini/interactions — 재사용 인터랙션 컴포넌트
│     └─ src/<slug>/
│        ├─ <slug>.tsx      #   실제 구현 (index.ts 에서 export)
│        └─ demo.tsx        #   meta + 데모 → 갤러리에 자동 등록
├─ examples/tailwind/       # 바깥 프로젝트처럼 빌드된 패키지를 Tailwind v4 로 쓰는 예제 (:5400, E2E 대상)
├─ templates/landing/       # new:landing 이 복사하는 템플릿
├─ scripts/new-landing.mjs
├─ pnpm-workspace.yaml      # workspace + catalog(공통 버전)
├─ tsconfig.base.json
├─ .oxlintrc.json / .oxfmtrc.json
└─ mise.toml
```

## 추가하기

**랜딩** — `pnpm new:landing neon-saas "Neon SaaS"` → `pnpm install` → `landing.json` 설명/태그 수정.

**인터랙션** — `packages/interactions/src/<slug>/` 에 컴포넌트와 `demo.tsx`(`meta` + default export)를 만들고, `src/index.ts` 에 export 추가. 갤러리(`/?interaction=<slug>`)에 자동 노출. 계속 직접 조작하는 인터랙션(hover·pointer)은 `meta.replayable: false`. 조절 가능한 숫자 props 는 `meta.controls` 에 정의하면 모달에 슬라이더가 생기고 데모에 props 로 전달된다. 모달에서 폴더의 소스(컴포넌트·스타일·데모)를 보고 복사할 수 있다.

## 다른 앱에서 쓰기 (Tailwind v4 포함)

`@99mini/interactions` 는 JS · 타입 · CSS 파일 하나로 빌드된다 (`pnpm --filter @99mini/interactions build` → `dist/`).
쓰는 쪽은 vanilla-extract 플러그인이 필요 없다 — `motion`·`react` 만 있으면 된다.

```tsx
import { MotionProvider } from "@99mini/interactions/motion";
import { CommandPalette } from "@99mini/interactions";

root.render(
  <MotionProvider>
    <App />
  </MotionProvider>,
);
```

CSS 는 `@layer awesome` 안에 있어서, 쓰는 쪽의 클래스가 우선순위와 상관없이 덮어쓴다. 모양은 `className`·`panelClassName` 등으로 준다.

```css
/* Tailwind v4 — 반드시 layer(components) 로. 그래야 utilities 가 이긴다 */
@import "tailwindcss";
@import "@99mini/interactions/style.css" layer(components);
```

```css
/* 레이어를 쓰지 않는 일반 CSS — 그냥 가져오면 된다 (레이어 밖의 CSS 가 언제나 이긴다) */
@import "@99mini/interactions/style.css";
```

Tailwind 에서 `layer(...)` 없이 가져오면 `awesome` 레이어가 utilities 뒤에 선언되어 패키지 스타일이 이긴다 — `examples/tailwind` 와
`e2e/tests/tailwind.spec.ts` 가 이것을 확인한다.

## npm 배포 (`@99mini/interactions`, `@99mini/admin-ui`)

두 패키지는 같은 방식으로 나간다. 목록은 `scripts/release-packages.mjs` 하나에 있다.

배포물은 빌드 결과(JS · 타입 · CSS)와 README · LICENSE · CHANGELOG 뿐이다. 레지스트리·데모·소스 경로는 저장소 안에서만 쓰이고
(`publishConfig.exports` 가 지운다), 개발용 항목은 `.pnpmfile.mjs` 가 뺀다. `pnpm check:package` 가 tarball 을 만들어 확인한다 (CI).

변경 기록은 [changesets](https://changesets.dev) 로 남긴다. 패키지 사용자에게 보이는 변경(export · props · CSS 변수 · 동작 · 타입)이 있는 PR 은
`pnpm changeset` 으로 `.changeset/*.md` 를 하나 더한다 (올릴 단계 patch / minor / major 와 영어 설명 — CHANGELOG 에 그대로 실린다).
version 과 `CHANGELOG.md` 는 직접 고치지 않는다.

단계는 semver 를 따른다. 두 패키지 모두 1.x 다 (admin-ui 2027-01-01, interactions 2027-01-02). 고친 것 patch, 더한 것(새 부품 · 선택 props · 새 `labels` 키 · 새 CSS 변수) minor,
공개 이름 · 타입 · CSS 변수를 지우거나 바꾸는 것, 필수 props 를 더하는 것, 기본 동작을 바꾸는 것은 major 다.
이름을 바꿀 때는 새 이름을 더하고 옛 이름은 `/** @deprecated Use … Removed in <다음 major> */` 로 남겨 minor 로 내고,
패키지 README 의 마이그레이션 표에 적은 뒤 다음 major 에서 지운다 (0.x → 1.0 에서 한 방식).

PR 에는 changeset 만 둔다. `.github/workflows/release-preview.yml` 이 병합되면 나갈 버전을 PR 댓글로 알린다
(같은 댓글을 고쳐 쓴다. changeset 이 없는 PR 에는 달지 않는다).
병합되면 `.github/workflows/release.yml` 이 main 에서 `changeset version` 을 돌려 version · CHANGELOG 커밋
(`chore(release): interactions <버전>, admin-ui <버전>` — 오른 패키지만)을 main 에 더하고 오른 패키지마다 정식으로 낸다.
interactions 가 minor·major 로 오르면 admin-ui 도 의존 범위(`^`)를 맞추려고 patch 로 함께 오른다. 배포는 하나씩 차례로 돌고 버전은 병합된 뒤의 main 에서 정하므로,
여러 PR 에 changeset 이 있어도 서로 충돌하지 않는다 (먼저 병합된 것이 먼저 나간다). 그사이 main 이 앞서가면 version 커밋을
그 위로 옮겨 푸시한다. main 은 ruleset 이 PR 로만 받으므로 이 푸시는 우회 목록에 든 쓰기 배포 키(secret `RELEASE_DEPLOY_KEY`)로 하고,
커밋에 `[skip ci]` 를 붙여 워크플로를 다시 깨우지 않는다. 푸시하지 못하면 아무것도 내지 않고 실패로 끝난다 (고친 뒤 Release 를 다시 돌린다). GitHub Release 본문은 CHANGELOG 의 그 버전에 직전 정식 태그부터 이번 태그까지 병합된 PR 목록과
비교 링크(`v<이전>...v<이번>`)가 붙는다. 저장소의 "Latest" 표시는 interactions 의 Release 만 가져간다.

| 병합한 것                | 배포                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------ |
| changeset 이 든 PR       | 오른 패키지마다 정식: npm `latest`, 태그, GitHub Release (본문은 CHANGELOG 의 그 버전 + PR 목록) |
| 그 밖에 패키지를 바꾼 PR | 바뀐 패키지만 canary: npm `<다음 버전>-canary.<커밋 8자리>` (`npm i <패키지>@canary`), 태그      |

태그는 interactions 가 `v<버전>`(canary `v<다음 버전>-<커밋 8자리>`), admin-ui 가 `admin-ui-v<버전>`(canary `admin-ui-v<다음 버전>-<커밋 8자리>`).
어느 쪽인지는 version 을 올린 뒤 그 태그가 이미 있는지로 정한다(`scripts/release-plan.mjs`). canary 는 다음 패치
(`<지금 버전의 다음 패치>-canary.…` — 이미 나간 정식보다 낮아지지 않게)이고, 그 패키지의 마지막 태그 뒤로 패키지 폴더나
빌드에 쓰이는 공유 파일(`scripts/vite-lib-plugins.mjs` · `scripts/dts-extensions.mjs` · `pnpm-workspace.yaml`)이 바뀌었을 때만 낸다.
실패한 배포는 Actions → Release → Run workflow 로 다시 돌린다(기본은 dry-run). 이미 npm 에 있는 버전은 다시 올리지 않고 태그 · Release 만 이어서 만든다.

토큰은 쓰지 않는다. npmjs.com 의 패키지 Settings → Trusted publishing → GitHub Actions 에 패키지마다 한 번 등록한다:
`99mini` / `awesome-landing` / `release.yml`, Environment 는 비우고 Allowed actions 에서 `npm publish` 를 켠다.

- 등록하고 2일 안에 배포에 성공해야 한다(아니면 만료) — 배포 직전에 등록한다.
- `package.json` 의 `repository.url` 이 이 저장소와 정확히 같아야 한다 (`check:package` 가 확인).
- 배포에 성공하면 Settings → Publishing access 에서 2FA 를 요구하고 토큰을 막는다.

### 새 패키지의 첫 배포

Trusted publishing 은 npm 에 이미 있는 패키지에만 등록할 수 있다. 그래서 첫 버전은 손으로 낸다.

1. 첫 버전 changeset 이 든 PR 을 병합한다. Release 는 version · CHANGELOG 커밋(`chore(release): admin-ui 0.1.0`)만 만들고,
   그 패키지는 "첫 버전은 손으로 낸다" 경고를 남기고 건너뛴다.
2. 그 커밋을 받아 로컬에서 낸다 (npm 로그인 · 2FA 필요):
   ```sh
   git switch main && git pull
   pnpm --filter @99mini/admin-ui pack --pack-destination /tmp
   npm publish /tmp/99mini-admin-ui-0.1.0.tgz --access public
   ```
3. npmjs.com 에서 그 패키지의 Trusted publishing 을 위처럼 등록한다.
4. Actions → Release → Run workflow (dry-run 끔) — 이미 npm 에 있는 0.1.0 은 건너뛰고 태그 `admin-ui-v0.1.0` 과 GitHub Release 를 만든다.
   다음 버전부터는 병합만 하면 워크플로가 낸다.

## 데모 사이트 (GitHub Pages)

main 에 병합되면 `.github/workflows/pages.yml` 이 갤러리 · 랜딩 · Storybook 을 한 사이트로 묶어 올린다 (`pnpm build:site`).
갤러리는 `/`, 랜딩은 `/landings/<name>/`, Storybook 은 `/storybook/`. 링크 주소는 빌드할 때 `VITE_GALLERY_URL` · `VITE_LANDINGS_URL` 로 정하고,
값이 없으면(로컬) 각 dev 서버 주소를 쓴다.

## 스크립트

| 명령                         | 설명                         |
| ---------------------------- | ---------------------------- |
| `pnpm dev` / `pnpm dev:all`  | 갤러리 / 전체 dev 서버       |
| `pnpm build`                 | 전체 빌드                    |
| `pnpm check`                 | fmt:check + lint + typecheck |
| `pnpm fmt` / `pnpm lint:fix` | 포맷 / 린트 자동 수정        |

## 테스트와 CI

```sh
pnpm test:e2e      # Playwright — 앱마다 production 빌드 후 vite preview(4310, 4320~4322)로 띄워 앱 흐름을 검사
pnpm storybook     # Storybook (http://localhost:6006)
pnpm test:stories  # 모든 스토리를 브라우저에서 렌더 + play 함수 + axe 접근성 검사
pnpm stories:gen   # 인터랙션마다 스토리 생성 (registry 의 meta.controls → Storybook 컨트롤)
pnpm test:visual   # 화면 회귀 — 기준 이미지는 CI 컨테이너 것이라 로컬에서는 안정성 확인용
```

로컬은 설치된 Chrome, CI 는 Playwright 의 Chromium 을 쓴다. PR 마다 GitHub Actions 가
`pnpm check` + `pnpm build`, E2E, 화면 회귀, Storybook 테스트, `pnpm audit:design all` 을 돌린다.
화면을 일부러 바꿨다면 PR 에 `update-snapshots` 라벨을 붙인다 — CI 가 기준 이미지를 다시 만들어 커밋하고 라벨을 뗀다.
봇 커밋의 CI 는 승인을 기다리니, 이미지를 확인하고 PR 에서 워크플로 실행을 승인한다 (`.github/workflows/ci.yml`).

## 디자인 품질 (Hallmark)

[Hallmark](https://github.com/Nutlope/hallmark) 스킬을 프로젝트 범위로 쓴다. 본체는 커밋하지 않고 `skills-lock.json` 으로 버전을 고정한다.

```sh
pnpm skills:install                 # .claude/skills/hallmark 복원
pnpm audit:design editorial         # 빌드 → vite preview(5320~) → sloplint 정적 + 렌더
pnpm audit:design gallery           # 갤러리는 --scope app
pnpm audit:design all
# 렌더 검사(대비·접힘·겹침)에는 puppeteer-core 가 필요 — 전역 설치 대신
HALLMARK_PUPPETEER=<puppeteer-core 설치 폴더> pnpm audit:design all
```

빌드된 `dist/assets/*.css` 를 함께 검사하므로 VE 스타일의 `:focus-visible`·`:active`(26a/26b)도 실제로 판정된다.
`.css.ts` 에 쓴 `/* Hallmark · ... */` 스탬프·waive·dismissed 주석은 빌드된 CSS 맨 앞으로 옮겨서 검사한다. FAIL 이 있으면 exit 1.

Claude Code 에서는 `/hallmark audit <path>`, 새 페이지는 `/hallmark custom ...` 으로 방향을 잡고 구현은 이 레포 구조(React + VE + Motion)로 옮긴다. 지켜야 할 기준은 CLAUDE.md 의 "디자인 기준".

## 규칙

- 의존성 버전은 `pnpm-workspace.yaml` 의 `catalog` 에서만 관리하고 각 패키지에선 `"catalog:"` 로 참조.
- 애니메이션은 `motion/react` 사용, `useReduceMotion`(`packages/interactions/src/lib/reduced-motion.ts`) 으로 접근성 대응.
- 컴포넌트는 가벼운 `m.*` 를 쓰고, 애니메이션 기능은 `MotionProvider`(`LazyMotion`)가 첫 화면 뒤에 받는다.
  인터랙션을 쓰는 앱은 루트를 한 번 감싼다:

  ```tsx
  import { MotionProvider } from "@99mini/interactions/motion";
  root.render(
    <MotionProvider>
      <App />
    </MotionProvider>,
  );
  ```

- 스타일은 vanilla-extract(`*.css.ts`)로 컴포넌트 옆에 둔다. 전역 `.css` 파일·string className 은 쓰지 않는다.
  - 색·반경·폰트·이징은 `@awesome/theme` 의 `vars` 토큰 사용 (CSS 변수 `--al-*`, 외부에서 덮어쓰기 가능).
  - 인터랙션 컴포넌트는 구조 스타일만 갖고, 겉모습은 `className` 과 CSS 변수로 열어 둔다. 테마에 의존하지 않는다.
  - Motion 의 motion value(x, y, rotate 등)와 Motion 레이아웃 애니메이션이 보정하는 `borderRadius` 는 inline `style` 로 둔다.
- 워크스페이스 패키지는 빌드 없이 TS 소스를 직접 export (Vite 가 처리).

## 라이선스

[MIT](LICENSE)
