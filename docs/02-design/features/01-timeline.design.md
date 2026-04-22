# 오프라인 과정 타임라인 Design Document

> **Summary**: 5개 도메인 오프라인 교육 과정을 간트차트 기반 타임라인으로 시각화하고 CRUD 하는 기능의 설계
>
> **Project**: 교육 과정 관리 에이전트
> **Version**: 0.1.0
> **Author**: 교육기획팀
> **Date**: 2026-04-22
> **Status**: Draft
> **Planning Doc**: [01-timeline.plan.md](../01-plan/features/01-timeline.plan.md)

---

## Context Anchor

| Key | Value |
|-----|-------|
| **WHY** | 분산된 과정 일정 취합 비효율 → 일정 충돌·누락 위험 |
| **WHO** | 교육기획담당자, 교육기획팀장 |
| **RISK** | 다수 과정 동시 표시 시 UI 가독성 저하 |
| **SUCCESS** | 5개 도메인 전체 과정 타임라인 한 화면 조회 + 과정 CRUD 1분 이내 완료 |
| **SCOPE** | Phase 1: 타임라인 뷰 + 기본 CRUD / Phase 2: 필터·검색 고도화 |

---

## 1. Overview

### 1.1 Design Goals

- 5개 도메인 과정 일정을 도메인 행으로 구분하는 간트차트 UI 구현
- bkend.ai REST API와 React Query로 실시간 데이터 동기화
- 과정 CRUD가 모달 기반으로 타임라인 이탈 없이 처리
- F-00 파일 업로드 결과가 자동 반영되는 연동 구조

### 1.2 Design Principles

- Feature 폴더 격리: `src/features/timeline/` 내에서 자급자족
- API 호출은 `api.ts` 한 곳에서만 → 엔드포인트 변경 시 단일 수정
- 차트 렌더링 로직과 CRUD 로직을 커스텀 훅으로 분리

---

## 2. Architecture

### 2.1 Architecture Selection

| Criteria | Option A: Minimal | Option B: Clean | **Option C: Pragmatic** |
|----------|:-:|:-:|:-:|
| New Files | 3 | 12 | **6** |
| Modified Files | 2 | 4 | **2** |
| Complexity | Low | High | **Medium** |
| Maintainability | Medium | High | **High** |
| Effort | Low | High | **Medium** |

**Selected**: Option C — Pragmatic Balance  
**Rationale**: 팀 내부용 소규모 앱이므로 DI·레이어 분리보다 Feature 폴더 자급자족 구조가 실용적

### 2.2 Component Diagram

```
┌─────────────────────────────────────────────────────────────┐
│  app/(dashboard)/page.tsx                                   │
│    └─ <TimelinePage />                                      │
├─────────────────────────────────────────────────────────────┤
│  features/timeline/components/                              │
│    ├─ TimelineChart.tsx     ← 간트차트 렌더링               │
│    ├─ DomainRow.tsx         ← 도메인별 행 + 과정 블록        │
│    ├─ CourseBlock.tsx       ← 과정 블록 (클릭 → 상세)        │
│    ├─ CourseFormModal.tsx   ← 과정 등록/수정 모달            │
│    ├─ CourseDetailPanel.tsx ← 사이드 상세 패널               │
│    └─ TimelineToolbar.tsx   ← 뷰 전환 + 필터 + 검색          │
├─────────────────────────────────────────────────────────────┤
│  features/timeline/hooks/                                   │
│    ├─ useCourses.ts         ← 과정 목록 조회 (React Query)   │
│    ├─ useCourseMutation.ts  ← 과정 CUD (생성·수정·삭제)      │
│    └─ useTimelineView.ts   ← 뷰 상태 (연/월/주, 날짜 범위)  │
├─────────────────────────────────────────────────────────────┤
│  features/timeline/api.ts   ← bkend.ai REST 호출            │
│  features/timeline/types.ts ← Course, Domain 타입           │
└─────────────────────────────────────────────────────────────┘
         │ REST API
         ▼
┌────────────────────┐
│  bkend.ai          │
│  /courses 컬렉션   │
└────────────────────┘
```

### 2.3 Data Flow

