# 파일 업로드 AI 자동 파싱 Design Document

> **Summary**: Word·PPT·Excel·PDF 파일을 업로드하면 Claude AI가 내용을 분석하여 F-01·F-02·F-03 데이터를 자동 추출하고 사용자 확인 후 일괄 저장하는 핵심 공통 기능 설계
>
> **Project**: 교육 과정 관리 에이전트
> **Version**: 0.1.0
> **Author**: 교육기획팀
> **Date**: 2026-04-22
> **Status**: Draft
> **Planning Doc**: [00-file-upload.plan.md](../01-plan/features/00-file-upload.plan.md)

---

## Context Anchor

| Key | Value |
|-----|-------|
| **WHY** | 기존 파일 자산을 시스템에 재입력하는 이중 작업 제거 → 빠른 시스템 도입 |
| **WHO** | 교육기획담당자 (기존 파일 보유자) |
| **RISK** | 파일 구조 비정형 시 AI 추출 정확도 저하 / 오류 데이터 저장 |
| **SUCCESS** | 파일 업로드 → 데이터 추출 → 저장까지 10분 이내 / 추출 정확도 ≥ 75% |
| **SCOPE** | Phase 4: 파일 파싱 + AI 추출 + 3탭 확인 UI + F-01/02/03 저장 연동 |

---

## 1. Overview

### 1.1 Design Goals

- 파일 종류(docx/pptx/xlsx/pdf) 구분 없이 클라이언트 사이드에서 텍스트 추출
- Claude AI가 추출된 텍스트를 분석하여 3개 영역(타임라인·개요·결과) 데이터를 구조화
- 사용자가 확인·수정 후 저장하는 안전한 흐름 (자동 저장 금지)
- 처리 단계별 진행 상태 표시 (파싱 중 → AI 분석 중 → 확인 대기)

### 1.2 Design Principles

- 파일 원본은 서버에 저장하지 않음 (파싱 후 즉시 폐기 — 개인정보 보호)
- Claude API 호출은 파일당 1회만 (재분석 버튼 별도 존재)
- AI가 확신할 수 없는 필드는 반드시 `null` 표시 (추정 금지)
- 저장 전 기존 데이터 충돌 처리 (병합 vs 덮어쓰기 선택)

---

## 2. Architecture

### 2.1 Architecture Selection

**Selected**: Option C — Pragmatic Balance  
**Rationale**: 파일 파싱·AI 호출·3영역 저장이 독립적으로 조합되는 구조가 필요하며, Feature 훅으로 분리하면 각 단계 단위 테스트 가능

### 2.2 Component Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│  헤더 내 [파일 업로드] 버튼 (글로벌 접근)                         │
│  또는 타임라인 과정 블록 → [파일로 채우기] 버튼                   │
├──────────────────────────────────────────────────────────────────┤
│  features/file-upload/components/                                │
│    ├─ FileUploadModal.tsx        ← 전체 모달 컨테이너             │
│    ├─ DropZone.tsx               ← 드래그&드롭 + 클릭 업로드      │
│    ├─ ProgressIndicator.tsx      ← 단계별 진행 상태               │
│    ├─ ExtractResultTabs.tsx      ← 3탭 확인 UI                   │
│    │   ├─ TimelineTab.tsx        ← 타임라인 추출 결과 편집        │
│    │   ├─ OverviewTab.tsx        ← 개요 추출 결과 편집            │
│    │   └─ ResultTab.tsx          ← 수강생·서베이 추출 결과 편집   │
│    ├─ ConfidenceBadge.tsx        ← 추출 신뢰도 배지 (높음/중간/낮음) │
│    └─ MergeDialog.tsx            ← 덮어쓰기 vs 병합 선택 다이얼로그 │
├──────────────────────────────────────────────────────────────────┤
│  features/file-upload/hooks/                                     │
│    ├─ useFileParser.ts           ← 파일 텍스트 추출               │
│    ├─ useAiExtractor.ts          ← Claude API 호출 + 결과 파싱    │
│    ├─ useExtractResult.ts        ← 추출 결과 상태 관리 + 수동 수정 │
│    └─ useMultiSave.ts            ← F-01+F-02+F-03 동시 저장      │
├──────────────────────────────────────────────────────────────────┤
│  features/file-upload/parsers/                                   │
│    ├─ docxParser.ts              ← mammoth.js                    │
│    ├─ pptxParser.ts              ← JSZip + XML 파싱              │
│    ├─ xlsxParser.ts              ← SheetJS                       │
│    └─ pdfParser.ts               ← pdfjs-dist                   │
├──────────────────────────────────────────────────────────────────┤
│  app/api/ai/extract-file/route.ts ← Claude API Route            │
│  features/file-upload/types.ts                                   │
└──────────────────────────────────────────────────────────────────┘
```

### 2.3 Data Flow

```
[Step 1] 파일 선택 (드래그&드롭 또는 클릭)
         → 형식 검증 (.docx/.pptx/.xlsx/.pdf, ≤20MB)

