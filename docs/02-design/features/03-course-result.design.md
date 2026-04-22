# 오프라인 과정 결과 보고서 Design Document

> **Summary**: 수강생 데이터·서베이 결과를 입력하고 Claude AI 키워드 분석 + Recharts 차트를 포함한 결과 보고서를 자동 생성하는 기능 설계
>
> **Project**: 교육 과정 관리 에이전트
> **Version**: 0.1.0
> **Author**: 교육기획팀
> **Date**: 2026-04-22
> **Status**: Draft
> **Planning Doc**: [03-course-result.plan.md](../01-plan/features/03-course-result.plan.md)

---

## Context Anchor

| Key | Value |
|-----|-------|
| **WHY** | 수작업 결과 분석 → 2~3일 소요 + 분석 품질 불균일 |
| **WHO** | 교육기획담당자 (입력), 교육기획팀장 (열람·보고) |
| **RISK** | AI 키워드 추출 정확도 / 서베이 텍스트 양이 적을 때 분석 신뢰도 |
| **SUCCESS** | 결과 보고서 초안 생성 ≤ 1시간 / 키워드 추출 정확도 ≥ 80% |
| **SCOPE** | Phase 3: 수강생 데이터 + 서베이 AI 분석 + 차트 + 보고서 다운로드 |

---

## 1. Overview

### 1.1 Design Goals

- 수강생 입력은 개별 폼 + CSV 일괄 업로드 2가지 경로 제공
- AI 분석은 버튼 클릭 시에만 실행 (자동 실행 금지 — 비용 통제)
- Recharts로 4종 차트 구현 (조직별 바, 연차별 파이, 성별 도넛, 만족도 분포 바)
- PDF 다운로드는 HTML → 인쇄 CSS로 구현 (puppeteer 없이 클라이언트 사이드)

### 1.2 Design Principles

- AI 분석 결과는 반드시 수동 수정 가능하게 노출 (신뢰성 확보)
- 보고서 생성은 수강생·서베이·키워드 데이터를 조합하여 클라이언트에서 렌더링
- 개인정보: 보고서에는 집계 데이터만 표시 (개인 식별 행 미노출)

---

## 2. Architecture

### 2.1 Architecture Selection

**Selected**: Option C — Pragmatic Balance  
**Rationale**: AI API 호출 + 차트 + PDF 세 가지 복잡한 기능이 Feature 훅으로 분리되어야 테스트·유지보수 가능

### 2.2 Component Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│  app/(dashboard)/result/[courseId]/page.tsx                      │
│    └─ <CourseResultPage />                                       │
├──────────────────────────────────────────────────────────────────┤
│  features/result/components/                                     │
│    ├─ ResultTabs.tsx             ← 3탭 (수강생/서베이/과정내용)   │
│    ├─ participants/                                              │
│    │   ├─ ParticipantTable.tsx  ← 수강생 목록 테이블             │
│    │   ├─ ParticipantForm.tsx   ← 개별 입력 폼                   │
│    │   ├─ CsvUpload.tsx         ← CSV 업로드 + 오류 표시         │
│    │   └─ ParticipantCharts.tsx ← 조직별/연차별/성별 차트        │
│    ├─ survey/                                                    │
│    │   ├─ SurveyInputTable.tsx  ← 만족도+의견 입력 테이블        │
│    │   ├─ SatisfactionChart.tsx ← 만족도 분포 바 차트            │
│    │   ├─ KeywordAnalysis.tsx   ← AI 분석 결과 + 수동 수정       │
│    │   └─ KeywordChart.tsx      ← 키워드 빈도 바 차트            │
│    ├─ ReportPreview.tsx         ← HTML 보고서 미리보기           │
│    └─ ResultToolbar.tsx         ← 저장·AI분석·보고서생성 버튼    │
├──────────────────────────────────────────────────────────────────┤
│  features/result/hooks/                                          │
│    ├─ useParticipants.ts        ← 수강생 CRUD + CSV 파싱         │
│    ├─ useSurveys.ts             ← 서베이 CRUD                    │
│    ├─ useKeywordAnalysis.ts     ← Claude API 호출 + 결과 관리    │
│    ├─ useResultCharts.ts        ← 차트 데이터 계산               │
│    └─ useReportExport.ts        ← PDF 인쇄 + PPT 생성            │
├──────────────────────────────────────────────────────────────────┤
│  features/result/api.ts         ← bkend.ai REST + Claude API    │
│  features/result/types.ts       ← 타입 정의                     │
└──────────────────────────────────────────────────────────────────┘
```

### 2.3 Data Flow

```
[수강생 탭]
CSV 업로드 → 클라이언트 파싱 → 미리보기 테이블 → 일괄 저장
              또는 개별 폼 입력 → 저장

