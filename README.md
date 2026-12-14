# Givon 프론트엔드

Givon 물품 기부 플랫폼의 React 웹 앱입니다. 기관 탐색, 물품 선택과 기부 상태 화면, 회원가입·로그인·마이페이지, 역할별 대시보드를 제공합니다.

## 개발 환경과 실행

Node.js와 npm이 필요합니다. 팀에서 고정한 Node.js·npm 버전은 아직 없습니다. 의존성은 `package-lock.json`을 기준으로 설치합니다.

| 명령 | 용도 |
|---|---|
| `npm ci` | 잠금 파일 기준 의존성 설치 |
| `npm run dev` | Vite 개발 서버 시작 |
| `npm run build` | TypeScript 검사와 프로덕션 번들 생성 |
| `npm run preview` | 생성한 번들을 로컬에서 확인 |

개발 서버 URL은 Vite 출력에서 확인합니다. API 주소는 `src/api/client.ts`의 `http://localhost:8080`입니다. 인증과 사용자 목록은 백엔드 API를 호출합니다. 기관·기부 화면은 API 오류 시 메모리 mock으로 전환될 수 있으며, 그 경우 화면의 접수 표시는 실제 서버 저장을 보장하지 않습니다.

## 프로젝트 문서

- [AGENTS.md](AGENTS.md), [RULES.md](RULES.md), [ARCHITECTURE.md](ARCHITECTURE.md)에서 협업 규칙과 프론트 구조를 확인할 수 있습니다.
- 인증 계약의 원본은 [Givon_Back/FRONTEND_AUTH_CONTRACT.md](../Givon_Back/FRONTEND_AUTH_CONTRACT.md)입니다. 프론트 저장소의 동명 문서는 이전 참고본이며, 계약 변경은 백엔드 원본에 반영합니다.
- 공통 진행 상태와 미결 결정은 [Givon_Back/docs/CURRENT_STATUS.md](../Givon_Back/docs/CURRENT_STATUS.md)에 있습니다.

`Givon_Back`을 같은 상위 폴더에 별도 Git 저장소로 clone하면 위 상대 경로를 사용할 수 있습니다. IntelliJ에서는 백엔드를 메인 프로젝트로 열고 이 저장소를 외부 모듈로 추가할 수 있습니다.