[Step 2] 파싱 (클라이언트 사이드)
         → useFileParser.parse(file)
         → docxParser / pptxParser / xlsxParser / pdfParser
         → rawText: string (파일 전체 텍스트)
         → ProgressIndicator: "파일 분석 중..."

[Step 3] AI 추출
         → useAiExtractor.extract(rawText, fileName)
         → POST /api/ai/extract-file (Next.js API Route)
            → Claude API (claude-sonnet-4-6)
            → 구조화 JSON 반환
         → ProgressIndicator: "AI 분석 중..."
         → 결과: { timeline, overview, result, confidenceMap }

[Step 4] 확인 UI
         → ExtractResultTabs 표시 (3탭)
         → 사용자가 각 필드 수정 가능
         → 신뢰도 낮음 필드 노란 배경 강조

[Step 5] 저장
         → [전체 저장] 또는 [선택 저장]
         → 기존 데이터 존재 시 MergeDialog 표시
         → useMultiSave.save() → F-01 + F-02 + F-03 순차 저장
         → 완료 토스트 + 모달 닫힘
```

---

## 3. Data Model

### 3.1 타입 정의

```typescript
type FileType = 'docx' | 'pptx' | 'xlsx' | 'pdf'
type Confidence = 'high' | 'medium' | 'low'

interface ExtractedTimeline {
  course_name: string | null
  domain: string | null
  start_date: string | null
  end_date: string | null
  start_time: string | null
  venue: string | null
  expected_participants: number | null
  confidence: Confidence
}

interface ExtractedOverview {
  purpose: string | null
  objectives: string[]
  instructors: {
    name: string | null
    organization: string | null
    career: string | null
    expertise: string | null
  }[]
  modules: { module_name: string; content: string }[]
  timetable: {
    start_time: string | null
    end_time: string | null
    session_name: string | null
    format: string | null
  }[]
  confidence: Confidence
}

interface ExtractedResult {
  participants: {
    company: string | null
    years_of_experience: number | null
    gender: string | null
    department: string | null
  }[]
  surveys: {
    satisfaction_score: number | null
    opinion_text: string | null
  }[]
  confidence: Confidence
}

interface ExtractResult {
  timeline: ExtractedTimeline
  overview: ExtractedOverview
  result: ExtractedResult
  confidenceMap: Record<string, Confidence>  // 필드별 신뢰도
}

type UploadStep = 'idle' | 'parsing' | 'extracting' | 'reviewing' | 'saving' | 'done'
```

### 3.2 Claude AI 추출 프롬프트

```typescript
// app/api/ai/extract-file/route.ts
const SYSTEM_PROMPT = `
당신은 교육 과정 관련 문서에서 데이터를 추출하는 전문가입니다.
첨부된 텍스트에서 3가지 영역의 데이터를 추출하세요.
확실하지 않은 정보는 반드시 null로 표시하세요. 절대 추정하지 마세요.
도메인은 반드시 '전략', '재무', 'HR', 'SCM', '마케팅' 중 하나여야 합니다.
날짜는 YYYY-MM-DD 형식으로 반환하세요.
`

// 토큰 관리: 8000 토큰 초과 시 앞부분 8000자만 전달
const MAX_TEXT_LENGTH = 8000
```

---

## 4. API Specification

### 4.1 Claude API Route

```
POST /api/ai/extract-file

Request:
{
  "text": "...(파싱된 텍스트, 최대 8000자)",
  "fileName": "리더십과정_개요.pptx"
}

