# Stage 1 완료 보고서 — Task #83: `rhwp 0.9.2` pin 반영 및 Studio 빌드·검증

GitHub Issue: [#83](https://github.com/postmelee/rhwp-slack/issues/83)
구현계획서: [`task_m010_83_impl.md`](../plans/task_m010_83_impl.md)
Stage: 1

## 단계 목적

업스트림 `edwardkim/rhwp` `v0.9.2`(commit `c5208776a4d6c53eb228ad240a5253f79934eb19`)의 `@rhwp/core`, `@rhwp/editor`, Studio 소스 pin을 반영하고, `0.9.2`에서 드러난 Studio 빌드 실패 2건(vendored AJV 보정 조건 및 `npm/editor/` 계약 모듈 누락)을 수정한 뒤 로컬 전체 검증을 통과한다.

## 산출물

| 파일 | 변경 요약 |
|---|---|
| `package.json`, `package-lock.json` | `@rhwp/core`, `@rhwp/editor`를 `0.9.2` 및 검증된 npm integrity로 고정 |
| `scripts/update-rhwp-release.py` | `npm/editor/`의 비테스트 파일(`password-save-contract.js`, `index.js` 등)을 Studio 허용 소스 목록에 포함 |
| `studio/upstream.json`, `studio/source-files.json` | `v0.9.2` commit 및 확장된 허용 목록 기준 archive SHA-256(`988a9b1df7ddcaa5ad479f02cf925b75de3dc84abae6d478913347dcb44d6773`) 고정 |
| `scripts/prepare-studio.mjs` | `file:../vendor/npm/ajv` 보정 분기를 `0.9.1` 하드코딩 대신 동일 lock 구조(`ajv@8.20.0`, `fast-uri@4.2.2`)를 검증하는 일반 조건으로 변경 |
| `docs/dependencies.md`, `docs/development.md` | 고정 엔진 버전(`0.9.2`), Studio commit/archive SHA-256 및 AJV 보정 설명 갱신 |

## 본문 변경 정도 / 본문 무손실 여부

- 기존 Slack Studio 정책 overlay(`studio/vite.config.ts`)와 API 계약은 변경 없이 그대로 통과했다.
- `docs/dependencies.md`, `docs/development.md`는 기존 내용을 유지하고 버전·커밋·해시 및 AJV 보정 문구만 갱신했다.

## 검증 결과

실행 명령:

```bash
python3 scripts/update-rhwp-release.py --verify-current
python3 scripts/prepare-studio-archive.py
npm ci --ignore-scripts --no-audit --no-fund
npm run check
git diff --check
```

결과:

- `update-rhwp-release.py --verify-current`: OK (`Verified v0.9.2 c5208776a4d6c53eb228ad240a5253f79934eb19 988a9b1df7ddcaa5ad479f02cf925b75de3dc84abae6d478913347dcb44d6773`)
- `typecheck`: OK (`tsc --noEmit` 3개 tsconfig 통과)
- `test` (unit): OK (`16/16` 통과)
- `test:slack`: OK (`282/282` 통과)
- `test:security`: OK (`84/84` 통과)
- `test:viewer`: OK (`build`, `build:dev`, Playwright `38/38` 통과, `tests/conversion/*.test.mjs` `10/10` 통과)
- `git diff --check`: OK (경고 없음)

## 잔여 위험

- 로컬 검증 환경은 macOS ARM64 / Node `v24.15.0`이며, Linux AMD64 / Node `24.21.0` 컨테이너 빌드 및 스모크 테스트는 Stage 2 GitHub Actions `App checks` (`viewer`, `container`)에서 확인한다.

## 다음 단계 영향

- Stage 2에서 최종 보고서 작성 및 `publish/task83` PR 게시 후 GitHub Actions CI 통과를 확인한다.

## 승인 요청

- 작업지시자의 사전 연속 진행 승인에 따라 Stage 2로 진행한다.
