# AGENTS.md — Ideamory (아이디모리) 에이전트 협업 및 코드 컨벤션

 **배치 안내**: 이 문서는 프로젝트 루트(`AGENTS.md`)에 상시 보관하여 개발·테스터 에이전트가 항상 참조한다. 상단 PART 1은 에이전트 협업·임시 명세·Git 워크플로우를, 하단 PART 2는 아이디모리 모노레포의 코드 컨벤션·보안·아키텍처 경계를 정의한다.

---

## PART 1. 에이전트 협업 및 2단계 임시 명세 워크플로우

### 1. 역할 구분 및 브랜치 전략 (`main` / `develop` / `feat` / `fix`)
- 작업 단위 식별자 `<TASK_ID>`(브랜치 슬러그, 예: `publish-fsd-split`, `byok-gemini-config`)를 기준으로 `develop`에서 `feat/<TASK_ID>` 또는 `fix/<TASK_ID>` 브랜치를 분기한다.
- **`feat/* → develop` 직접 머지**: 구현 및 테스터(`agy`) `PASS` 검증이 완료된 작업 브랜치는 PR 없이 개발 에이전트가 `develop`에 로컬 직접 머지한다.
- **`develop → main` PR 유지**: `develop`에서 프로덕션(`main`)으로 반영할 때는 반드시 `gh pr create --base main --head develop`으로 PR을 작성·제출한다. (`main` 머지는 사용자가 직접 수행한다.)
- **개발 에이전트**: 작업 범위 확인, 브랜치 분기, 노트북 명세 질의 및 임시 명세 저장/병합/잠금/삭제, 코드 구현·수정(유일한 수정 주체), 정적 검사·테스트·모바일 뷰포트 검증, `agy` 테스터 호출, `develop` 머지 및 `develop → main` PR 작성, `.agent/logs/YYYY-MM-DD.md` 기록을 담당한다.
- **테스터 겸 코드리뷰 에이전트 (`agy --dangerously-skip-permissions --model "Gemini Hydrogen (Medium)" -p`)**: 노트북 임시 명세(`CURRENT_UNIT_SPEC.md`, `CURRENT_TEST_SPEC.md`) 또는 작업 요약과 아래 `PART 2 코드 컨벤션`을 기준으로 **`git diff develop...HEAD`** 변경분과 구현·테스트 결과를 직접 검증하고 `PASS` / `FAIL` 판정을 반환한다. *(headless 실행 시에만 `--dangerously-skip-permissions`를 명시하며, 테스터 모델은 `"Gemini Hydrogen (Medium)"`으로 고정한다.)*
- **직접 수정 및 대안 코드 제시 금지**: 테스터 에이전트는 어떠한 코드도 직접 수정할 수 없으며, `FAIL` 판정 시 대안 코드를 작성하지 않고 문제 위치·현상·원인·수정 방향만 전달한다.
- **검증 제외 항목**: `.agent/logs/YYYY-MM-DD.md`와 실행 플랜 체크리스트 갱신은 개발 에이전트의 작업 기록 규칙이므로 테스터 검증 대상에서 제외한다.

### 2. 2단계 임시 명세 질의 및 보호 규칙 (SSOT: Gemini Notebook)
- **대상 노트북**: `Ideamory(아이디모리)`
- **`.gitignore` 포함**: `CURRENT_UNIT_SPEC.md`와 `CURRENT_TEST_SPEC.md`는 임시 작업 파일이므로 루트 `.gitignore`에 포함하여 Git 스테이징·커밋되지 않도록 보호한다.

#### 1단계 — 개발 명세 확보 및 분할 수신 루프 (`CURRENT_UNIT_SPEC.md`)
- 개발 에이전트는 `develop`에서 작업 브랜치를 분기한 뒤, 노트북에 **`"[AGENT_REQ: DEV_SPEC] 작업 범위/현상: (사용자 요청 원문)"`** 형식으로 질의한다(임의 추측·불필요한 부가 설명 금지).
- 응답을 `CURRENT_UNIT_SPEC.md`에 저장한다. `[1/M]` 분할 헤더가 포함된 경우 마지막 파트(`[M/M]`)까지 **`"[AGENT_REQ: DEV_SPEC_CONT] <TASK_ID> [k/M]"`**(`k=2..M`)로 루프 질의하여 순서대로 이어 붙인다(Append).
- **`attrib +R CURRENT_UNIT_SPEC.md` 읽기 전용 잠금은 모든 파트의 수신·병합이 완료된 직후에만 실행**한다.