```
타임라인 진입
  → useCourses() → GET /courses → 데이터 캐시
  → TimelineChart 렌더링 (도메인별 행, 날짜축)

과정 등록
  → CourseFormModal 열림
  → 폼 submit → useCourseMutation.create()
  → POST /courses → 성공
  → React Query 캐시 무효화 → 타임라인 자동 갱신
```

---

## 3. Data Model

### 3.1 Course 타입

```typescript
type Domain = '전략' | '재무' | 'HR' | 'SCM' | '마케팅'
type CourseStatus = '예정' | '진행중' | '완료' | '취소'

interface Course {
  id: string
  domain: Domain
  course_name: string
  start_date: string        // YYYY-MM-DD
  end_date: string          // YYYY-MM-DD
  start_time?: string       // HH:MM
  end_time?: string         // HH:MM
  venue?: string
  expected_participants?: number
  description?: string
  status: CourseStatus
  created_at: string
  updated_at: string
}

interface CourseFormData {
  domain: Domain
  course_name: string
  start_date: string
  end_date: string
  start_time?: string
  end_time?: string
  venue?: string
  expected_participants?: number
  description?: string
  status: CourseStatus
}
```

### 3.2 bkend.ai 컬렉션 스키마 (courses)

| Field | Type | Required | Description |
|-------|------|:--------:|-------------|
| `_id` | ObjectId | auto | 시스템 생성 |
| `domain` | String | ● | 도메인 (enum) |
| `course_name` | String | ● | 과정명 |
| `start_date` | String | ● | 시작일 YYYY-MM-DD |
| `end_date` | String | ● | 종료일 YYYY-MM-DD |
| `start_time` | String | ○ | 시작 시간 HH:MM |
| `end_time` | String | ○ | 종료 시간 HH:MM |
| `venue` | String | ○ | 장소 |
| `expected_participants` | Number | ○ | 예상 수강생 수 |
| `description` | String | ○ | 과정 설명 |
| `status` | String | ● | 예정·진행중·완료·취소 |
| `createdBy` | String | auto | 생성자 ID |
| `createdAt` | Date | auto | 생성 일시 |
| `updatedAt` | Date | auto | 수정 일시 |

---

## 4. API Specification

### 4.1 bkend.ai 자동 생성 REST API (courses 컬렉션)

| Method | Path | Description | Auth |
|--------|------|-------------|:----:|
| GET | `/courses` | 전체 과정 목록 조회 (필터·정렬 지원) | 필요 |
| GET | `/courses/:id` | 과정 상세 조회 | 필요 |
| POST | `/courses` | 과정 생성 | 필요 |
| PUT | `/courses/:id` | 과정 수정 | 필요 |
| DELETE | `/courses/:id` | 과정 삭제 | 필요 |

### 4.2 주요 쿼리 파라미터

```
GET /courses?domain=전략               ← 도메인 필터
GET /courses?status=예정               ← 상태 필터
GET /courses?search=리더십              ← 과정명 검색
GET /courses?start_date[gte]=2026-01-01&end_date[lte]=2026-12-31  ← 기간 필터
GET /courses?sort=start_date&order=asc  ← 정렬
```

### 4.3 응답 형식

```json
// GET /courses 응답
{
  "data": [
    {
      "id": "...",
      "domain": "전략",
      "course_name": "리더십과정",
      "start_date": "2026-03-15",
      "end_date": "2026-03-16",
      "start_time": "09:00",
      "venue": "서울 본사 3층",
      "status": "예정"
    }
  ],
  "pagination": { "total": 24, "page": 1, "limit": 100 }
}

// 에러 응답
{
  "error": { "code": "VALIDATION_ERROR", "message": "...", "details": { "fieldErrors": {} } }
}
```

---

## 5. UI/UX Design

### 5.1 Screen Layout

