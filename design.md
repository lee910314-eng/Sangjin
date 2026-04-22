# Wanted Design System — 참조 가이드

> 원티드랩(Wanted Lab)의 공식 디자인 시스템 (CC BY 4.0)  
> 소스: `Wanted Design System/` 폴더  
> CSS 토큰: `Wanted Design System/colors_and_type.css`

---

## 핵심 원칙 (4가지 규칙)

1. **One Blue** — `#0066FF`만 액션/링크/선택에 사용. 다른 색상은 상태(red/green/teal/violet)에만 최소한으로.
2. **Paper over Color** — 평평한 흰 캔버스, 섹션 구분은 `#F7F7F8`, 테두리는 `rgba(112,115,124,.16)`. 텍스처 없음, 노이즈 없음.
3. **Generous Rounding** — 카드 16px, 모달 24–32px, 섹션 프레임 64px. 필과 아바타는 항상 full-radius.
4. **Korean Type, Tight Display** — Pretendard weight 500/700. 디스플레이 헤딩 36–72px에 -2.3% ~ -2.7% tracking. 본문 15–16px에 약한 양의 tracking.

---

## 색상 토큰

### Atomic Colors

| 토큰 | 값 | 용도 |
|------|-----|------|
| `--c-black` | `rgb(0,0,0)` | 최강 텍스트 |
| `--c-white` | `rgb(255,255,255)` | 기본 배경 |
| `--c-gray-50` | `#F7F7F8` | 서브틀 배경 |
| `--c-gray-100` | `#F4F4F5` | 칩/배지 배경 |
| `--c-gray-200` | `#DBDCDF` | |
| `--c-gray-600` | `rgb(112,115,124)` | 테두리/라인 기준색 |
| `--c-gray-700` | `rgb(55,56,60)` | 텍스트 대체색 |
| `--c-gray-800` | `rgb(46,47,51)` | 보조 텍스트 |
| `--c-gray-950` | `rgb(23,23,25)` | 인버스 배경 |
| `--c-blue-500` | `#0066FF` | **브랜드 프라이머리** |
| `--c-blue-600` | `#005EEB` | hover/pressed |
| `--c-blue-50` | `#EAF2FE` | 프라이머리 서브틀 배경 |
| `--c-violet-500` | `#9747FF` | 프리미엄/플랜 |
| `--c-red-500` | `#FF4242` | 위험/배지 |
| `--c-green-500` | `#00BF40` | 성공/성장 |
| `--c-teal-500` | `#0098B2` | 정보 |
| `--c-yellow-400` | `#FFE812` | Kakao 전용만 |

### Semantic Colors (Light Mode)

```css
/* 배경 */
--bg-base:       white
--bg-subtle:     #F7F7F8
--bg-muted:      rgba(112,115,124,0.05)
--bg-elevated:   white
--bg-primary:    #0066FF
--bg-primary-hover: #005EEB

/* 전경/텍스트 */
--fg-strong:     black              /* 헤딩 */
--fg-normal:     #171719            /* 본문 */
--fg-neutral:    rgba(46,47,51,0.88) /* 보조 본문 */
--fg-alternative:rgba(55,56,60,0.61) /* 3차/캡션 */
--fg-assistive:  rgba(55,56,60,0.28) /* disabled/placeholder */
--fg-primary:    #0066FF
--fg-danger:     #FF4242
--fg-success:    #00BF40
--fg-info:       #0098B2
--fg-accent:     #9747FF

/* 라인/테두리 */
--line-subtle:   rgba(112,115,124,0.16)
--line-normal:   rgba(112,115,124,0.22)
--line-strong:   rgba(112,115,124,0.40)

/* 오버레이 */
--overlay-dim:   rgba(0,0,0,0.40)
```

### Dark Mode
`<html data-theme="dark">` 또는 `.dark` 클래스로 활성화.

---

## 타이포그래피

**폰트:** Pretendard (한국어/영어/일본어 지원)  
**CSS 변수:** `--font-sans`, `--font-display`, `--font-mono`

### 타입 스케일 (7레벨, 18 서브스텝)