Response (200):
{
  "timeline": { "course_name": "리더십과정", "domain": "전략", ... },
  "overview": { "purpose": "...", "instructors": [...], ... },
  "result": { "participants": [...], "surveys": [...] },
  "confidenceMap": {
    "timeline.course_name": "high",
    "timeline.domain": "high",
    "overview.purpose": "medium",
    "result.participants": "low"
  }
}

Response (400):
{ "error": { "code": "FILE_TOO_SHORT", "message": "추출할 내용이 부족합니다" } }
```

### 4.2 저장 연동 API (기존 F-01/02/03 API 재사용)

| 저장 대상 | API 경로 | 메서드 |
|---------|---------|-------|
| 타임라인 (F-01) | `/courses` | POST (upsert: course_name 기준) |
| 과정 개요 (F-02) | `/course_overviews`, `/course_instructors`, `/course_modules`, `/course_timetable` | POST |
| 수강생 (F-03) | `/course_participants/bulk` | POST |
| 서베이 (F-03) | `/course_surveys` | POST (bulk) |

---

## 5. UI/UX Design

### 5.1 Screen Layout (모달)

```
┌─────────────────────────────────────────────────────────── [×] ┐
│  파일 업로드로 자동 채우기                                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  [Step 1: 파일 선택]                                            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                                                          │  │
│  │     📂  파일을 여기에 끌어다 놓거나 클릭하세요            │  │
│  │         지원 형식: .docx  .pptx  .xlsx  .pdf             │  │
│  │         최대 20MB                                         │  │
│  │                                                          │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  [Step 2: 처리 중] (파일 선택 후 표시)                          │
│  ████████████░░░░  AI 분석 중... (약 20초)                      │
│  ① 파일 파싱 ✅  ② AI 분석 🔄  ③ 확인 ⏳  ④ 저장 ⏳           │
│                                                                 │
│  [Step 3: 추출 결과 확인]                                       │
│  [타임라인] [과정 개요] [결과 데이터]                            │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ 타임라인 탭:                                           │    │
│  │ 과정명:  [리더십과정         ]  신뢰도: 🟢 높음        │    │
│  │ 도메인:  [전략▼             ]  신뢰도: 🟢 높음        │    │
│  │ 시작일:  [2026-03-15        ]  신뢰도: 🟡 중간        │    │
│  │ 종료일:  [2026-03-16        ]  신뢰도: 🟡 중간        │    │
│  │ 장소:    [서울 본사 3층     ]  신뢰도: 🟢 높음        │    │
│  │ 수강생:  [                  ]  신뢰도: 🔴 낮음 ⚠      │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                 │
│  [취소]              [선택 저장 ▼]  [전체 저장]                 │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 신뢰도 표시 규칙

| 신뢰도 | 표시 | 배경 색상 | 의미 |
|--------|------|---------|------|
| `high` | 🟢 높음 | 흰색 | AI가 확신하는 값 |
| `medium` | 🟡 중간 | 노란 배경 | 검토 권장 |
| `low` | 🔴 낮음 ⚠ | 연한 빨간 배경 | 반드시 확인 필요 |
| `null` | — 미추출 | 회색 테두리 | 직접 입력 필요 |

### 5.3 Component List

| Component | 위치 | 역할 |
|-----------|------|------|
| `FileUploadModal` | `features/file-upload/components/` | 전체 모달 |
| `DropZone` | `features/file-upload/components/` | 파일 선택 영역 |
| `ProgressIndicator` | `features/file-upload/components/` | 4단계 진행 표시 |
| `ExtractResultTabs` | `features/file-upload/components/` | 3탭 확인 UI |
| `TimelineTab` | `features/file-upload/components/` | 타임라인 필드 편집 |
| `OverviewTab` | `features/file-upload/components/` | 개요 필드 편집 |
| `ResultTab` | `features/file-upload/components/` | 수강생·서베이 편집 |
| `ConfidenceBadge` | `features/file-upload/components/` | 신뢰도 배지 |
| `MergeDialog` | `features/file-upload/components/` | 병합 선택 다이얼로그 |

### 5.4 Page UI Checklist

#### 파일 업로드 모달 — Step 1 (파일 선택)