[서베이 탭]
만족도·의견 입력 → 저장
[AI 분석 시작] 버튼 클릭
  → useKeywordAnalysis.analyze()
  → POST /api/ai/analyze-keywords (Next.js API Route)
    → Claude API 호출 (claude-sonnet-4-6)
    → 키워드 JSON 반환
  → survey_keywords 테이블 저장
  → 키워드 차트 자동 갱신

[보고서 생성]
  → useReportExport.generatePdf()
  → 차트 이미지 캡처 (html2canvas)
  → HTML 보고서 렌더링 → window.print() → PDF
```

---

## 3. Data Model

### 3.1 타입 정의

```typescript
interface Participant {
  id: string
  course_id: string
  company?: string
  years_of_experience?: number
  gender?: '남성' | '여성' | '미응답'
  department?: string
  completed: boolean
}

interface Survey {
  id: string
  course_id: string
  participant_id?: string
  satisfaction_score: number  // 1~5
  opinion_text?: string
}

interface SurveyKeyword {
  id: string
  course_id: string
  keyword: string
  category: '긍정' | '부정' | '개선제안'
  frequency: number
  is_manual: boolean
}

// 차트 집계 타입
interface ParticipantStats {
  totalCount: number
  completedCount: number
  byDepartment: { department: string; count: number }[]
  byExperience: { range: string; count: number }[]
  byGender: { gender: string; count: number }[]
}

interface SurveyStats {
  averageScore: number
  scoreDistribution: { score: number; count: number }[]
}
```

### 3.2 bkend.ai 컬렉션 스키마

**course_participants**

| Field | Type | Required |
|-------|------|:--------:|
| `course_id` | String (ref) | ● |
| `company` | String | ○ |
| `years_of_experience` | Number | ○ |
| `gender` | String (enum) | ○ |
| `department` | String | ○ |
| `completed` | Boolean | ● |

**course_surveys**

| Field | Type | Required |
|-------|------|:--------:|
| `course_id` | String (ref) | ● |
| `participant_id` | String | ○ |
| `satisfaction_score` | Number (1~5) | ● |
| `opinion_text` | String | ○ |

**survey_keywords**

| Field | Type | Required |
|-------|------|:--------:|
| `course_id` | String (ref) | ● |
| `keyword` | String | ● |
| `category` | String (enum) | ● |
| `frequency` | Number | ● |
| `is_manual` | Boolean | ● |

---

## 4. API Specification

### 4.1 bkend.ai 자동 생성 REST API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/course_participants?course_id={id}` | 수강생 목록 |
| POST | `/course_participants` | 수강생 추가 |
| POST | `/course_participants/bulk` | 수강생 일괄 추가 (CSV) |
| PUT | `/course_participants/:id` | 수강생 수정 |
| DELETE | `/course_participants/:id` | 수강생 삭제 |
| GET | `/course_surveys?course_id={id}` | 서베이 목록 |
| POST | `/course_surveys` | 서베이 추가 |
| PUT | `/course_surveys/:id` | 서베이 수정 |
| GET | `/survey_keywords?course_id={id}` | 키워드 목록 |
| POST | `/survey_keywords` | 키워드 저장 (AI 분석 결과) |
| PUT | `/survey_keywords/:id` | 키워드 수동 수정 |
| DELETE | `/survey_keywords/:id` | 키워드 삭제 |