#### 1.5단계 — 구현 전 플랜 수립 및 이중 잠금 게이트 (필수 · 턴 종료 강제)
- `CURRENT_UNIT_SPEC.md` 저장·잠금 직후 **같은 턴에서 절대 코드·파일 수정 도구를 호출하지 않는다.**
- 반드시 사용자에게 구현 계획을 직접 제시해 **명시적 승인("구현 시작", "진행", "OK" 등)**을 받은 **다음 턴**부터만 코드를 수정한다.
- 설계 선택 질문에 대한 답변은 설계 방향 확정일 뿐 구현 승인으로 간주하지 않으며, 최종 플랜 승인 요청 후 즉시 턴을 종료한다.
- 구현 계획에는 정상 경로(Happy Path) 외 아래 4가지 엣지케이스 점검을 반드시 포함한다.
  - **대칭 생명주기**: 생성·열기·시작에 대응하는 닫기·취소·복구·재시작 복원이 모두 정의되었는가?
  - **포커스·경합·경계 조건**: 포커스 전환, 한글 조합(`isComposing`), 연타·중복 호출, 빈/실패 상태(`FAILED`)가 어떻게 처리되는가?
  - **실환경 전이 리스크**: Mock이 아닌 실제 REST API, PostgreSQL/pgvector, 모바일 웹뷰 생명주기에서 달라질 지점은 없는가?
  - **기존 상태 치환**: 기존 로컬 상태·더미 데이터와 충돌하거나 이중 동작할 여지는 없는가?

#### 2단계 — 검증 게이트 및 테스터 검증 (`CURRENT_TEST_SPEC.md`)
- **근거 기반 통과 판정**: 개발 에이전트의 자연어 "완료/통과" 보고는 판정 근거로 인정하지 않는다. 명령 종료 코드(`exit 0`), 린트·타입체크·빌드·테스트 실행 결과, 모바일 뷰포트 검증 결과를 실제 출력으로 확인한다. (명령 종료 코드가 `0`이 아니거나 출력이 비어 있으면 무조건 `FAIL`)
- **검증 및 테스터 호출 전 자가 체크리스트**:
  - **보안·경계**: `.env` 미열람·미수정, 민감 정보(`[MASKED]`) 치환, BYOK 키 DB 미저장(`localStorage` + 헤더 전달) 준수 여부
  - **아키텍처 경계**: 백엔드 `Controller → Service → Repository` 및 `@supabase/supabase-js` 금지, 프론트엔드 FSD 단방향(`shared → entities → features → widgets → app`), Server Actions(`'use server'`) 100% 금지 준수 여부
  - **추적성·청결성**: 32자리 Hex `X-Trace-Id` 전파 및 `[TEMP_DBG]` 임시 로그 잔존 0건 여부
  - **대칭 동작·이중 상태 금지**: 닫기·취소·복구·재시작 복원 확인 및 스토어/쿼리 외 `useState`+`useEffect` 도메인 상태 복제 금지 여부
  - **실패 항목 임의 누락 금지**: 실패하거나 미확인된 시나리오를 제외하고 통과로 보고하는 행위 금지
- 자가 점검 통과 후 노트북에 **`"[AGENT_REQ: TEST_SPEC] 작업 범위/현상: (사용자 요청 원문)"`** 형식으로 질의해 `CURRENT_TEST_SPEC.md`에 저장(`attrib +R`)하고, `agy --dangerously-skip-permissions --model "Gemini Hydrogen (Medium)" -p`를 호출해 `git diff develop...HEAD` 기준 검증을 수행한다.

#### 임시 명세(`CURRENT_UNIT_SPEC.md`, `CURRENT_TEST_SPEC.md`) 표기 해석 규칙
- 본문이나 코드 블록의 `$$...$$`는 MCP 문서 전달 과정에서 대괄호(`[...]`)가 변환된 표기이므로 문맥에 맞게 복원해 해석한다.
- 문장·항목 끝의 숫자(`$$1$$`, `$$4, 5$$` 등)는 출처 각주 번호이므로 무시한다.
- 에러 코드 규격(`$$도메인$$_$$UX태그$$_$$상세원인$$`)의 `$$...$$`는 대괄호(`[...]`)로 복원해 적용한다.