```
┌─────────────────────────────────────────────────────────────┐
│  HEADER: 교육 과정 관리 | [파일 업로드] 버튼                   │
├─────────────────────────────────────────────────────────────┤
│  TOOLBAR: [연간▼] [월간] [주간]  [검색...]  [도메인 필터▼]  [+과정 추가] │
├──────────┬──────────────────────────────────────────────────┤
│ 전략  🔵  │ ████ 리더십과정(3/15~16)  ░░░░░░░░░░░░░░░        │
│ 재무  🟢  │ ░░░░░░░░░░░ ████ 재무분석(4/20~21) ░░░░░          │
│ HR   🟠  │ ░░░░░ ████ 채용전략(4/1~2) ░░░░░░░░░░░░░          │
│ SCM  🟣  │ ░░░░░░░░░░░░░░░░░░░ ████ SCM기초(5/10) ░░        │
│ 마케팅🔴  │ ████ 브랜드(3/1~2) ░░░░░░░░░░ ████ 디지털(5/1~2) │
├──────────┴──────────────────────────────────────────────────┤
│  DATE AXIS: 1월  2월  3월  4월  5월  6월  ...               │
└─────────────────────────────────────────────────────────────┘

[과정 블록 클릭 시] 오른쪽에 사이드 패널 슬라이드인:
┌────────────────────┐
│ 리더십과정          │
│ 도메인: 전략        │
│ 일자: 3/15~16       │
│ 장소: 본사 3층      │
│ 수강생: 30명        │
│ [수정] [삭제]       │
│ [개요 작성] [결과 입력] │
└────────────────────┘
```

### 5.2 User Flow

```
타임라인 진입 → 연간 뷰 기본 표시
  ├─ 뷰 전환 (연/월/주) → 날짜 축 및 블록 크기 조정
  ├─ 도메인 필터 → 특정 도메인만 표시
  ├─ 검색 → 과정명 실시간 필터링
  ├─ [+과정 추가] → CourseFormModal 열림 → 저장 → 타임라인 갱신
  └─ 과정 블록 클릭 → 사이드 패널
          ├─ [수정] → CourseFormModal (기존 데이터 채워진 채)
          ├─ [삭제] → 삭제 확인 다이얼로그 → 삭제 → 타임라인 갱신
          ├─ [개요 작성] → /overview/{id} 이동 (F-02)
          └─ [결과 입력] → /result/{id} 이동 (F-03)
```

### 5.3 Component List

| Component | 위치 | 역할 |
|-----------|------|------|
| `TimelinePage` | `app/(dashboard)/page.tsx` | 페이지 루트, 레이아웃 |
| `TimelineChart` | `features/timeline/components/` | 간트차트 전체 컨테이너 |
| `DomainRow` | `features/timeline/components/` | 도메인별 행 + 과정 블록 배치 |
| `CourseBlock` | `features/timeline/components/` | 개별 과정 블록 |
| `CourseFormModal` | `features/timeline/components/` | 과정 등록/수정 모달 |
| `CourseDetailPanel` | `features/timeline/components/` | 사이드 상세 패널 |
| `TimelineToolbar` | `features/timeline/components/` | 뷰 전환·필터·검색 |

### 5.4 Page UI Checklist

#### 타임라인 메인 화면

- [ ] 툴바: 연간/월간/주간 뷰 전환 탭 (3개)
- [ ] 툴바: 과정명 검색 인풋
- [ ] 툴바: 도메인 필터 드롭다운 (전략/재무/HR/SCM/마케팅 체크박스)
- [ ] 툴바: [+ 과정 추가] 버튼
- [ ] 타임라인: 도메인별 5개 행 (도메인명 + 색상 인디케이터)
- [ ] 타임라인: 날짜 축 (연간=월 단위, 월간=주 단위, 주간=일 단위)
- [ ] 타임라인: 오늘 날짜 기준선 (세로 점선)
- [ ] 타임라인: 과정 블록 (과정명 텍스트 + 도메인 색상)
- [ ] 과정 블록: 호버 시 툴팁 (날짜·장소·수강생)

#### 과정 상세 사이드 패널

- [ ] 과정명 (H2)
- [ ] 도메인 배지 (색상 포함)
- [ ] 일자/시간 표시
- [ ] 장소 표시
- [ ] 예상 수강생 수 표시
- [ ] 상태 배지 (예정/진행중/완료/취소)
- [ ] [수정] 버튼
- [ ] [삭제] 버튼
- [ ] [개요 작성] 링크 버튼 (F-02 이동)
- [ ] [결과 입력] 링크 버튼 (F-03 이동)

