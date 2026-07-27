# FireScout 3.0 HITL Frontend 기술문서

## 개요

FireScout 3.0 HITL (Human-in-the-Loop) Frontend는 화재 감지 시스템에서 AI가 감지한 잠재적 화재 상황을 인간 운영자가 검토하고 판단할 수 있는 웹 인터페이스입니다.

## 기술 스택

### Core Technologies
- **React 19.0.0** - UI 라이브러리
- **TypeScript 5.9.3** - 타입 안전성
- **Vite 7.2.4** - 빌드 도구 및 개발 서버
- **React Router DOM 7.11.0** - 클라이언트 사이드 라우팅

### State Management & Data Fetching
- **Zustand 5.0.9** - 경량 상태 관리
- **React Query (@tanstack/react-query 5.90.16)** - 서버 상태 관리
- **Axios 1.13.2** - HTTP 클라이언트

### UI & Styling
- **SASS 1.97.1** - CSS 전처리기
- **usebeauty 0.1.66** - UI 컴포넌트 라이브러리
- **classnames 2.5.1** - 조건부 CSS 클래스
- **React Hook Form 7.69.0** - 폼 관리

## 프로젝트 구조

```
src/
├── api/                    # API 관련
├── common/                 # 공통 컴포넌트
│   ├── authenticator/      # 인증 컴포넌트
│   ├── header/             # 헤더 컴포넌트
│   └── sideNavbar/         # 사이드 네비게이션
├── components/             # 재사용 가능한 컴포넌트
│   ├── form/               # 폼 컴포넌트
│   ├── login/              # 로그인 컴포넌트
│   └── monitoring/         # 모니터링 관련 컴포넌트
├── Icons/                  # SVG 아이콘 컴포넌트
├── pages/                  # 페이지 컴포넌트
├── router/                 # 라우팅 설정
├── services/               # API 서비스
├── store/                  # 상태 관리
├── styles/                 # 글로벌 스타일
└── types/                  # TypeScript 타입 정의
```

## 인증 시스템

### AuthService
- JWT 기반 인증
- localStorage를 통한 토큰 저장
- 자동 토큰 만료 검증

```typescript
export class AuthService {
  static async login(request: LoginRequest): Promise<LoginResponse>
  static logout(): void
  static getToken(): string | null
  static isAuthenticated(): boolean
}
```

### 보호된 라우트
- Authenticator 컴포넌트를 통한 라우트 보호
- 미인증 사용자는 로그인 페이지로 리다이렉트

## 모니터링 시스템

### 핵심 기능
1. **Alert List Management**: 경보 목록 관리
2. **Real-time Data**: 실시간 데이터 업데이트
3. **Human Decision Making**: 인간의 최종 판단
4. **Status Tracking**: 상태 추적 및 관리

### 탭 기반 분류
- **Pending**: 대기 중인 알람 (감지시간 오래된 순)
- **False Alarms**: 오경보로 분류된 알람 (최근 7일, 처리시간 최신순)
- **Confirmed**: 확인된 화재 알람 (최근 30일, 처리시간 최신순)

### 자동 새로고침 시스템
- 10초 간격 자동 새로고침
- 사용자 상호작용 감지를 통한 스마트 업데이트
- 데이터 변경 감지를 통한 불필요한 UI 깜박임 방지

## 데이터 플로우

### API 통신
```typescript
// HITL 데이터 조회
HitlService.getHitlList({
  page: 0,
  size: 20,
  sortBy: "detectedAt" | "processedAt",
  sortDirection: "ASC" | "DESC",
  status: HitlStatus,
  fromDate?: string,
  toDate?: string
})

// 상태 업데이트
HitlService.updateHitlStatus(id, status, handlerId?, memo?)
```

### 상태 관리
```typescript
enum HitlStatus {
  PENDING = 'PENDING',
  FALSE_ALARMS = 'FALSE_ALARMS',
  CONFIRMED = 'CONFIRMED'
}
```

## 이미지 처리

### 감지 이미지 표시
- Base64 인코딩된 이미지 지원
- 자동 폴백 처리
- 오류 처리를 통한 안정성 확보

