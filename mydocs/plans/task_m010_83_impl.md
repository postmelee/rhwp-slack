# 구현계획서 — Task #83: 업스트림 rhwp v0.9.2 릴리즈 반영 및 운영 배포

GitHub Issue: [#83](https://github.com/postmelee/rhwp-slack/issues/83)
수행계획서: [`task_m010_83.md`](task_m010_83.md)
마일스톤: M010

## 단계별 상세 계획

### Stage 1 — `rhwp 0.9.2` pin 반영, Studio 빌드 수정 및 로컬 전체 검증

- 작업 항목:
  1. `origin/codex/rhwp-0.9.2`의 pin 변경(`package.json`, `package-lock.json`, `studio/upstream.json`, `studio/source-files.json`)을 반영하고 `python3 scripts/update-rhwp-release.py --verify-current`로 업스트림 `v0.9.2` 릴리즈와 일치하는지 검증한다.
  2. `scripts/prepare-studio.mjs`에서 vendored AJV(`file:../vendor/npm/ajv`) 보정 분기가 `0.9.2`에서도 동작하도록 수정한다(잠금 파일의 `ajv@8.20.0`, `fast-uri@4.2.2` 검증은 그대로 유지).
  3. `docs/dependencies.md`, `docs/development.md`의 고정 엔진 버전과 AJV 보정 설명을 `0.9.2` 기준으로 갱신한다.
  4. `npm ci --ignore-scripts`, `npm run check`를 실행해 빌드·타입 검사·Playwright 뷰어/편집기·변환·Slack·보안 테스트 전체를 통과시킨다. 0.9.2 호환성 이슈가 발견되면 원인을 파악해 최소 범위로 수정한다.
  5. `mydocs/working/task_m010_83_stage1.md` 작성 후 묶음 커밋한다.
- 검증 명령:
  - `python3 scripts/update-rhwp-release.py --verify-current`
  - `npm ci --ignore-scripts`
  - `npm run check`
  - `git diff --check`
- 커밋 메시지: `Task #83 Stage 1: rhwp 0.9.2 pin 반영 및 Studio 빌드·검증 통과`

### Stage 2 — 최종 보고서 작성, PR 게시 및 원격 CI 검증

- 작업 항목:
  1. `mydocs/report/task_m010_83_report.md` 작성 및 `mydocs/orders/20261209.md` 상태 갱신.
  2. `git push origin local/task83:publish/task83` 후 `devel` 대상 Open PR 생성.
  3. GitHub Actions `App checks`(`viewer`, `container`) 통과 확인.
- 검증 명령:
  - `git status --short`
  - `git diff --check`
  - `gh pr checks`
- 커밋 메시지: `Task #83 Stage 2 + 최종 보고서: rhwp 0.9.2 반영 최종 보고서와 오늘할일 갱신`

### Stage 3 — 머지, Cloud Run 및 Cloudflare Pages 운영 배포와 검증

- 작업 항목:
  1. PR 머지(`devel`), `devel` → `main` 승격 머지, 중복 Draft PR #82 및 원격 브랜치 정리.
  2. 현재 운영 중인 Cloud Run(`ingress`, `worker`)과 Cloudflare Pages 설정·직전 리비전/deployment 확인.
  3. Docker `linux/amd64` 이미지 빌드·푸시 후 Cloud Run(`ingress`, `worker`) 새 리비전 배포 및 트래픽 전환.
  4. Cloudflare Pages 편집기 정적 호스팅 빌드·export·배포.
  5. 운영 공개 경로·정적 자산 해시·리비전 트래픽 확인 및 로컬 브랜치·이슈 정리.
- 검증 명령:
  - Cloud Run 리비전·트래픽 조회 및 공개 `/editor/`, `/studio/` HTTP 응답 확인
  - Cloudflare Pages deployment 상태 및 편집기 HTML/버전 정적 자산 응답 확인