#### 과정 등록/수정 모달

- [ ] 과정명 텍스트 인풋 (필수)
- [ ] 도메인 셀렉트 (전략/재무/HR/SCM/마케팅, 필수)
- [ ] 시작일 날짜 피커 (필수)
- [ ] 종료일 날짜 피커 (필수)
- [ ] 시작 시간 인풋 HH:MM (선택)
- [ ] 종료 시간 인풋 HH:MM (선택)
- [ ] 장소 텍스트 인풋 (선택)
- [ ] 예상 수강생 수 숫자 인풋 (선택)
- [ ] 상태 셀렉트 (예정/진행중/완료/취소)
- [ ] 과정 설명 텍스트에리어 (선택)
- [ ] [저장] 버튼 (필수 미입력 시 비활성)
- [ ] [취소] 버튼
- [ ] 필수 필드 미입력 시 인라인 오류 메시지

---

## 6. Error Handling

| Code | 상황 | 처리 방법 |
|------|------|---------|
| 400 | 필수 필드 누락·형식 오류 | 모달 내 인라인 오류 메시지 |
| 401 | 인증 만료 | 로그인 페이지 리다이렉트 |
| 404 | 삭제된 과정 접근 | "존재하지 않는 과정" 토스트 |
| 500 | 서버 오류 | "일시적 오류, 다시 시도해주세요" 토스트 |
| Network | 네트워크 오류 | "연결 확인 후 재시도" 토스트 + 재시도 버튼 |

---

## 7. Security Considerations

- [ ] bkend.ai JWT 토큰 인증 (Authorization 헤더)
- [ ] 과정 CRUD는 인증된 내부 사용자만 접근
- [ ] 입력값 XSS 방지 (React 기본 이스케이프 + 서버 검증)
- [ ] 삭제 시 소프트 삭제 또는 확인 다이얼로그 필수

---

## 8. Test Plan

### 8.1 L1: API 테스트 시나리오

| # | Endpoint | Method | 테스트 내용 | 기대 상태 |
|---|----------|--------|-----------|---------|
| 1 | /courses | GET | 전체 과정 목록 반환 | 200, `.data` 배열 |
| 2 | /courses?domain=전략 | GET | 도메인 필터 동작 | 200, 전략 과정만 |
| 3 | /courses | POST | 유효한 데이터로 과정 생성 | 201, `.data.id` 존재 |
| 4 | /courses | POST | 필수 필드 누락 | 400, `fieldErrors` 포함 |
| 5 | /courses/:id | PUT | 과정 수정 | 200, 수정된 데이터 반환 |
| 6 | /courses/:id | DELETE | 과정 삭제 | 200, 이후 GET 404 |
| 7 | /courses | GET | 인증 없이 접근 | 401 |

### 8.2 L2: UI 액션 테스트 시나리오

| # | 화면 | 액션 | 기대 결과 |
|---|------|------|---------|
| 1 | 타임라인 | 페이지 로드 | 5개 도메인 행 + 과정 블록 표시 |
| 2 | 타임라인 | 월간 뷰 전환 | 날짜 축 변경, 블록 크기 조정 |
| 3 | 타임라인 | 도메인 필터 선택 | 선택 도메인만 표시 |
| 4 | 타임라인 | 과정 블록 클릭 | 상세 사이드 패널 표시 |
| 5 | 모달 | 필수 필드 비워서 저장 | 인라인 오류 메시지 표시 |
| 6 | 모달 | 정상 입력 후 저장 | 모달 닫힘, 타임라인에 새 블록 표시 |

### 8.3 L3: E2E 시나리오

| # | 시나리오 | 흐름 | 성공 기준 |
|---|---------|------|---------|
| 1 | 과정 전체 생명주기 | 로그인 → 타임라인 → 과정 추가 → 확인 → 수정 → 확인 → 삭제 | 각 단계 정상 반영 |
| 2 | 필터 검색 | 도메인 필터 → 과정명 검색 → 결과 확인 | 필터 조합 정상 동작 |

### 8.4 Seed Data

