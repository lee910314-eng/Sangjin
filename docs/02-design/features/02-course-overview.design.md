# 오프라인 과정 개요 문서 Design Document

> **Summary**: 과정별 개요 정보를 7섹션 구조화 폼으로 입력하고 PPT 파일을 자동 생성하는 기능 설계
>
> **Project**: 교육 과정 관리 에이전트
> **Version**: 0.1.0
> **Author**: 교육기획팀
> **Date**: 2026-04-22
> **Status**: Draft
> **Planning Doc**: [02-course-overview.plan.md](../01-plan/features/02-course-overview.plan.md)

---

## Context Anchor

| Key | Value |
|-----|-------|
| **WHY** | 매번 PPT 직접 제작 → 시간 낭비 + 품질 불균일 |
| **WHO** | 교육기획담당자 |
| **RISK** | PPT 생성 라이브러리 레이아웃 한계 / 입력 필드 누락 시 문서 품질 저하 |
| **SUCCESS** | 과정 개요 문서 초안 생성 시간 ≤ 5분 / 모든 표준 섹션 자동 포함 |
| **SCOPE** | Phase 2: 과정 개요 입력 폼 + HTML 미리보기 + PPT 다운로드 |

---

## 1. Overview

### 1.1 Design Goals

- F-01 타임라인의 `course_id` 기반으로 기본 정보(일자·장소)를 자동 로드
- 7개 섹션을 단계별 스크롤 폼으로 입력 (탭 전환 없이 한 페이지에서)
- pptxgenjs로 서버리스 PPT 생성 (클라이언트 사이드 실행)
- 강사·모듈·타임테이블은 다중 행 추가/삭제 (동적 폼 필드)

### 1.2 Design Principles

- F-01 데이터와 단방향 연동: 과정 기본 정보를 읽어오되 독립적으로 저장
- PPT 생성은 순수 클라이언트 사이드 → 서버 부하 없음
- 자동 저장(30초)은 localStorage + bkend.ai 양쪽에 저장하여 데이터 손실 방지

---

## 2. Architecture

### 2.1 Architecture Selection

**Selected**: Option C — Pragmatic Balance  
**Rationale**: F-01과 동일한 Feature 폴더 구조 유지, 강사·모듈·타임테이블 동적 필드는 커스텀 훅으로 관리

### 2.2 Component Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│  app/(dashboard)/overview/[courseId]/page.tsx                    │
│    └─ <CourseOverviewPage />                                     │
├──────────────────────────────────────────────────────────────────┤
│  features/overview/components/                                   │
│    ├─ OverviewForm.tsx          ← 전체 폼 컨테이너 (7섹션)        │
│    ├─ sections/                                                  │
│    │   ├─ CoverSection.tsx      ← ①표지 (과정명·도메인·일자)       │
│    │   ├─ PurposeSection.tsx    ← ②목적·학습목표                  │
│    │   ├─ BasicInfoSection.tsx  ← ③기본정보 (F-01 자동 로드)      │
│    │   ├─ InstructorSection.tsx ← ④강사정보 (다중 추가)           │
│    │   ├─ ModuleSection.tsx     ← ⑤교육항목 (다중 행)             │
│    │   ├─ TimetableSection.tsx  ← ⑥타임테이블 (다중 행)           │
│    │   └─ EtcSection.tsx        ← ⑦기타안내                      │
│    ├─ OverviewPreview.tsx       ← HTML 미리보기 모달              │
│    └─ OverviewToolbar.tsx       ← 저장·미리보기·다운로드 버튼      │
├──────────────────────────────────────────────────────────────────┤
│  features/overview/hooks/                                        │
│    ├─ useOverviewForm.ts        ← 폼 상태 + 자동 저장             │
│    ├─ useOverviewMutation.ts    ← 저장·수정 API 호출              │
│    ├─ useDynamicFields.ts       ← 강사·모듈·타임테이블 다중 행 관리 │
│    └─ usePptExport.ts           ← pptxgenjs PPT 생성             │
├──────────────────────────────────────────────────────────────────┤
│  features/overview/api.ts       ← bkend.ai REST 호출             │
│  features/overview/types.ts     ← 타입 정의                      │
│  features/overview/pptTemplate.ts ← PPT 슬라이드 템플릿 정의      │
└──────────────────────────────────────────────────────────────────┘
```

### 2.3 Data Flow

```
페이지 진입 (/overview/[courseId])
  → useCourse(courseId) → GET /courses/:id → 기본 정보 로드
  → useOverviewForm 초기화 (기존 저장 데이터 또는 빈 폼)