- [ ] 드래그&드롭 영역 (시각적 구분)
- [ ] 클릭하여 파일 선택 (`<input type="file">`)
- [ ] 지원 형식 안내 (.docx .pptx .xlsx .pdf)
- [ ] 최대 파일 크기 안내 (20MB)
- [ ] 잘못된 형식/크기 업로드 시 인라인 오류 메시지

#### 파일 업로드 모달 — Step 2 (처리 중)

- [ ] 4단계 진행 스테퍼 (파싱·AI분석·확인·저장)
- [ ] 현재 단계 애니메이션 (스피너)
- [ ] 예상 소요 시간 안내
- [ ] [취소] 버튼 (처리 중단)

#### 파일 업로드 모달 — Step 3 (결과 확인)

- [ ] 3탭 (타임라인/과정 개요/결과 데이터)
- [ ] 데이터 없는 탭 "추출된 데이터 없음" 빈 상태
- [ ] 각 필드: 인풋 + 신뢰도 배지
- [ ] 신뢰도 낮음(🔴) 필드: 연한 빨간 배경 강조
- [ ] null 필드: 회색 테두리 + 플레이스홀더 "직접 입력"
- [ ] [전체 저장] 버튼
- [ ] [선택 저장 ▼] 드롭다운 (타임라인만 / 개요만 / 결과만)
- [ ] [취소] 버튼

#### 병합 선택 다이얼로그

- [ ] "이미 데이터가 존재합니다" 안내
- [ ] [덮어쓰기] 버튼
- [ ] [병합] 버튼 (기존 데이터 유지 + 새 데이터 추가)
- [ ] [취소] 버튼

---

## 6. Error Handling

| 상황 | 처리 |
|------|------|
| 지원하지 않는 파일 형식 | DropZone 내 오류 메시지, 업로드 차단 |
| 20MB 초과 | DropZone 내 오류 메시지, 업로드 차단 |
| PDF 스캔본 (텍스트 추출 불가) | "텍스트 추출 불가. 수동 입력을 사용해주세요" |
| 텍스트 8000자 초과 | 앞 8000자만 분석 + "일부만 분석됨" 경고 배너 |
| Claude API 오류 | "AI 분석 실패. 다시 시도해주세요" + 재시도 버튼 |
| 저장 중 네트워크 오류 | "저장 실패. 재시도해주세요" + 성공 항목 표시 |

---

## 7. Security Considerations

- [ ] 파일 원본 서버 미저장 (파싱 후 메모리에서 폐기)
- [ ] Claude API 키 환경변수만 사용 (`ANTHROPIC_API_KEY`)
- [ ] 파일 형식 MIME 타입 검증 (확장자만 아닌 실제 형식 확인)
- [ ] 텍스트 추출 결과에 민감정보 포함 시 AI에 전달 전 경고 표시

---

## 8. Test Plan

### 8.1 L1: API 테스트

| # | Endpoint | Method | 기대 결과 |
|---|----------|--------|---------|
| 1 | /api/ai/extract-file | POST (정상 텍스트) | 200, ExtractResult JSON |
| 2 | /api/ai/extract-file | POST (빈 텍스트) | 400, FILE_TOO_SHORT |
| 3 | /api/ai/extract-file | POST (8000자 초과) | 200, 앞부분 분석 + 경고 |

### 8.2 L2: UI 액션 테스트

| # | 화면 | 액션 | 기대 결과 |
|---|------|------|---------|
| 1 | DropZone | .pdf 파일 드롭 | Step 2 진행 시작 |
| 2 | DropZone | .exe 파일 드롭 | "지원하지 않는 형식" 오류 |
| 3 | Step 3 | 신뢰도 낮음 필드 확인 | 빨간 배경 강조 표시 |
| 4 | Step 3 | [전체 저장] 클릭 | 기존 데이터 있으면 MergeDialog |
| 5 | MergeDialog | [병합] 선택 | F-01/02/03 순차 저장 완료 |

### 8.3 L3: E2E 시나리오

| # | 시나리오 | 흐름 |
|---|---------|------|
| 1 | PPT 파일로 전체 채우기 | 헤더 [파일 업로드] → PPT 드롭 → AI 분석 → 3탭 확인 → 저장 → 타임라인 갱신 확인 |
| 2 | Excel 수강생 데이터 채우기 | 수강생 Excel 드롭 → 결과 탭 확인 → [결과만 저장] → F-03 목록 갱신 확인 |