| Entity | 최소 수 | 필수 필드 |
|--------|:------:|---------|
| courses | 10개 | domain (5종 각 2개), course_name, start_date, end_date, status |

---

## 9. Clean Architecture — 레이어 배정

| 컴포넌트 | 레이어 | 위치 |
|---------|-------|------|
| `TimelinePage` | Presentation | `src/app/(dashboard)/page.tsx` |
| `TimelineChart`, `DomainRow`, `CourseBlock` | Presentation | `src/features/timeline/components/` |
| `CourseFormModal`, `CourseDetailPanel` | Presentation | `src/features/timeline/components/` |
| `useCourses`, `useCourseMutation`, `useTimelineView` | Application | `src/features/timeline/hooks/` |
| `Course`, `Domain`, `CourseStatus` 타입 | Domain | `src/features/timeline/types.ts` |
| `fetchCourses`, `createCourse`, `updateCourse`, `deleteCourse` | Infrastructure | `src/features/timeline/api.ts` |
| `bkendClient` | Infrastructure | `src/lib/bkend.ts` |

---

## 10. Coding Conventions

| 항목 | 적용 규칙 |
|------|---------|
| 컴포넌트 네이밍 | PascalCase (`TimelineChart`) |
| 훅 네이밍 | `use` 접두사 camelCase (`useCourses`) |
| 파일 구조 | Feature 폴더 내 self-contained |
| 상태 관리 | React Query (서버 상태) + useState (UI 상태) |
| 에러 처리 | try-catch → toast 알림 |

---

## 11. Implementation Guide

### 11.1 File Structure

```
src/
├── app/
│   └── (dashboard)/
│       └── page.tsx              ← 타임라인 페이지
├── features/
│   └── timeline/
│       ├── components/
│       │   ├── TimelineChart.tsx
│       │   ├── DomainRow.tsx
│       │   ├── CourseBlock.tsx
│       │   ├── CourseFormModal.tsx
│       │   ├── CourseDetailPanel.tsx
│       │   └── TimelineToolbar.tsx
│       ├── hooks/
│       │   ├── useCourses.ts
│       │   ├── useCourseMutation.ts
│       │   └── useTimelineView.ts
│       ├── api.ts
│       └── types.ts
└── lib/
    └── bkend.ts                  ← bkend.ai 클라이언트
```

### 11.2 Implementation Order

1. [ ] `lib/bkend.ts` — bkend.ai 클라이언트 설정
2. [ ] `features/timeline/types.ts` — 타입 정의
3. [ ] `features/timeline/api.ts` — API 함수
4. [ ] `features/timeline/hooks/useCourses.ts` — 목록 조회
5. [ ] `features/timeline/hooks/useCourseMutation.ts` — CUD
6. [ ] `features/timeline/hooks/useTimelineView.ts` — 뷰 상태
7. [ ] `TimelineToolbar.tsx` — 뷰 전환·필터·검색
8. [ ] `DomainRow.tsx` + `CourseBlock.tsx` — 타임라인 렌더링
9. [ ] `TimelineChart.tsx` — 전체 조합
10. [ ] `CourseFormModal.tsx` — 등록/수정 폼
11. [ ] `CourseDetailPanel.tsx` — 상세 패널
12. [ ] `app/(dashboard)/page.tsx` — 페이지 조합

### 11.3 Session Guide

#### Module Map

| Module | Scope Key | 설명 | 예상 턴 |
|--------|-----------|------|:------:|
| 데이터 레이어 | `module-1` | types + api + hooks 3개 | 15~20 |
| 타임라인 UI | `module-2` | Chart + Row + Block 컴포넌트 | 20~25 |
| CRUD UI | `module-3` | FormModal + DetailPanel + Toolbar | 20~25 |

#### Recommended Session Plan

| 세션 | 범위 | Scope | 예상 턴 |
|------|------|-------|:------:|
| Session 1 | Plan + Design | 전체 | 30~35 |
| Session 2 | Do | `--scope module-1` | 20~25 |
| Session 3 | Do | `--scope module-2,module-3` | 30~40 |
| Session 4 | Check + Report | 전체 | 25~30 |

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-04-22 | 초안 작성 (Option C 선택) | 교육기획팀 |