| 클래스 | 크기 | 굵기 | 행간 | 자간 |
|--------|------|------|------|------|
| `.ds-display-2xl` | 72px | 700 | 1.25 | -0.027em |
| `.ds-display-xl` | 56px | 700 | 1.286 | -0.032em |
| `.ds-display-lg` | 36px | 700 | 1.334 | -0.027em |
| `.ds-title-xl` | 28px | 700 | 1.358 | -0.024em |
| `.ds-title-lg` | 24px | 700 | 1.334 | -0.023em |
| `.ds-title-md` | 20px | 700 | 1.40 | -0.010em |
| `.ds-title-sm` | 18px | 700 | 1.445 | — |
| `.ds-label-lg` | 17px | 700 | 1.412 | — |
| `.ds-label-md` | 16px | 700 | 1.50 | +0.006em |
| `.ds-label-sm` | 14px | 700 | 1.429 | +0.015em |
| `.ds-label-xs` | 12px | 700 | 1.334 | +0.025em |
| `.ds-body-lg` | 16px | 500 | 1.50 | +0.006em |
| `.ds-body-md` | 15px | 500 | 1.467 | +0.010em |
| `.ds-body-sm` | 14px | 500 | 1.429 | +0.015em |
| `.ds-caption-lg` | 13px | 500 | 1.385 | +0.019em |
| `.ds-caption-md` | 12px | 500 | 1.334 | +0.025em |
| `.ds-caption-sm` | 11px | 500 | 1.273 | +0.031em |
| `.ds-mono-sm` | 12px | 500 | 1.40 | — |

**규칙:**
- 디스플레이/타이틀 → 음수 자간 (tight)
- 본문/캡션 → 양수 자간 (airy)
- 헤딩 weight: 700 / 본문 weight: 500

---

## 간격 (Spacing)

| 토큰 | 값 |
|------|-----|
| `--space-1` | 2px |
| `--space-2` | 4px |
| `--space-3` | 8px |
| `--space-4` | 12px |
| `--space-5` | 16px |
| `--space-6` | 20px |
| `--space-7` | 24px |
| `--space-8` | 32px |
| `--space-9` | 48px |
| `--space-10` | 64px |
| `--space-11` | 96px |
| `--space-12` | 128px |

컴포넌트 내부 거터: 8/16/24px

---

## 모서리 반경 (Border Radius)

| 토큰 | 값 | 용도 |
|------|-----|------|
| `--radius-xs` | 4px | 배지, 태그 |
| `--radius-sm` | 8px | 작은 요소 |
| `--radius-md` | 12px | 인풋, 버튼 |
| `--radius-lg` | 16px | **카드 (모바일 기본)** |
| `--radius-xl` | 24px | 모달, 카드 (데스크탑) |
| `--radius-2xl` | 32px | 큰 카드 |
| `--radius-3xl` | 64px | 섹션 프레임 |
| `--radius-full` | 9999px | 필, 아바타 |

---

## 그림자 (Shadows)

```css
--shadow-xs: 0 1px  2px  rgba(23,23,23,0.06)
--shadow-sm: 0 2px  6px  rgba(23,23,23,0.07)
--shadow-md: 0 4px  16px rgba(23,23,23,0.08)
--shadow-lg: 0 12px 32px rgba(23,23,23,0.10)  /* 플로팅 카드 */
--shadow-xl: 0 24px 48px rgba(23,23,23,0.12)
```

- 카드 기본: 그림자 없음 (테두리만)
- 플로팅/elevated 카드: `--shadow-lg`
- 그림자는 항상 검정 alpha — 컬러 그림자 없음

---

## 컴포넌트 패턴

### 카드
```css
background: white;
border-radius: 16px;           /* --radius-lg */
border: 1px solid rgba(112,115,124,0.16);  /* --line-subtle */
padding: 16px;
/* elevated: box-shadow: var(--shadow-lg) */
```

### 버튼

| variant | 배경 | 텍스트 |
|---------|------|--------|
| primary | `#0066FF` | white |
| secondary | `#F4F4F5` | `#171719` |
| outline | transparent | `#171719`, border `--line-normal` |
| ghost | transparent | `#171719` |
| danger | `#FF4242` | white |

크기:
- sm: padding `8px 14px`, font 14px, radius 10px
- md: padding `12px 20px`, font 16px, radius 12px
- lg: padding `15px 24px`, font 17px, radius 14px

### 인풋
```css
border: 1px solid rgba(112,115,124,0.22);
border-radius: 12px;
padding: 13px 14px;
/* focus: border #0066FF + box-shadow 0 0 0 3px rgba(0,102,255,.12) */
/* error:  border #FF4242 + box-shadow 0 0 0 3px rgba(255,66,66,.12) */
```

### 칩 (Chip)
```css
border-radius: 9999px;  /* full */
border: 1px solid rgba(112,115,124,0.22);
padding: 8px 12px;
font-weight: 700;
font-size: 13px;
/* selected: background black, color white */
```