### 4.2 Claude API 연동 (Next.js API Route)

```
POST /api/ai/analyze-keywords

Request:
{
  "course_name": "리더십과정",
  "opinions": ["강사님이 열정적이었습니다", "시간이 부족했습니다", ...]
}

Response:
{
  "positive": [{"keyword": "강사 전문성", "frequency": 12}],
  "negative": [{"keyword": "시간 부족", "frequency": 5}],
  "suggestion": [{"keyword": "실습 추가", "frequency": 8}]
}
```

**Claude API 설정**:
- Model: `claude-sonnet-4-6`
- Max tokens: 2000
- 의견 10건 미만 시 호출 차단 + 경고

---

## 5. UI/UX Design

### 5.1 Screen Layout

```
┌─────────────────────────────────────────────────────────────┐
│  HEADER: ← 타임라인 | 리더십과정 — 결과 보고서               │
├─────────────────────────────────────────────────────────────┤
│  TOOLBAR: [저장]  [AI 분석 시작]  [보고서 생성 ▼]           │
├─────────────────────────────────────────────────────────────┤
│  [수강생] [서베이] [과정 내용]  ← 탭                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  [수강생 탭]                                                │
│  ┌──────────────────────┐  ┌──────────────────────────┐   │
│  │ + 수강생 추가        │  │ 📎 CSV 업로드            │   │
│  └──────────────────────┘  └──────────────────────────┘   │
│                                                             │
│  수강생 목록 테이블:                                         │
│  | 회사 | 연차 | 성별 | 조직명 | 수료 | [수정][삭제] |      │
│                                                             │
│  ─── 수강생 현황 차트 ───                                   │
│  [조직별 바 차트] [연차별 파이] [성별 도넛]                  │
│  총 24명 · 수료 22명 · 수료율 91.7%                         │
│                                                             │
│  [서베이 탭]                                                │
│  만족도 입력 테이블: | 만족도(1~5) | 의견 | [삭제] |        │
│  만족도 평균: 4.3점  [만족도 분포 차트]                     │
│                                                             │
│  AI 키워드 분석                                             │
│  [AI 분석 시작] (버튼, 클릭 시만 실행)                      │
│  분석 완료 후:                                              │
│  ┌─────────┐ ┌─────────┐ ┌──────────┐                     │
│  │ 긍정 🟢  │ │ 부정 🔴  │ │ 개선제안 🟡 │                  │
│  │ 강사전문성12 │ │ 시간부족 5 │ │ 실습추가 8 │             │
│  └─────────┘ └─────────┘ └──────────┘                     │
│  [키워드 빈도 바 차트]  [+ 키워드 추가] [수동 수정]         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 차트 구성 (Recharts)

| 차트 | 타입 | 데이터 | 색상 |
|------|------|--------|------|
| 조직별 분포 | HorizontalBar | 조직명·인원수 | 도메인 색상 |
| 연차별 분포 | Pie | 1~3년·4~7년·8~10년·10년+ | 파스텔 4색 |
| 성별 분포 | Donut | 남성·여성·미응답 | 블루·핑크·그레이 |
| 만족도 분포 | VerticalBar | 1점~5점 인원수 | 점수별 그라데이션 |
| 키워드 빈도 | HorizontalBar | 키워드·빈도 (카테고리별 색상) | 긍정=초록, 부정=빨강, 제안=노랑 |

### 5.3 Component List

| Component | 위치 | 역할 |
|-----------|------|------|
| `CourseResultPage` | `app/(dashboard)/result/[courseId]/page.tsx` | 페이지 루트 |
| `ParticipantTable` | `features/result/components/participants/` | 수강생 목록 + 차트 |
| `SurveyInputTable` | `features/result/components/survey/` | 서베이 입력 |
| `KeywordAnalysis` | `features/result/components/survey/` | AI 분석 결과 |
| `ReportPreview` | `features/result/components/` | 보고서 미리보기 |

### 5.4 Page UI Checklist

#### 수강생 탭

- [ ] [+ 수강생 추가] 버튼 (개별 입력 모달)
- [ ] [CSV 업로드] 버튼 + 템플릿 다운로드 링크
- [ ] 수강생 목록 테이블 (회사·연차·성별·조직명·수료 여부·수정·삭제)
- [ ] 요약 카드: 총 인원 / 수료 인원 / 수료율
- [ ] 조직별 분포 수평 바 차트
- [ ] 연차별 분포 파이 차트 (4구간)
- [ ] 성별 분포 도넛 차트

#### 서베이 탭

- [ ] 서베이 입력 테이블 (만족도 셀렉트 1~5 + 의견 텍스트에리어 + 삭제)
- [ ] [+ 서베이 추가] 버튼
- [ ] 만족도 평균 점수 표시 (숫자 강조)
- [ ] 만족도 분포 바 차트 (1점~5점 인원)
- [ ] [AI 분석 시작] 버튼 (의견 0건 시 비활성)
- [ ] AI 분석 결과: 긍정·부정·개선제안 카드 3개
- [ ] 각 카드: 키워드 + 빈도 목록 + [× 삭제] + [+ 추가] 버튼
- [ ] 키워드 빈도 수평 바 차트 (카테고리별 색상)
- [ ] 의견 10건 미만 시 "데이터 부족" 경고

#### 과정 내용 탭

- [ ] 과정 주요 내용 요약 텍스트에리어

#### 툴바

- [ ] [저장] 버튼
- [ ] [AI 분석 시작] 버튼 (서베이 탭과 동일 기능)
- [ ] [보고서 생성 ▼] 드롭다운: PDF 다운로드 / HTML 미리보기

---

## 6. Error Handling

| 상황 | 처리 |
|------|------|
| CSV 형식 오류 | 오류 행 강조 표시 + 정상 행 부분 업로드 |
| AI 분석 중 오류 | "분석 실패, 다시 시도해주세요" 토스트 |
| 의견 10건 미만 AI 호출 | 버튼 비활성 + "의견 최소 10건 필요" 안내 |
| 차트 데이터 없음 | "데이터를 입력하면 차트가 표시됩니다" 빈 상태 |
| PDF 생성 실패 | "인쇄 기능을 사용해주세요" 폴백 안내 |

---

## 7. Security Considerations

- [ ] Claude API 키는 환경변수 (`ANTHROPIC_API_KEY`) — 클라이언트 미노출
- [ ] AI 분석은 Next.js API Route를 통해서만 호출
- [ ] CSV 업로드: 파일 형식(.csv) 및 크기(5MB) 검증
- [ ] 보고서에는 집계 데이터만 표시 (개인 식별 정보 마스킹)

---

## 8. Test Plan

### 8.1 L1: API 테스트

| # | Endpoint | Method | 기대 결과 |
|---|----------|--------|---------|
| 1 | /course_participants?course_id=X | GET | 200, 수강생 목록 |
| 2 | /course_participants/bulk | POST | 201, 일괄 생성 |
| 3 | /api/ai/analyze-keywords | POST | 200, 키워드 JSON |
| 4 | /api/ai/analyze-keywords | POST (의견 0건) | 400, 오류 |

### 8.2 L2: UI 액션 테스트

| # | 화면 | 액션 | 기대 결과 |
|---|------|------|---------|
| 1 | 수강생 탭 | CSV 업로드 | 목록 + 차트 갱신 |
| 2 | 서베이 탭 | [AI 분석 시작] | 로딩 표시 → 키워드 카드 표시 |
| 3 | 서베이 탭 | 키워드 × 삭제 | 해당 키워드 제거 + 차트 갱신 |
| 4 | 툴바 | [PDF 다운로드] | 인쇄 다이얼로그 표시 |

### 8.3 L3: E2E 시나리오

| # | 시나리오 | 흐름 |
|---|---------|------|
| 1 | 결과 보고서 전체 작성 | 수강생 CSV 업로드 → 서베이 입력 → AI 분석 → 키워드 수정 → 보고서 생성 |
| 2 | 개인정보 미노출 확인 | 보고서 HTML에서 개별 수강생 식별 정보 없음 확인 |

### 8.4 Seed Data

| Entity | 최소 수 | 필수 필드 |
|--------|:------:|---------|
| course_participants | 20개 | company, years_of_experience, gender, department |
| course_surveys | 20개 | satisfaction_score, opinion_text (10자 이상) |

---

## 9. Clean Architecture — 레이어 배정

| 컴포넌트 | 레이어 | 위치 |
|---------|-------|------|
| 차트·입력 컴포넌트 | Presentation | `src/features/result/components/` |
| `useParticipants`, `useSurveys`, `useKeywordAnalysis`, `useResultCharts` | Application | `src/features/result/hooks/` |
| `Participant`, `Survey`, `SurveyKeyword`, `ParticipantStats` | Domain | `src/features/result/types.ts` |
| API 함수, Claude API Route | Infrastructure | `src/features/result/api.ts`, `src/app/api/ai/analyze-keywords/route.ts` |

---

## 10. Implementation Guide

### 11.1 File Structure

```
src/
├── app/
│   ├── (dashboard)/result/[courseId]/page.tsx
│   └── api/ai/analyze-keywords/route.ts  ← Claude API Route
├── features/result/
│   ├── components/
│   │   ├── ResultTabs.tsx
│   │   ├── ReportPreview.tsx
│   │   ├── ResultToolbar.tsx
│   │   ├── participants/
│   │   │   ├── ParticipantTable.tsx
│   │   │   ├── ParticipantForm.tsx
│   │   │   ├── CsvUpload.tsx
│   │   │   └── ParticipantCharts.tsx
│   │   └── survey/
│   │       ├── SurveyInputTable.tsx
│   │       ├── SatisfactionChart.tsx
│   │       ├── KeywordAnalysis.tsx
│   │       └── KeywordChart.tsx
│   ├── hooks/
│   │   ├── useParticipants.ts
│   │   ├── useSurveys.ts
│   │   ├── useKeywordAnalysis.ts
│   │   ├── useResultCharts.ts
│   │   └── useReportExport.ts
│   ├── api.ts
│   └── types.ts
```

### 11.2 Implementation Order

1. [ ] `types.ts` + `api.ts`
2. [ ] Claude API Route (`/api/ai/analyze-keywords/route.ts`)
3. [ ] `hooks/useParticipants.ts` + CSV 파싱 유틸
4. [ ] `hooks/useSurveys.ts` + `useKeywordAnalysis.ts`
5. [ ] `hooks/useResultCharts.ts` — 집계 계산
6. [ ] `ParticipantTable`, `CsvUpload`, `ParticipantCharts`
7. [ ] `SurveyInputTable`, `SatisfactionChart`
8. [ ] `KeywordAnalysis`, `KeywordChart`
9. [ ] `ReportPreview` — 보고서 HTML 템플릿
10. [ ] `hooks/useReportExport.ts` — PDF 생성

### 11.3 Session Guide

| Module | Scope Key | 설명 | 예상 턴 |
|--------|-----------|------|:------:|
| 수강생 기능 | `module-1` | 수강생 CRUD + CSV + 차트 | 25~30 |
| 서베이 + AI | `module-2` | 서베이 입력 + Claude API + 키워드 | 25~30 |
| 보고서 생성 | `module-3` | ReportPreview + PDF + PPT | 15~20 |

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-04-22 | 초안 작성 | 교육기획팀 |
