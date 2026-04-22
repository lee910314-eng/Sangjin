# 과정 관리 에이전트 — Claude 설정

## 디자인 시스템

이 프로젝트는 **Wanted Design System**을 사용합니다.  
UI 관련 작업 시 항상 `design.md`를 먼저 읽고 참조하세요.

```
design.md                        ← 디자인 시스템 전체 참조 가이드 (항상 읽기)
Wanted Design System/            ← 원본 에셋 폴더
  colors_and_type.css            ← CSS 토큰 (색상, 타이포그래피, 간격, 그림자)
  assets/icons/*.svg             ← 아이콘 (~90개 SVG)
  assets/logos/*.svg             ← 브랜드 로고
  ui_kits/wanted-mobile/         ← 모바일 컴포넌트 참조 구현체
    WantedComponents.jsx         ← 기본 컴포넌트 (Icon, WButton, WChip, WBadge, WInput, JobCard 등)
    WantedScreens.jsx            ← 화면 구성 예시
```

### 핵심 규칙 요약

- **Primary color:** `#0066FF` (Cobalt Blue) — 액션/링크/선택 전용
- **Font:** Pretendard (weight 500 본문 / 700 헤딩)
- **Card:** white bg, `border-radius: 16px`, `border: 1px solid rgba(112,115,124,0.16)`
- **이모지 절대 사용 금지** — 아이콘은 `assets/icons/*.svg`만 사용
- **어조:** 한국어 우선, 공손체 (—해요/합니다)

### UI 작업 시 워크플로우

1. `design.md` 읽기 → 해당 컴포넌트/토큰 확인
2. `Wanted Design System/colors_and_type.css` 임포트
3. 아이콘 필요 시 `Wanted Design System/assets/icons/` 에서 선택
4. 참조 구현이 필요하면 `WantedComponents.jsx` / `WantedScreens.jsx` 확인
