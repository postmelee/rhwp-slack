# 최종 보고서 — Task #83: 업스트림 rhwp v0.9.2 릴리즈 반영 및 운영 배포

GitHub Issue: [#83](https://github.com/postmelee/rhwp-slack/issues/83)
마일스톤: M010

## 작업 요약

- 대상 이슈: #83
- 마일스톤: M010
- 단계 수: 3 (코드·검증·PR 단계 완료 후 운영 배포 진행)
- 작업 목적: 업스트림 `edwardkim/rhwp` `v0.9.2`를 변환기·편집기·Studio에 반영하고 검증 후 운영(Cloud Run·Cloudflare Pages)에 배포

## 변경 파일 목록과 영향 범위

| 경로 | 변경 요약 | 영향 범위 |
|---|---|---|
| `package.json`, `package-lock.json` | `@rhwp/core`, `@rhwp/editor` `0.9.2` 고정 | 변환기·편집기 SDK |
| `scripts/update-rhwp-release.py` | `npm/editor/` 비테스트 파일 허용 목록 추가 | Studio 소스 아카이브 생성·검증 |
| `studio/upstream.json`, `studio/source-files.json` | `v0.9.2` 커밋(`c5208776…`) 및 archive SHA-256(`988a9b1d…`) 고정 | Studio 빌드 입력 |
| `scripts/prepare-studio.mjs` | vendored AJV 보정 조건을 `0.9.1` 하드코딩에서 동일 lock 구조 검증으로 일반화 | Studio 의존성 설치 |
| `docs/dependencies.md`, `docs/development.md` | 고정 버전 `0.9.2`, commit/archive SHA-256, AJV 보정 안내 갱신 | 공식 개발·의존성 문서 |
| `mydocs/orders/20261209.md`, `mydocs/plans/task_m010_83*.md`, `mydocs/working/task_m010_83_stage1.md`, `mydocs/report/task_m010_83_report.md` | 하이퍼-워터폴 작업 문서 | 작업 추적 |

## 문서 위치 검증

| 파일 | 계획된 위치 | 실제 위치 | 결과 | 근거 |
|---|---|---|---|---|
| `docs/dependencies.md` | `docs/dependencies.md` | `docs/dependencies.md` | OK | 수행계획서와 일치, 기존 고정 버전 표 갱신 |
| `docs/development.md` | `docs/development.md` | `docs/development.md` | OK | 수행계획서와 일치, 기존 Studio 빌드·AJV 안내 갱신 |

## 변경 전·후 정량 비교

| 지표 | 변경 전 (`0.9.1`) | 변경 후 (`0.9.2`) |
|---|---|---|
| `@rhwp/core` / `@rhwp/editor` | `0.9.1` | `0.9.2` |
| Studio upstream commit | `981ce66b4183b13c1a3b5907e04a8969c8c42034` | `c5208776a4d6c53eb228ad240a5253f79934eb19` |
| Studio archive SHA-256 | `5c3039fa…` | `988a9b1d…` |
| 로컬 자동 검증(`npm run check`) | 기준 통과 | 430/430 통과 (unit 16, slack 282, security 84, playwright 38, conversion 10) |

## 검증 결과

| 수용 기준 | 결과 |
|---|---|
| `v0.9.2` pin·무결성 일치 (`update-rhwp-release.py --verify-current`) | OK — `Verified v0.9.2 c5208776… 988a9b1d…` |
| `npm run check` 전체 통과 | OK — typecheck 3종 + 테스트 430/430 통과 |
| `git diff --check` 경고 없음 | OK — 빈 출력 |
| GitHub Actions `App checks` (`viewer`, `container`) | PR 게시 후 원격 CI로 검증 예정 |
| Cloud Run·Cloudflare Pages 운영 배포 및 확인 | PR 머지 후 Stage 3에서 수행 |

### 단계별 검증 결과

- Stage 1: [`task_m010_83_stage1.md`](../working/task_m010_83_stage1.md) — pin 검증, Studio 빌드 수정, `npm run check` 430/430 통과

## 잔여 위험과 후속 작업

### 잔여 위험

- 로컬 `main`에 남아 있던 `site/privacy/index.html` 미커밋 변경은 이미 `origin/devel`의 커밋 `7164499`에 반영되었고 이후 `997726b`(2026-11-18)로 최신화되어 있어 덮어쓰지 않고 스태시로 보존했다.
- Linux AMD64 / Node `24.21.0` 환경의 컨테이너 빌드·스모크 검증은 원격 GitHub Actions `App checks`에서 확인한다.

### 후속 작업 후보

- 없음 (Stage 3에서 `devel`/`main` 머지, 운영 배포, 중복 Draft PR #82 정리까지 완료)