### 배지 (Badge)
- `new`: 빨강 배경 `#FF4242`, 흰 텍스트
- `beta`: 바이올렛 `#9747FF`, 흰 텍스트
- `success`: 연초록 배경, 진초록 텍스트
- `info`: 연청색, 진청색 텍스트
- 항상 uppercase, font-size 11px

### 탭 바 (Mobile)
- 배경 흰색, 상단 1px 라인 `--line-subtle`
- 아이콘 24px, 활성화 색상 black, 비활성 `--fg-assistive`
- 탭 레이블: 10px, 700 weight

---

## 상태 (States)

| 상태 | 처리 |
|------|------|
| hover | primary: `#0066FF` → `#005EEB` / neutral: `rgba(112,115,124,0.05)` 배경 |
| press | opacity 0.9 + `transform: scale(0.98)` |
| disabled | `opacity: 0.4`, pointer-events off |
| focus | 3px ring (primary: blue / error: red) |

---

## 애니메이션

- 일반 UI 전환: 150–200ms, `cubic-bezier(0.4, 0, 0.2, 1)`
- 모달/드로어: 300ms
- 바운스 없음, 패럴랙스 없음
- 페이드와 단순 translate만 허용

---

## 아이콘

- 위치: `Wanted Design System/assets/icons/*.svg`
- 크기: 24×24px 통일 옵티컬 그리드
- outline 버전: `icon-name.svg`
- filled 버전: `icon-name-fill.svg` (일부)
- 색상 적용: CSS `mask-image` + `currentColor` 사용

```css
/* 아이콘 컬러링 패턴 */
.icon {
  display: inline-block;
  width: 24px; height: 24px;
  background: currentColor;
  -webkit-mask: url("assets/icons/bell.svg") center/contain no-repeat;
  mask: url("assets/icons/bell.svg") center/contain no-repeat;
}
```

주요 아이콘 목록: bell, bookmark, bubble, business-bag, calendar, camera, chevron-*, circle-check, circle-close, circle-info, clock, close, coins, compass, copy, document, download, external-link, history, link, logout, mail, refresh, setting, share, sparkle, tag, trash, upload, write

---

## 로고 / 브랜드 에셋

- 위치: `Wanted Design System/assets/logos/`
- `wanted-symbol.svg` — 원형 심볼
- `wanted-logotype.svg` — 풀 로고타입
- `wanted-oneid.svg`, `wanted-oneid-horizontal.svg` — OneID 변형
- `laas-logotype.svg` — LaaS 서비스

---

## 레이아웃

- 데스크탑 최대 폭: 1280px
- 모바일 캔버스: 390px
- 수직 리듬: 32/48/64/96/128px
- 컴포넌트 거터: 8/16/24px

---

## 콘텐츠 & 어조

- **언어:** 한국어 우선, 영어·일본어 공동 지원
- **어조:** 차분하고 직접적, 유틸리티 우선
- **시스템 문자열:** 공손-격식체 (—합니다)
- **제품 UI:** 따뜻하고 대화체 (—해요)
- **이모지:** 절대 사용 금지
- **유니코드 아이콘 대체:** 사용 금지 (전용 SVG 아이콘셋 사용)
- **ALL-CAPS:** 짧은 배지(`NEW`, `BETA`)만 허용
- **숫자:** 천 단위 구분자 + "원" (예: 5,000원)
- **날짜:** `YYYY. MM. DD.` 형식, 범위는 en-dash (`–`)

---

## 빠른 시작 (Quick Start)

```html
<link rel="stylesheet" href="Wanted Design System/colors_and_type.css" />

<!-- 타이포그래피 -->
<h1 class="ds-title-xl">채용 공고</h1>
<p class="ds-body-lg">원하는 회사에 지원하세요.</p>

<!-- 프라이머리 버튼 -->
<button style="
  background: var(--bg-primary);
  color: var(--fg-on-primary);
  border: 0;
  padding: 12px 20px;
  border-radius: var(--radius-md);
  font: 700 16px/1 var(--font-sans);
  letter-spacing: 0.006em;
  cursor: pointer;
">지원하기</button>

<!-- 카드 -->
<div style="
  background: var(--bg-base);
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
">카드 내용</div>
```

---

## 금지 사항

- UI에 이모지 사용
- 긴 레이블에 ALL-CAPS
- `assets/icons/`에 없는 임의 아이콘
- 프로모션 CTA를 제외한 그래디언트 배경
- 흑백 사진 (제품 이미지는 따뜻한 주광, 자연색)
- 컬러 그림자
- 유니코드 문자를 아이콘으로 사용