### 8.4 테스트 파일 준비

| 파일 | 형식 | 포함 내용 |
|------|------|---------|
| `sample_course.pptx` | PPT | 표지·목적·강사·타임테이블 포함 |
| `sample_participants.xlsx` | Excel | 수강생 20명 시트 |
| `sample_overview.docx` | Word | 과정 개요 텍스트 문서 |
| `sample_result.pdf` | PDF (텍스트) | 결과 보고서 텍스트 |

---

## 9. Clean Architecture — 레이어 배정

| 컴포넌트 | 레이어 | 위치 |
|---------|-------|------|
| `FileUploadModal`, `DropZone`, `ExtractResultTabs` | Presentation | `src/features/file-upload/components/` |
| `useFileParser`, `useAiExtractor`, `useExtractResult`, `useMultiSave` | Application | `src/features/file-upload/hooks/` |
| `ExtractResult`, `ExtractedTimeline`, `Confidence` 타입 | Domain | `src/features/file-upload/types.ts` |
| `docxParser`, `pptxParser`, `xlsxParser`, `pdfParser`, Claude API Route | Infrastructure | `src/features/file-upload/parsers/`, `src/app/api/ai/extract-file/` |

---

## 10. Implementation Guide

### 11.1 File Structure

```
src/
├── app/api/ai/extract-file/route.ts    ← Claude API Route
├── features/file-upload/
│   ├── components/
│   │   ├── FileUploadModal.tsx
│   │   ├── DropZone.tsx
│   │   ├── ProgressIndicator.tsx
│   │   ├── ExtractResultTabs.tsx
│   │   ├── tabs/
│   │   │   ├── TimelineTab.tsx
│   │   │   ├── OverviewTab.tsx
│   │   │   └── ResultTab.tsx
│   │   ├── ConfidenceBadge.tsx
│   │   └── MergeDialog.tsx
│   ├── hooks/
│   │   ├── useFileParser.ts
│   │   ├── useAiExtractor.ts
│   │   ├── useExtractResult.ts
│   │   └── useMultiSave.ts
│   ├── parsers/
│   │   ├── docxParser.ts       (mammoth.js)
│   │   ├── pptxParser.ts       (JSZip + XML)
│   │   ├── xlsxParser.ts       (SheetJS)
│   │   └── pdfParser.ts        (pdfjs-dist)
│   └── types.ts
```

### 11.2 Implementation Order

1. [ ] `types.ts` — ExtractResult 타입 정의
2. [ ] `parsers/` — 4개 파서 구현 + 단위 테스트
3. [ ] `hooks/useFileParser.ts` — 파서 라우팅
4. [ ] `app/api/ai/extract-file/route.ts` — Claude API Route
5. [ ] `hooks/useAiExtractor.ts` — API Route 호출
6. [ ] `hooks/useExtractResult.ts` — 결과 상태 관리
7. [ ] `DropZone.tsx` + `ProgressIndicator.tsx`
8. [ ] `ConfidenceBadge.tsx` — 신뢰도 UI
9. [ ] `tabs/TimelineTab.tsx` / `OverviewTab.tsx` / `ResultTab.tsx`
10. [ ] `ExtractResultTabs.tsx` — 탭 조합
11. [ ] `MergeDialog.tsx`
12. [ ] `hooks/useMultiSave.ts` — F-01+02+03 저장
13. [ ] `FileUploadModal.tsx` — 전체 조합

### 11.3 Session Guide

| Module | Scope Key | 설명 | 예상 턴 |
|--------|-----------|------|:------:|
| 파서 + AI Route | `module-1` | 4개 파서 + Claude API Route | 25~30 |
| 훅 레이어 | `module-2` | useFileParser + useAiExtractor + useExtractResult | 20~25 |
| 확인 UI | `module-3` | DropZone + Tabs + ConfidenceBadge + MergeDialog | 25~30 |
| 저장 연동 | `module-4` | useMultiSave + FileUploadModal 통합 | 15~20 |

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-04-22 | 초안 작성 | 교육기획팀 |