### 이미지 최적화
- nginx를 통한 정적 파일 캐싱
- Gzip 압축을 통한 전송 최적화

## 시간 처리

### 다국어 시간 포맷
- 영어 기본 포맷: MM/DD/YYYY HH:MM:SS AM/PM
- Detection Time, Processing Time 표시
- Handling Time: 처리시간 - 탐지시간 계산 (예: 3m 45s)

## 보안 기능

### CSP (Content Security Policy)
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- X-XSS-Protection: 1; mode=block

### 입력 유효성 검사
- React Hook Form을 통한 클라이언트 사이드 유효성 검사
- TypeScript를 통한 타입 안전성

## Docker 컨테이너화

### 멀티 스테이지 빌드
1. **Build Stage**: Node.js 20.12 Alpine 기반 빌드
2. **Deploy Stage**: Nginx Stable Alpine 기반 서빙

### 환경 변수
- `VITE_PUBLIC_API_URL`: API 서버 URL
- `APP_VERSION`: 애플리케이션 버전

```dockerfile
# 빌드 인자
ARG VITE_PUBLIC_API_URL=http://localhost:8080
ARG APP_VERSION=1.0.0
```

## 배포 및 CI/CD

### GitHub Actions Workflow
- 수동 트리거를 통한 배포
- Docker 이미지 자동 빌드 및 푸시
- 다양한 환경 설정 지원 (production, development, staging)

### 배포 대상
- **Docker Registry**: `alcheradev/firescout-3.0-hitl-frontend`
- **포트**: 80 (컨테이너 내부), 8080 (호스트 매핑 권장)

## 성능 최적화

### 빌드 최적화
- Vite의 ES 모듈 기반 빌드
- Tree shaking을 통한 번들 크기 최적화
- TypeScript 컴파일을 통한 최적화

### 런타임 최적화
- React 19의 최신 성능 개선사항 활용
- 메모이제이션을 통한 불필요한 리렌더링 방지
- 가상화를 통한 대용량 리스트 처리

### 네트워크 최적화
- Gzip 압축 (nginx)
- 정적 파일 캐싱 (1년)
- HTTP/2 지원

## 반응형 디자인

### 브레이크포인트
- SCSS 미디어 쿼리를 통한 반응형 레이아웃
- 모바일 퍼스트 접근 방식
- 태블릿 및 데스크탑 최적화

## 개발 환경 설정

### 필수 요구사항
- Node.js 20.12+
- npm 또는 yarn
- Docker (배포용)

### 개발 서버 실행
```bash
npm install
npm run dev
```

### 빌드
```bash
npm run build
```

### 타입 체킹
```bash
npm run lint
```

## 에러 처리

### API 에러 처리
- Axios interceptor를 통한 중앙화된 에러 처리
- 사용자 친화적인 에러 메시지
- 자동 재시도 로직

### 클라이언트 에러 처리
- TypeScript를 통한 컴파일 타임 에러 방지
- React Error Boundary를 통한 런타임 에러 처리

## 모니터링 및 로깅

### 클라이언트 로깅
- Console 기반 디버그 로깅
- 프로덕션 환경에서 최소화된 로깅

### 성능 모니터링
- Vite의 내장 성능 모니터링
- 번들 분석을 통한 최적화 기회 식별

## 업데이트 및 유지보수

### 버전 관리
- Semantic Versioning (SemVer)
- Git 태그를 통한 버전 추적
- Docker 이미지 태그를 통한 배포 버전 관리

### 의존성 관리
- package-lock.json을 통한 정확한 버전 고정
- 정기적인 보안 업데이트
- 호환성 검증을 통한 안전한 업그레이드

## 지원 및 문의

### 기술 지원
- GitHub Issues를 통한 버그 리포트
- 기술 문의: 개발팀 담당자

### 문서 업데이트
이 문서는 프로젝트 업데이트에 따라 지속적으로 갱신됩니다.

---

**최종 업데이트**: 2025-01-09  
**문서 버전**: 1.0.0  
**프로젝트 버전**: FireScout 3.0 HITL Frontend