폼 입력
  → useOverviewForm 상태 업데이트
  → 30초마다 localStorage 자동 저장

[저장] 클릭
  → useOverviewMutation.save() → POST/PUT /course_overviews
  → 강사·모듈·타임테이블 각각 저장

[PPT 다운로드] 클릭
  → usePptExport.generate() → pptxgenjs로 .pptx 생성
  → 브라우저 파일 다운로드
```

---

## 3. Data Model

### 3.1 타입 정의

```typescript
interface CourseOverview {
  id: string
  course_id: string
  purpose: string
  objectives: string[]
  target_audience?: string
  capacity?: number
  materials?: string
  contact?: string
  created_at: string
  updated_at: string
}

interface Instructor {
  id: string
  overview_id: string
  name: string
  organization?: string
  career?: string
  expertise?: string
  order: number
}

interface CourseModule {
  id: string
  overview_id: string
  module_name: string
  content: string
  order: number
}

interface TimetableEntry {
  id: string
  overview_id: string
  start_time: string   // HH:MM
  end_time: string     // HH:MM
  session_name: string
  content?: string
  format?: '강의' | '실습' | '토론' | '휴식'
  order: number
}
```

### 3.2 bkend.ai 컬렉션 스키마

**course_overviews**

| Field | Type | Required |
|-------|------|:--------:|
| `course_id` | String (ref) | ● |
| `purpose` | String | ● |
| `objectives` | Array\<String\> | ○ |
| `target_audience` | String | ○ |
| `capacity` | Number | ○ |
| `materials` | String | ○ |
| `contact` | String | ○ |

**course_instructors** / **course_modules** / **course_timetable**

공통 필드: `overview_id` (ref), `order` (Number) + 각 필드

---

## 4. API Specification

| Method | Path | Description |
|--------|------|-------------|
| GET | `/course_overviews?course_id={id}` | 과정 개요 조회 |
| POST | `/course_overviews` | 과정 개요 생성 |
| PUT | `/course_overviews/:id` | 과정 개요 수정 |
| GET | `/course_instructors?overview_id={id}` | 강사 목록 조회 |
| POST | `/course_instructors` | 강사 추가 |
| PUT | `/course_instructors/:id` | 강사 수정 |
| DELETE | `/course_instructors/:id` | 강사 삭제 |
| GET | `/course_modules?overview_id={id}` | 교육항목 목록 조회 |
| POST | `/course_modules` | 교육항목 추가 |
| PUT | `/course_modules/:id` | 교육항목 수정 |
| DELETE | `/course_modules/:id` | 교육항목 삭제 |
| GET | `/course_timetable?overview_id={id}` | 타임테이블 조회 |
| POST | `/course_timetable` | 타임테이블 행 추가 |
| PUT | `/course_timetable/:id` | 타임테이블 행 수정 |
| DELETE | `/course_timetable/:id` | 타임테이블 행 삭제 |

---

## 5. UI/UX Design

### 5.1 Screen Layout

```
┌─────────────────────────────────────────────────────────────┐
│  HEADER: ← 타임라인으로 | 리더십과정 — 과정 개요             │
├─────────────────────────────────────────────────────────────┤
│  TOOLBAR: [임시저장] [미리보기] [PPT 다운로드]               │
│           마지막 저장: 2분 전                                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ① 표지                                                     │
│     과정명: [리더십과정 (F-01에서 자동 로드)]                │
│     도메인: [전략▼]                                         │
│     실시 일자: [2026-03-15 ~ 03-16 (자동 로드)]             │
│                                                             │
│  ② 과정 목적                                                │
│     목적: [텍스트 에리어]                                   │
│     학습 목표: [+ 목표 추가]                                │
│     • 목표1 [×]  • 목표2 [×]                               │
│                                                             │
│  ③ 기본 정보 (F-01 자동 로드, 수정 가능)                    │
│     일자/시간: 2026-03-15 09:00~18:00                       │
│     장소: 서울 본사 3층                                     │
│     대상: [텍스트 인풋]  정원: [숫자 인풋]                  │
│                                                             │
│  ④ 강사 정보                         [+ 강사 추가]          │
│  ┌────────────────────────────────┐                        │
│  │ 강사명: [    ]  소속: [    ]   │ [×]                    │
│  │ 경력: [텍스트에리어]           │                        │
│  │ 전문분야: [    ]               │                        │
│  └────────────────────────────────┘                        │
│                                                             │
│  ⑤ 주요 교육 항목                    [+ 항목 추가]          │
│  | 모듈명 | 주요 내용 | [×] |                               │
│  | 리더십 개요 | 리더십의 정의... | [×] |                   │
│                                                             │
│  ⑥ 세부 타임테이블                   [+ 행 추가]           │
│  | 시작 | 종료 | 세션명 | 내용 | 형식▼ | [×] |             │
│                                                             │
│  ⑦ 기타 안내                                                │
│     준비물: [    ]  문의처: [    ]                          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 PPT 슬라이드 구성 (pptxgenjs)

