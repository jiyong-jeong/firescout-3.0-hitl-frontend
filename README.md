# FireScout 3.0 HITL Frontend

## 개요

FireScout 3.0 HITL (Human-in-the-Loop) Frontend는 AI 기반 화재 감지 시스템에서 인간 운영자가 최종 판단을 내릴 수 있는 웹 인터페이스입니다.

## 주요 기능

- **실시간 화재 알람 모니터링**
- **인간 중심의 의사결정 지원**
- **3단계 알람 분류 시스템** (Pending / False Alarms / Confirmed)
- **자동 새로고침** (10초 간격)
- **감지 이미지 표시 및 분석**
- **반응형 웹 디자인**
- **JWT 기반 인증 시스템**

## 빠른 시작

### 1. 개발 환경 설정

```bash
# 저장소 클론
git clone https://github.com/your-org/firescout-3.0-hitl-frontend.git
cd firescout-3.0-hitl-frontend

# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

### 2. 환경 변수 설정

`.env` 파일을 생성하고 다음 변수를 설정하세요:

```env
VITE_PUBLIC_API_URL=http://localhost:8080
VITE_APP_VERSION=1.0.0
```

### 3. 빌드

```bash
# 프로덕션 빌드
npm run build

# 빌드 결과 미리보기
npm run preview
```

## Docker 배포

### 1. Docker 이미지 빌드

```bash
# 기본 빌드
docker build -t firescout-hitl-frontend .

# 환경 변수와 함께 빌드
docker build \
  --build-arg VITE_PUBLIC_API_URL=https://api.example.com \
  --build-arg APP_VERSION=1.0.0 \
  -t firescout-hitl-frontend .
```

### 2. 컨테이너 실행

```bash
# 포트 8080에서 실행
docker run -p 8080:80 firescout-hitl-frontend

# 백그라운드에서 실행
docker run -d -p 8080:80 --name hitl-frontend firescout-hitl-frontend
```

### 3. Docker Hub 이미지 사용

```bash
# 최신 이미지 사용
docker run -p 8080:80 alcheradev/firescout-3.0-hitl-frontend:latest

# 특정 버전 사용
docker run -p 8080:80 alcheradev/firescout-3.0-hitl-frontend:v1.0.0
```

## GitHub Actions를 통한 자동 배포

### 수동 배포 실행

1. GitHub 저장소의 **Actions** 탭 이동
2. **"Build and Push Docker Image"** 워크플로우 선택
3. **"Run workflow"** 클릭
4. 배포 옵션 입력:
   - **version**: 이미지 태그 (예: `1.0.0`, `latest`)
   - **api_url**: API 서버 URL
   - **build_env**: 빌드 환경 (`production`, `development`, `staging`)

### 배포 결과

- Docker 이미지가 `alcheradev/firescout-3.0-hitl-frontend` 저장소에 자동 업로드
- 빌드 정보 및 실행 명령어가 Actions 결과에 표시

## 기술 스택

### Frontend
- **React 19.0.0** - UI 라이브러리
- **TypeScript 5.9.3** - 정적 타입 검사
- **Vite 7.2.4** - 빌드 도구
- **React Router DOM 7.11.0** - 라우팅
- **SASS 1.97.1** - CSS 전처리기

### State Management
- **Zustand 5.0.9** - 상태 관리
- **React Query 5.90.16** - 서버 상태 관리

### HTTP & API
- **Axios 1.13.2** - HTTP 클라이언트
- **React Hook Form 7.69.0** - 폼 관리

### Development
- **ESLint** - 코드 품질 검사
- **TypeScript ESLint** - TypeScript 린팅

## 주요 화면

### 1. 로그인
- 사용자 인증
- JWT 토큰 기반 세션 관리

### 2. Alert Monitoring
- **Pending 탭**: 검토 대기 중인 알람 (감지시간 오래된 순)
- **False Alarms 탭**: 오경보로 분류된 알람 (7일 이내, 최신순)
- **Confirmed 탭**: 확인된 화재 알람 (30일 이내, 최신순)

### 3. 알람 상세 정보
- 카메라 정보 및 위치
- 감지 이미지 표시
- 시간 정보 (감지시간, 처리시간, 처리소요시간)
- 상태 변경 기능

## 설정 및 커스터마이징

### 환경별 설정

```typescript
// 개발 환경
VITE_PUBLIC_API_URL=http://localhost:8080

// QA 환경
VITE_PUBLIC_API_URL=https://qa-api.example.com

// 프로덕션 환경
VITE_PUBLIC_API_URL=https://api.example.com
```

### nginx 설정 커스터마이징

`conf/default.conf.template` 파일을 수정하여 nginx 설정을 변경할 수 있습니다.

## 알람 처리 워크플로우

1. **AI 감지**: 시스템이 잠재적 화재 상황 감지
2. **Pending 상태**: 인간 검토 대기열에 추가
3. **인간 검토**: 운영자가 이미지와 정보를 분석
4. **결정**:
   - **Confirm**: 실제 화재로 확인 → Confirmed 상태
   - **False**: 오경보로 판단 → False Alarms 상태

## 보안 기능

- **JWT 인증**: 안전한 사용자 인증
- **토큰 자동 만료**: 보안 강화
- **HTTPS 지원**: 데이터 암호화
- **CSP 헤더**: XSS 공격 방지

## 성능 최적화

- **자동 새로고침 최적화**: 데이터 변경 시에만 UI 업데이트
- **이미지 캐싱**: nginx를 통한 정적 파일 캐싱
- **Gzip 압축**: 네트워크 전송 최적화
- **코드 분할**: 필요한 코드만 로드

## 문제 해결

### 일반적인 문제

1. **API 연결 실패**
   ```bash
   # 환경 변수 확인
   echo $VITE_PUBLIC_API_URL
   
   # 네트워크 연결 확인
   curl $VITE_PUBLIC_API_URL/health
   ```

2. **Docker 빌드 실패**
   ```bash
   # Docker 로그 확인
   docker logs <container-id>
   
   # 빌드 캐시 정리
   docker builder prune
   ```

3. **인증 문제**
   - 브라우저의 개발자 도구에서 localStorage 확인
   - JWT 토큰 만료 여부 확인

## 추가 문서

- [기술 문서](./docs/TECHNICAL_DOCUMENTATION.md)
- [API 문서](./docs/API.md) *(별도 제공)*
- [배포 가이드](./docs/DEPLOYMENT.md) *(별도 제공)*

## 기여하기

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 지원

- **Issues**: [GitHub Issues](https://github.com/your-org/firescout-3.0-hitl-frontend/issues)
- **Email**: support@example.com
- **문서**: [기술 문서](./docs/TECHNICAL_DOCUMENTATION.md)

---

**버전**: 1.0.0  
**최종 업데이트**: 2025-01-09