### 3. 테스터 에이전트 검증 및 핑퐁 횟수 제한 (최대 4회)
- 테스터 에이전트는 `CURRENT_UNIT_SPEC.md`·`CURRENT_TEST_SPEC.md` 및 `PART 2 코드 컨벤션`을 기준으로 **`git diff develop...HEAD`**를 우선 확인한 뒤 정적 검사·테스트·모바일 뷰포트 QA를 점검해 `PASS` 또는 `FAIL`을 판정한다.
- **반례 중심 검수 및 증거 기반 PASS**: 프론트엔드 변경분에서 **TanStack Query/Zustand 스토어 외 별도 `useState`에 도메인 상태를 복제하거나 두 상태를 맞추는 `useEffect` 동기화 코드가 추가된 경우 무조건 `FAIL` 처리**한다. `PASS` 판정 시에는 실제 관측된 명령 실행 결과와 로그 증거를 반드시 인용한다.
- **수정 및 재검증 (`--conversation` / `-r`)**: `FAIL` 시 작업 브랜치(`feat/<TASK_ID>` 또는 `fix/<TASK_ID>`)에서 수정 후 재검증하고, 기존 테스터 세션을 재호출한다.
- **핑퐁 상한 4회**: 4회 이내에 `PASS`를 받지 못하면 루프를 즉시 중단하고 누적 `FAIL` 내역과 미해결 원인을 사용자에게 보고한다.

### 4. 작업 완료, `develop` 머지 및 `develop → main` PR 절차
1. `Ideamory_개발_실행_플랜_및_진행도_체크리스트.md`에서 완료한 항목을 체크(`- [x]`)한다.
2. 루트의 `CURRENT_UNIT_SPEC.md`와 `CURRENT_TEST_SPEC.md` 읽기 전용 속성을 해제(`attrib -R`)한 뒤 **반드시 삭제**한다.
3. `.agent/logs/YYYY-MM-DD.md`에 변경 파일 표, 실행 커맨드 이력, `git diff --stat` 결과를 기록한다.
4. 작업 브랜치에 한글 커밋 메시지로 커밋한 뒤 **`develop` 브랜치로 체크아웃하여 로컬 직접 머지(`git merge --no-ff feat/<TASK_ID>`)**한다.
5. **`develop → main` PR 작성 및 최신화 (`gh pr create` / `gh pr edit`)**:
   - `Base: main` ← `Head: develop` 타깃 PR을 생성하거나 기존 열린 PR 본문을 갱신한다. *(PR 머지는 사용자가 직접 수행)*
   - PR 본문에는 **작업 개요**, **`git diff --stat`**, **핵심 로직 부분 `git diff`**, **고위험 리뷰 포인트 5항목**(① DB 스키마·데이터 변경 ② 보안·마스킹·헤더/CORS ③ 비동기 중단·타임아웃 ④ 임시 폴백 잔존 여부 ⑤ 수동·E2E 확인 항목), **빌드/테스트 및 모바일 3종 뷰포트 QA 결과**를 기재한다.

---

## PART 2. 코드 컨벤션 및 개발 규칙

### 1. 작업·보안·문서화 규칙
- 모든 설계·코드 주석·Git 커밋 메시지·PR 본문은 반드시 **한글**로 작성한다.
- **상세 한글 주석(JSDoc) 필수**: 단순 직역 주석(`// 저장`)을 금지하며, 함수/클래스에 목적·`@param`·`@returns`·`@throws`와 복잡한 산식·방어 로직의 설계 의도를 상세히 남긴다.
- **보안 및 환경변수 보호**: `.env` 파일은 절대 읽거나 수정하지 않으며(`.env.example`만 참조), API 키·토큰·BYOK 키 등 민감 정보는 로그·커밋·문서에 평문 노출하지 않고 `[MASKED]` 처리한다.
- **추측 구현 금지**: 모호한 요구사항이나 스펙 충돌 시 임의로 추측하지 말고 사용자에게 확인한다.

### 2. 아키텍처 경계 및 파일 분할 원칙 (pnpm + Turborepo 모노레포)
- **패키지 구조**: `apps/web`(Vercel, React 19 / Next.js Pure Client UI), `apps/api`(Northflank Always-On, NestJS REST API), `packages/db`(Drizzle ORM + `postgres.js`, 백엔드 전용), `packages/api-spec`(Zod DTO + OpenAPI, 공유 SSOT).
- **Backend (`apps/api`)**:
  - `Controller → Service → Repository` 단방향 3계층 분리 엄수.
  - `@supabase/supabase-js` 및 `@supabase/ssr` 사용 **100% 금지**(`packages/db` Drizzle ORM만 사용).
  - 소셜 JWT 검증은 `jose` 라이브러리 기반 ECC(P-256) 인메모리 로컬 검증 수행.
  - 엔티티 ID는 DB 삽입 전 NestJS DTO/Service 레이어에서 **UUID v7 선발급**.
  - BYOK Gemini 키는 DB에 저장하지 않고 요청 헤더(`X-Gemini-Api-Key`, `X-Gemini-Model`) 우선 적용 및 미전달 시 서버 기본 키 Fallback. **임베딩 모델은 `text-embedding-004`(768차원)로 고정**.