```
슬라이드 1: 표지
  - 과정명 (중앙 H1)
  - 도메인 배지 + 실시 일자

슬라이드 2: 과정 목적
  - 목적 텍스트
  - 학습 목표 불릿 리스트

슬라이드 3: 기본 정보
  - 2컬럼 테이블: 항목|내용

슬라이드 4+: 강사 정보 (강사 1명당 1슬라이드, 최대 5슬라이드)
  - 강사명, 소속, 경력, 전문분야

슬라이드 N: 주요 교육 항목
  - 모듈별 테이블 (모듈명 | 주요 내용)

슬라이드 N+1: 세부 타임테이블
  - 시간표 테이블 (시작|종료|세션명|형식)
  - 항목 많으면 자동 분할 (슬라이드 추가)

슬라이드 마지막: 기타 안내
  - 준비물, 문의처
```

### 5.3 Component List

| Component | 위치 | 역할 |
|-----------|------|------|
| `CourseOverviewPage` | `app/(dashboard)/overview/[courseId]/page.tsx` | 페이지 루트 |
| `OverviewForm` | `features/overview/components/` | 7섹션 폼 컨테이너 |
| `InstructorSection` | `features/overview/components/sections/` | 강사 다중 입력 |
| `ModuleSection` | `features/overview/components/sections/` | 교육항목 다중 행 |
| `TimetableSection` | `features/overview/components/sections/` | 타임테이블 다중 행 |
| `OverviewPreview` | `features/overview/components/` | HTML 미리보기 모달 |

### 5.4 Page UI Checklist

#### 과정 개요 편집 페이지

- [ ] 헤더: 타임라인으로 돌아가기 링크
- [ ] 툴바: [임시저장] 버튼 + 마지막 저장 시간 표시
- [ ] 툴바: [미리보기] 버튼
- [ ] 툴바: [PPT 다운로드] 버튼
- [ ] 섹션①: 과정명 인풋 (F-01 자동 로드)
- [ ] 섹션①: 도메인 셀렉트
- [ ] 섹션①: 실시 일자 (F-01 자동 로드, 읽기 전용)
- [ ] 섹션②: 목적 텍스트에리어
- [ ] 섹션②: 학습목표 동적 리스트 (+ 추가, × 삭제)
- [ ] 섹션③: 일자·시간·장소 (F-01 자동 로드, 수정 가능)
- [ ] 섹션③: 대상 인풋, 정원 숫자 인풋
- [ ] 섹션④: 강사 카드 다중 (+ 강사 추가, × 삭제)
- [ ] 섹션④: 각 강사: 강사명·소속·경력·전문분야
- [ ] 섹션⑤: 교육항목 테이블 행 (모듈명·주요내용, + 추가, × 삭제)
- [ ] 섹션⑥: 타임테이블 테이블 행 (시작·종료·세션명·내용·형식, + 추가, × 삭제)
- [ ] 섹션⑦: 준비물 인풋, 문의처 인풋

#### HTML 미리보기 모달

- [ ] 슬라이드 구조 HTML로 렌더링 (7섹션)
- [ ] [닫기] 버튼
- [ ] [PPT 다운로드] 버튼 (미리보기에서도 가능)

---

## 6. Error Handling

| 상황 | 처리 |
|------|------|
| F-01 course_id 없음 | "과정을 찾을 수 없습니다" + 타임라인으로 이동 |
| PPT 생성 실패 | "PPT 생성 중 오류 발생. 다시 시도해주세요" 토스트 |
| 자동 저장 실패 | 조용히 재시도, 3회 실패 시 "저장 실패" 경고 배너 |
| 강사 최대(5명) 초과 추가 | "강사는 최대 5명까지 추가할 수 있습니다" |

