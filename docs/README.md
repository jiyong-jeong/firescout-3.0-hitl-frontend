# firescout-3.0-hitl-frontend

관찰된 저장소는 화재 감지 시스템에서 사람이 알람을 검토·판단하는 HITL(Human-in-the-Loop) 대시보드용 웹 프론트엔드로 파악된다.

## 기술 스택
- React 19 + TypeScript, Vite 빌드 도구
- 라우팅: React Router DOM
- 상태 관리: Zustand(전역 상태), React Query(서버 상태)
- 폼: React Hook Form, HTTP 클라이언트: Axios
- 스타일: SASS
- 테스트: Vitest, Testing Library
- 배포: Dockerfile + nginx 설정(conf/) 기반 컨테이너 배포

## 디렉터리 구조
- `src/pages` — 로그인, 대시보드, 모니터링, HITL 상세, 데모 모니터링 등 라우트 단위 페이지
- `src/components` — 로그인 폼, 모니터링 관련 컴포넌트(알람 목록/상세, 카메라 정보·영상, 확인/상태 변경 모달) 등 도메인 컴포넌트
- `src/common` — 인증 처리(Authenticator), HTTP 인터셉터, 헤더, 사이드 내비게이션 등 공통 레이아웃/인프라 요소
- `src/api`, `src/services` — API 클라이언트 및 인증·HITL 관련 서비스 로직
- `src/store` — 토큰 등 전역 상태 스토어
- `src/types` — HITL 도메인 타입 정의
- `public` — 정적 자산(로고, 폰트, 서비스 워커)
- `conf`, `Dockerfile` — nginx 기반 컨테이너 배포 설정

## 주요 특징
- 화재 알람을 Pending / False Alarms / Confirmed 3단계로 분류해 검토하는 워크플로우
- 감지 이미지 및 카메라 정보를 함께 표시하며 주기적 자동 새로고침으로 최신 상태 유지
- JWT 기반 인증과 axios 인터셉터를 통한 인증 상태 관리
- 알람 상태 변경(확정/오경보 처리)을 위한 모달 기반 UI 제공
- Vitest 기반 유닛 테스트(알람 목록, 감지 로직) 포함