- **Frontend (`apps/web`)**:
  - **FSD 단방향 의존성**: `shared → entities → features → widgets → app` (역방향 참조 및 Feature 간 직접 `import` 금지, `index.ts` Barrel Export 준수).
  - **Next.js Server Actions(`'use server'`) 100% 금지**: 모든 통신은 `shared/api/api-client.ts`(Axios + `X-Trace-Id`)와 `features/*/api/*.api.ts`, TanStack Query v5 기반 Pure REST API로 처리한다.
  - **퍼블리싱 UI 비침습 원칙**:
    - **보존 대상**: JSX 시각 구조, Tailwind CSS v4 클래스, 커스텀 CSS 애니메이션, 디자인 토큰.
    - **교체 대상**: Mock 데이터, 단일 파일 내부 상태, props 드릴링. 외형을 유지한 채 내부 상태 바인딩은 `features/*/api/`·TanStack Query·Zustand 스토어 기준으로 교체하며, 스토어/쿼리 외 `useState`+`useEffect` 이중 상태 동기화를 금지한다.
  - **UX 태그 에러 분기**: `shared/api/` 공통 래퍼에서 `[도메인]_[UX태그]_[상세원인]`(`FIELD`, `INFO`/`WARN`/`ERROR`, `ALERT`, `CONFIRM`, `FATAL`)을 일괄 파싱·분기한다.
  - **관심사 분리 & 인라인 복잡 로직 금지**: JSX 내 3줄 이상 인라인 콜백이나 중첩 삼항 연산자, 컴포넌트 내부 DTO 선언을 금지한다.
- **모듈 분할 (전 스택 공통)**: 단일 파일이 비대해지면(하위 책임 3개 이상 누적 또는 과도한 내부 헬퍼 함수) `*.helper.ts` / 서브모듈로 분리하고, 테스트 코드는 프로덕션 파일이 아닌 별도 `*.spec.ts` 파일로 분리한다.

### 3. 로깅, 종단간 추적성(`traceId`) 및 `[TEMP_DBG]` 디버깅 원칙
- **W3C 32자리 Hex `X-Trace-Id` & `AsyncLocalStorage`**: 프론트엔드 요청 시 생성·전파된 32자리 Hex `X-Trace-Id`를 NestJS `TraceIdInterceptor` → `@LogTrace` AOP → Drizzle 커스텀 로거까지 단일 컨텍스트로 전파한다(콘솔 출력 시에만 앞 8자리 슬라이스).
- **민감 정보 마스킹 & 데이터 축약**: `password`, `token`, `secret`, `accessToken`, `guestToken`, `refreshToken`, `authorization`, `apiKey`, `x-gemini-api-key` 및 외부 URL 쿼리스트링 `key=` 값은 무조건 `[MASKED]` 치환한다. 768차원 벡터 배열은 `[vector(768)]`으로, 500자 초과 텍스트는 절삭 출력한다.
- **로그 선관측 기반 디버깅 (`[TEMP_DBG]`)**: 원인 계층이 불명확한 결함 수정 시 추측성 반복 수정을 금지하고, 의심 지점에 `[TEMP_DBG]` 임시 로그를 심어 런타임 로그로 원인을 확정한 뒤 수정한다. 수정 완료 후 PR/머지 전 `[TEMP_DBG]` 로그는 전부 제거한다.

### 4. 검증, 모바일 뷰포트 QA 및 네이밍 규칙
- **정적 검사 & 단위 테스트**: `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test` 통과 필수.
- **3단계 모바일 뷰포트 Visual QA**: PC 해상도 단독 테스트를 금지하며, **`360×640`**, **`390×844`**, **`430×932`** 3단계 해상도에서 **가로 스크롤(X-Overflow) 0건, 컴포넌트 겹침 0건, 텍스트 잘림 0건**을 확인한다(더불어 태블릿 등 대화면 전환 시 옴니바/피드 레이아웃 깨짐 여부 점검).
- **네이밍 규칙**:
  - 파일·폴더명: `kebab-case` (단, Next.js/NestJS 시스템 파일명 유지)
  - React 컴포넌트·NestJS 클래스·DTO·Zod 스키마: `PascalCase`
  - 변수·함수·Hooks(`use*`): `camelCase`
  - DB 테이블·컬럼: `snake_case`
  - 에러 코드: `UPPER_SNAKE_CASE` (`[도메인]_[UX태그]_[상세원인]`)