---

## 7. Security Considerations

- [ ] `courseId` URL 파라미터 유효성 검증 (UUID 형식)
- [ ] 다른 사용자의 과정 개요 접근 시 403 처리
- [ ] 파일 다운로드는 클라이언트 사이드 only (서버 저장 없음)

---

## 8. Test Plan

### 8.1 L1: API 테스트

| # | Endpoint | Method | 기대 결과 |
|---|----------|--------|---------|
| 1 | /course_overviews?course_id=X | GET | 200, 해당 과정 개요 반환 |
| 2 | /course_overviews | POST | 201, 생성된 개요 반환 |
| 3 | /course_instructors | POST | 201, 강사 추가 |
| 4 | /course_instructors/:id | DELETE | 200, 삭제 확인 |

### 8.2 L2: UI 액션 테스트

| # | 화면 | 액션 | 기대 결과 |
|---|------|------|---------|
| 1 | 과정 개요 페이지 | 로드 | F-01 데이터 자동 채워짐 |
| 2 | 섹션④ | 강사 추가 클릭 | 빈 강사 카드 추가 |
| 3 | 섹션④ | 강사 × 클릭 | 해당 강사 카드 삭제 |
| 4 | 툴바 | [PPT 다운로드] 클릭 | .pptx 파일 다운로드 |
| 5 | 툴바 | [미리보기] 클릭 | HTML 미리보기 모달 표시 |

### 8.3 L3: E2E 시나리오

| # | 시나리오 | 흐름 |
|---|---------|------|
| 1 | 과정 개요 전체 작성 | 타임라인 → 과정 블록 → [개요 작성] → 7섹션 입력 → 저장 → PPT 다운로드 |
| 2 | 자동 저장 복구 | 페이지 이탈 후 재진입 → 이전 작성 내용 복원 |

---

## 9. Clean Architecture — 레이어 배정

| 컴포넌트 | 레이어 | 위치 |
|---------|-------|------|
| `CourseOverviewPage`, 섹션 컴포넌트 | Presentation | `src/features/overview/components/` |
| `useOverviewForm`, `useDynamicFields`, `usePptExport` | Application | `src/features/overview/hooks/` |
| `CourseOverview`, `Instructor`, `CourseModule`, `TimetableEntry` | Domain | `src/features/overview/types.ts` |
| API 함수, `pptTemplate.ts` | Infrastructure | `src/features/overview/api.ts`, `pptTemplate.ts` |

---

## 10. Implementation Guide

### 11.1 File Structure

```
src/features/overview/
├── components/
│   ├── OverviewForm.tsx
│   ├── OverviewPreview.tsx
│   ├── OverviewToolbar.tsx
│   └── sections/
│       ├── CoverSection.tsx
│       ├── PurposeSection.tsx
│       ├── BasicInfoSection.tsx
│       ├── InstructorSection.tsx
│       ├── ModuleSection.tsx
│       ├── TimetableSection.tsx
│       └── EtcSection.tsx
├── hooks/
│   ├── useOverviewForm.ts
│   ├── useOverviewMutation.ts
│   ├── useDynamicFields.ts
│   └── usePptExport.ts
├── api.ts
├── types.ts
└── pptTemplate.ts
```

### 11.2 Implementation Order

1. [ ] `types.ts` — 타입 정의
2. [ ] `api.ts` — API 함수
3. [ ] `hooks/useDynamicFields.ts` — 다중 행 관리
4. [ ] `hooks/useOverviewForm.ts` — 폼 상태 + 자동 저장
5. [ ] 섹션 컴포넌트 7개 순차 구현
6. [ ] `OverviewForm.tsx` — 섹션 조합
7. [ ] `pptTemplate.ts` — PPT 슬라이드 정의
8. [ ] `hooks/usePptExport.ts` — PPT 생성
9. [ ] `OverviewPreview.tsx` — HTML 미리보기
10. [ ] `OverviewToolbar.tsx` — 저장·미리보기·다운로드

### 11.3 Session Guide

| Module | Scope Key | 설명 | 예상 턴 |
|--------|-----------|------|:------:|
| 데이터 + 훅 | `module-1` | types + api + hooks | 15~20 |
| 섹션 UI | `module-2` | 7개 섹션 컴포넌트 | 25~30 |
| PPT 생성 | `module-3` | pptTemplate + usePptExport + Preview | 20~25 |

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-04-22 | 초안 작성 | 교육기획팀 |
