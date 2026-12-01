# Cinema — 영화 예매 시스템 (프론트엔드)

영화 조회 → 상영 일정 선택 → 좌석 선택 → 예약으로 이어지는 영화관 예매 서비스의 사용자 화면입니다.
API · 동시성 · 테스트는 백엔드 레포에서, 화면과 인증 상태 · 서버 데이터 관리는 이 레포에서 다룹니다.

- 백엔드: [cinema](https://github.com/KIMJINSUNG-dev/cinema) (Spring Boot · MySQL · Redis · JWT)
- 개발 일정은 하나로 관리합니다 → [로드맵](https://github.com/KIMJINSUNG-dev/cinema/blob/main/docs/roadmap.md)

> **진행 상황 (2026-12-01)**: 사용자 화면 1차 완료 → **1차 시연 버전**. 다음 화면 작업은 사용자 화면 2차(예매 내역 · 취소, 영화 포스터)입니다.

---

## 시연

▶ [전체 시연 영상 (1분 45초)](https://github.com/KIMJINSUNG-dev/cinema/blob/main/docs/demo/cinema-demo.mp4)

| 같은 좌석 동시 예약 → 늦은 쪽은 409 안내, 좌석표를 다시 받아 선택에서 자동 제외 |
| --- |
| ![동시 예약 충돌](https://raw.githubusercontent.com/KIMJINSUNG-dev/cinema/main/docs/demo/06-concurrent-booking.gif) |

| 좌석 선택: 상태 · 등급 표시, 최대 8석, 합계 | 로그인 필요 화면 → 로그인 후 원래 화면으로 복귀 |
| --- | --- |
| ![좌석 선택](https://raw.githubusercontent.com/KIMJINSUNG-dev/cinema/main/docs/demo/03-seat-select.gif) | ![로그인 후 복귀](https://raw.githubusercontent.com/KIMJINSUNG-dev/cinema/main/docs/demo/02-login-redirect.gif) |
| **다크 / 라이트 · 글자 크기 3단계** | **좁은 화면(375px)** |
| ![테마 · 글자 크기](https://raw.githubusercontent.com/KIMJINSUNG-dev/cinema/main/docs/demo/01-theme-font.gif) | ![좁은 화면](https://raw.githubusercontent.com/KIMJINSUNG-dev/cinema/main/docs/demo/04-mobile.gif) |

---

## 기술 스택

| 구분 | 사용 기술 |
| --- | --- |
| 기반 | React 19, TypeScript 6, Vite 8 |
| 서버 데이터 | TanStack Query 5 (React Query), axios |
| 화면 이동 | React Router 7 (선언형 방식) |
| 스타일 | CSS Modules + CSS 변수 (새 의존성 없음) |
| 품질 | ESLint, `tsc` 타입 검사 (커밋 전 build · lint 통과 필수) |

의존성은 배포 후 2주 이상 지난 버전을 기반으로 특정 버전에 고정하여 사용합니다. 취약점 권고가 나와도 수정판이 막 나온 경우에는 영향 범위(배포 결과물 포함 여부 · 공격 경로)를 확인한 뒤 일정을 정해 갱신합니다.

---

## 화면 구성

| 주소 | 화면 | 접근 |
| --- | --- | --- |
| `/?page=` | 영화 목록 (카드 · 페이지 번호) | 누구나 |
| `/movies/:id` | 영화 상세 | 누구나 |
| `/movies/:id/showtimes?date=` | 상영 일정 선택 (오늘부터 7일 탭) | 누구나 |
| `/showtimes/:showtimeId/seats` | 좌석 선택 · 예약 | 로그인 |
| `/reservations/:reservationId` | 예약 결과 | 로그인 |
| `/me` | 내 정보 | 로그인 |
| `/login`, `/signup` | 로그인 · 회원가입 | 비로그인 전용 |

---

## 핵심 구현

### 1. 인증 상태: Access Token은 메모리에, 새로고침은 쿠키로 복구
- Access Token은 모듈 변수(메모리)에만 둡니다. localStorage에 두면 악성 스크립트가 한 줄로 꺼내 갈 수 있기 때문입니다. Refresh Token은 백엔드가 HttpOnly 쿠키로 관리합니다.
- 새로고침하면 쿠키로 재발급해 로그인을 복구합니다. 상태는 확인 중 · 로그인 · 비로그인 3가지로 두어, 복구하는 동안 로그인 화면이 깜빡이지 않게 했습니다.
- 요청이 401이면 응답 인터셉터가 재발급 후 원래 요청을 다시 보냅니다. 여러 요청이 동시에 401을 받아도 재발급은 한 번만 실행하고 나머지는 그 결과를 기다립니다.
- 로그인 · 로그아웃은 `BroadcastChannel`로 다른 탭에 알려, 탭끼리 로그인 상태가 어긋나지 않게 했습니다.

### 2. 동시 예약 충돌(409) 처리
- 선택한 좌석은 화면 안의 일시적 상태(좌석 id 목록)로 두고, "유효한 선택 = 선택한 id 중 지금 예약 가능한 좌석"을 렌더링 중에 계산합니다.
- 409를 받으면 좌석 데이터만 다시 받습니다. 그러면 남이 먼저 예약한 좌석은 계산 결과에서 자동으로 빠지고, 별도의 동기화 코드(`useEffect`) 없이 합계 · 선택 수도 맞춰집니다.
- 예약에 성공하면 결과 화면 데이터를 캐시에 미리 넣고(`setQueryData`) 좌석 데이터는 무효화한 뒤, 뒤로 가기로 좌석 화면에 돌아오지 않도록 `replace`로 이동합니다.

### 3. 서버 데이터와 주소
- React Query의 `queryKey`에는 요청에 쓰는 값을 모두 넣고, 주소에서 온 id는 숫자로 바꿔 넣어 같은 데이터가 두 칸에 캐시되지 않게 했습니다.
- 재시도는 서버 · 네트워크 오류만 1회, 4xx(없는 영화 · 권한 없음)는 재시도하지 않습니다.
- 목록의 페이지와 상영 일정의 날짜는 주소(`?page=`, `?date=`)에 둡니다. 새로고침 · 공유 · 뒤로 가기에서 같은 화면이 나오고, 범위를 벗어난 페이지는 마지막 페이지로 바꿉니다. 날짜는 UTC가 아니라 로컬 시간 기준으로 계산합니다.

### 4. 화면 접근 제어
- 로그인이 필요한 화면 묶음(`RequireAuth`)과 비로그인 전용 묶음(`RequireGuest`)을 라우트로 나누고, 이동 책임은 묶음에만 둡니다. 화면 컴포넌트는 로그인 여부로 이동하지 않습니다.
- 로그인이 필요한 화면에 들어가면 로그인 화면으로 보내면서 원래 주소를 넘기고, 로그인하면 그 주소로 돌아갑니다. 넘겨받은 값은 `unknown`으로 받아 형태를 확인한 뒤 씁니다.

### 5. 디자인 · 접근성
- **CSS Modules + `index.css` CSS 변수**: 화면별 스타일은 컴포넌트 옆 파일에, 여러 화면 공통은 `styles/common.module.css`에 둡니다. 색 · 간격 · 글자 크기는 변수로만 씁니다.
- **다크 / 라이트 테마, 글자 크기 3단계**: 간격 · 글자를 `rem`으로 맞춰 글자 크기를 바꾸면 화면 전체가 함께 커집니다. `index.html`의 작은 스크립트가 React보다 먼저 테마를 정해 새로고침 때 반대 테마가 번쩍이지 않게 했고, 저장은 사용자가 직접 고른 때만 합니다(기기 설정 따라가기 유지).
- 한국어 줄바꿈(`word-break: keep-all`), 키보드 포커스 표시(`:focus-visible`), 현재 항목 · 눌린 버튼의 `aria-current` · `aria-pressed`, 긴 닉네임 말줄임.
- 좌석 등급은 이름(관리자가 정하는 값)이 아니라 가격으로 판정해 상위 등급에 아래 줄을 표시하고, 범례는 좌석 데이터에서 만듭니다.

---

## 트러블슈팅

| # | 문제 | 핵심 |
| --- | --- | --- |
| 1 | 401 자동 재발급이 "조용히" 실패함 | 빌드 · 린트를 통과한 조건식 오류 3건. 실패해도 화면 오류가 없는 기능이라, 만료 시간을 10초로 줄인 백엔드와 Network 탭으로 시나리오별 확인 |

자세한 과정은 [docs/troubleshooting.md](docs/troubleshooting.md)에 있습니다.

---

## AI 활용 방식

백엔드와 같은 원칙으로, 규칙은 [`CLAUDE.md`](CLAUDE.md)에 두고 Claude Code가 따르게 했습니다.

| 작업 방식 | 이 레포에서 적용한 작업 |
| --- | --- |
| **[직접 구현]** | 인증 상태 · 401 재발급, 로그인 · 회원가입, 영화 목록 · 상세, 좌석 선택, 테마 · 글자 크기 전환, 공통 레이아웃 · 메뉴 디자인 |
| **[AI 초안]** | 상영 일정 선택, 예약 요청 · 결과 화면, 디자인 기준값(CSS 변수) · 화면별 최소 디자인 — 리뷰 체크리스트 작성 → AI 초안 → 직접 리뷰 · 수정 |

- 개발자 코드와 AI 초안은 커밋을 나누고, 커밋 메시지에 `[직접 구현]` · `[AI 초안]`을 표시합니다.

---

## 문서

| 문서 | 내용 |
| --- | --- |
| [docs/decisions.md](docs/decisions.md) | 프론트엔드 설계 결정 F-01 ~ F-10: 결정 · 근거 · 검토한 대안 |
| [docs/troubleshooting.md](docs/troubleshooting.md) | 문제 → 원인 → 해결 → 배운 점 |
| [CLAUDE.md](CLAUDE.md) | AI 작업 규칙 |
| [백엔드 decisions.md](https://github.com/KIMJINSUNG-dev/cinema/blob/main/docs/decisions.md) | API 약속(응답 형식 · 상태 코드 · 쿠키): D-xx |

---

## 실행 방법

**필요한 것**: Node.js 20.19 이상 또는 22.12 이상, 실행 중인 [백엔드](https://github.com/KIMJINSUNG-dev/cinema)(`localhost:8080`)

```bash
npm ci        # package-lock.json의 정확한 버전으로 설치
npm run dev   # http://localhost:5173
```

- 개발 서버가 `/api` 요청을 `localhost:8080`으로 넘깁니다(Vite 프록시). 그래서 백엔드의 CORS 설정 없이 동작합니다.
- 환경변수나 비밀 값은 필요하지 않습니다. 화면 코드에는 비밀 값을 두지 않습니다(빌드 결과물은 누구나 볼 수 있음).
- 확인: `npm run build`(타입 검사 + 빌드), `npm run lint`
