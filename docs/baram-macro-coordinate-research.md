# 바람의나라 클래식 좌표 매크로 — 진단 & 개선 가이드

> 전제: Python + OpenCV, `cv2.matchTemplate`로 화면의 좌표 숫자를 미리 저장한 숫자
> 이미지와 비교하는 방식. "좌표 숫자를 자꾸 못 읽는다"가 핵심 증상.
>
> 이 문서는 시중 바람의나라 클래식 매크로 작동 원리 + OpenCV/OCR/화면캡처
> 다각도 웹 리서치(교차검증)를 정리한 실용 가이드입니다.

---

## 0. 핵심 결론 먼저

- 지금 방식(**좌표 숫자를 화면에서 이미지로 읽기**)은 바람의나라 커뮤니티에서
  **가장 덜 쓰이고 가장 잘 깨지는** 경로다.
- 실전 주류는 두 갈래: **(1) 메모리 리딩으로 X/Y 직접 읽기**,
  **(2) 그리드 셀 기반 추적 + ImageSearch**.
- 바람의나라는 **격자(그리드) 기반** 게임이라, 실제 X/Y 숫자값은 커뮤니티에서
  "별로 중요하지 않다"고 본다. 좌표 숫자를 정밀하게 읽으려는 접근 자체가 과할 수 있다.

---

## 1. 왜 지금 방식이 깨지나 (근본 원인 진단)

증상 대부분은 `matchTemplate`의 구조적 한계에서 온다.

| # | 원인 | 왜 문제인가 | 근거 |
|---|------|------------|------|
| 1 | 스케일 불변성 없음 | matchTemplate은 템플릿과 화면 속 숫자가 픽셀 단위로 같은 크기여야 함. 게임 창 크기/해상도 변하면 즉시 실패 | OpenCV Q&A, PyImageSearch |
| 2 | DPI 스케일링 | Windows 배율이 125%/150%면 캡처 영역이 오프셋/리사이즈돼 저장 템플릿과 픽셀 스케일이 어긋남 (1px만 어긋나도 깨짐) | ShareX #165, OBS #8706 |
| 3 | 배경 변화 | 숫자 뒤 배경(맵/이펙트)이 바뀌면 사각형 템플릿 안 배경 픽셀이 상관계수를 떨어뜨림 | OpenCV mask 문서 |
| 4 | 안티앨리어싱/렌더링 | 폰트 외곽 반투명 픽셀이 캡처마다 미묘하게 달라짐. JPEG 저장이면 압축 artifact까지 겹침 | OpenCV 템플릿 문서 |
| 5 | 캡처 타이밍 | 숫자가 아직 렌더 안 됐거나 이동 중 좌표 갱신 중간에 캡처하면 반쯤 그려진/빈 프레임을 잡음 | 렌더 프레임 동기화 |
| 6 | 매칭 메서드/임계값 오용 | TM_SQDIFF는 minLoc이 정답인데 maxLoc 쓰면 최악 매치 반환. 임계값(0.7 등)도 케이스별 튜닝 필요 | OpenCV 공식 문서 |

핵심: 좌표는 0~9가 위치/순서가 계속 바뀌므로 "좌표 전체 이미지"를 통째로
템플릿화하면 조합 폭발로 거의 못 맞춘다. **자리별 단일 숫자(0~9)로 쪼개서** 인식해야 한다.

---

## 2. 현재 방식 유지하며 즉시 적용할 개선책 (우선순위순)

### (1) 전처리 파이프라인 추가 — 효과 가장 큼

```python
import cv2

roi = capture_coord_region()              # 좌표 ROI만 캡처
gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
# 바람의나라 좌표는 보통 밝은 글자 / 어두운 배경 -> 색 마스킹이 가장 강력
# (글자 색만 남기고 나머지 0으로) cv2.inRange 활용 가능
_, binary = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
binary = cv2.resize(binary, None, fx=3, fy=3, interpolation=cv2.INTER_NEAREST)
```

- 이진화(Otsu)로 안티앨리어싱/배경 변화 제거 (원인 3, 4 해결)
- 색상 마스킹이 이 게임엔 특히 효과적 (좌표 글자색 고정 -> `cv2.inRange`로 글자만 추출)
- 비트맵 폰트는 업스케일 시 INTER_NEAREST (OCR용이면 INTER_CUBIC)

### (2) 템플릿도 같은 전처리로 저장
저장 템플릿과 런타임 캡처를 동일 파이프라인(이진화 흑백)으로 맞추면 픽셀 차이 소멸.
PNG(무손실) 저장, JPEG 금지.

### (3) 자리별 단일 숫자 템플릿 (0~9, 10장)
좌표 전체가 아니라 숫자 한 글자씩. 각 자리 ROI마다 0~9 매칭 후 best score 선택.
조합 폭발 제거.

### (4) DPI 고정
```python
import ctypes
ctypes.windll.shcore.SetProcessDpiAwareness(2)  # PER_MONITOR_DPI_AWARE
```
SetProcessDPIAware(구버전)보다 정확. Windows 배율 변화로 깨지던 문제(원인 2) 차단.

### (5) 매칭 메서드 점검
`TM_CCOEFF_NORMED` + maxLoc 권장(밝기 변화에 강함). 마스크 필요하면
`TM_SQDIFF`/`TM_CCORR_NORMED`만 마스크 지원.

### (6) 캡처 타이밍
이동이 끝난 뒤 좌표 안정화될 때 캡처. 연속 2프레임 좌표가 같을 때만 채택
(반쯤 렌더된 프레임 거름).

---

## 3. 더 나은 숫자 인식 — 템플릿 vs OCR vs 전용 분류기

리서치 결론: **고정 비트맵 폰트엔 일반 OCR보다 전용 매칭/분류기가 더 정확.**

- 고정폰트 -> 템플릿/kNN/작은 CNN이 최적. "rigid, fixed-format 문자엔 템플릿 매칭이
  최고 성능"(arXiv 1806.07202). kNN 숫자분류 93~97%, 소형 CNN 98.8~99.2%(OpenCV
  kNN 튜토리얼). 바람의나라 좌표는 폰트 고정이라 0~9 한 번만 라벨링하면 거의 100% 가능.
- OCR을 쓴다면 Tesseract 설정:
  ```python
  config = '--psm 7 --oem 3 -c tessedit_char_whitelist=0123456789'
  ```
  - PSM 10=단일문자, 7=한 줄, 8=단어. 좌표 한 줄이면 7.
  - 주의: OEM 1(LSTM)은 whitelist 무시됨 -> OEM 3 또는 0 사용 (Tesseract #998)
  - Tesseract는 300DPI 이상 권장 -> 글자 높이 20~30px 되게 업스케일. 8px 미만은
    거의 노이즈 처리됨.
  - LSTM은 어두운 글자/밝은 배경 가정 -> 게임이 밝은 글자면 반전(invert) 필수
  - 잘라낸 숫자 주위 10px 테두리 추가하면 인식률 상승
- 엔진 비교: PaddleOCR가 Tesseract보다 노이즈에 강함(91.5% vs 84.3%), EasyOCR보다
  빠름(12.7 vs 4.2 FPS). 단, 셋 다 작은 UI 숫자엔 특화 안 됨 -> 직접 테스트 필수.

추천: 좌표 폰트가 고정이니 0~9 전용 kNN/템플릿 분류기를 만들 것. OCR보다 빠르고
정확하고 의존성도 가볍다.

---

## 4. 화면 캡처를 견고하게

- 속도: pyautogui(느림, 디스크 경유) < mss(네이티브) < dxcam/BetterCam(DXGI Desktop
  Duplication, 240Hz급). mss는 충분히 빠르고 안정적이라 시작점으로 적합.
- 특정 창만 캡처: win32gui.FindWindow로 hwnd -> PrintWindow + PW_RENDERFULLCONTENT(0x2)
  플래그면 DirectX 렌더 창/가려진 백그라운드 창도 캡처 가능(Win8.1+). 단순 BitBlt는
  게임에서 검은 화면 나올 수 있음.
- ROI 앵커링(가장 중요): 좌표 영역을 화면 절대좌표가 아니라 게임 창 클라이언트 영역
  기준 오프셋으로 저장. 매 프레임 GetClientRect + ClientToScreen로 재계산하면 창을
  옮겨도 ROI가 따라감. 또는 좌표창 옆 고정 UI를 앵커 이미지로 matchTemplate해서 ROI 보정.
- DPI 주의: pyautogui/pyscreeze는 system-aware만, mss는 per-monitor -> 라이브러리 섞으면
  멀티모니터/고DPI에서 좌표 어긋남. 한 가지로 통일.
- 빈 프레임: Desktop Duplication은 화면 변화 없으면 grab()이 None 반환 -> None을
  "빈 캡처"로 오인 말 것.

---

## 5. 바람의나라 실전 커뮤니티가 실제로 쓰는 방식

화면 숫자 OCR은 이 게임에서 가장 덜 쓰이는 방법이다. 실전 주류는 다음.

### (1) 메모리 리딩 — 가장 정확 (영문 NexusTK권 주류)

공개 레퍼런스 봇 `PROJECT-AUTOMATION-TK`(GitHub, AutoHotkey)가 좌표를 메모리에서
직접 읽는다. pymem으로 그대로 포팅 가능한 구조:

- 정적 오프셋: `STAT_OFFSET = 0x2FE238`, `DIRECTION_OFFSET = 0x2DD490`
- X좌표: `read(baseAddress + STAT_OFFSET, "UInt", 0xFC)`
- Y좌표: 같은 base에 offset `0x100`
- 대체 리더: `getXCoordinateAlt`(0x100), `getYCoordinateAlt`(0x104)는 DIRECTION_OFFSET 기준
- 렌더용 "draw" 좌표(0x108/0x10C): 이동 애니메이션 중 부드러운 추적용
- `NexusTK.exe`에 ReadProcessMemory로 붙어 RAM에서 직접 읽음 (화면 아님)

주의: 위 오프셋은 영문 NexusTK 클라이언트 기준. 한국 바람의나라 클래식엔 그대로
안 맞는다. 방법론은 동일 — Cheat Engine으로 4-byte float "unknown initial value" 스캔
-> 이동하며 increase/decrease rescan -> 포인터 스캔으로 재부팅에도 살아남는 경로 확보.
X 찾으면 Y는 보통 +4 바이트(연속 float). pymem `read_float(addr)`로 읽음.
한국 클래식 "향기서버"는 AHK + Cheat Engine 좌표 찾기 전용 강좌 게시판도 운영 중.

### (2) 그리드 셀 기반 추적 — 이 게임의 진짜 위치 로직 (가장 권장)

가장 중요한 통찰: 바람의나라는 격자 기반 게임이라, 커뮤니티는
"캐릭터 스프라이트 크기 = 1 격자 셀로 보고, 뷰포트에 체스판 같은 격자를 깔아 셀
개수로 거리를 계산. 실제 X/Y 숫자값은 별로 중요하지 않다"고 본다.
즉 좌표 숫자를 정밀히 읽는 것 자체가 과한 접근. 화면 중앙 고정된 내 캐릭터 기준으로
몇 칸 이동을 세는 게 더 견고하다.

### (3) ImageSearch / 픽셀서치 — 한국 클래식 AHK 씬 주류

- 몬스터/캐릭터를 이미지로 등록해 AHK ImageSearch로 화면 위치를 찾음
- RGB 픽셀서치는 tolerance 10~30/255, ImageSearch는 confidence 임계값으로 운용
- Python이면 `pyautogui.locateOnScreen(confidence=0.9)`로 동일 가능
- 장점: 메모리 안 건드려 탐지 회피 유리. 단점: 해상도/조명/애니메이션에 취약

### (4) 밴 리스크

넥슨은 외부 자동화를 공식 금지하고 180일 정지 사례가 문서화돼 있다
(baram.nexon.com). 그래서 제작자들이 탐지 쉬운 메모리 에디팅보다 AHK 스크립트
방식으로 기우는 경향.

---

## 6. 대안 아키텍처 비교표

| 방식 | 정확도 | 게임 패치 취약성 | 밴 리스크 | 난이도 |
|------|--------|-----------------|----------|--------|
| 메모리 리딩 (pymem/Cheat Engine 포인터체인) | 최고(게임 내부 X/Y 직접) | 높음(패치마다 포인터 깨짐) | 높음 | 중~상 |
| 미니맵 템플릿 매칭 (플레이어 blip 추적) | 미니맵 픽셀 단위 | UI 변경 시 깨짐 | 낮음(화면만) | 중 |
| 그리드 셀/캐릭터 스프라이트 추적 | 상대 이동 견고 | 낮음 | 낮음 | 하~중 |
| 특징점 맵 정합 (ORB/SIFT) | 높음/견고 | 낮음 | 낮음 | 상 |

미니맵 실전 사례: Auto-Maple은 메모리 안 읽고 순수 OpenCV 템플릿 매칭으로 미니맵
경계 + 플레이어 마커만 찾아 위치 추정, 과거 위치를 quadtree에 저장하고 A*로 길찾기.
바람의나라도 미니맵이 있으면 화면 OCR보다 훨씬 견고할 수 있다.

---

## 7. 권장 로드맵 (현실적 순서)

1. 지금 당장: `SetProcessDpiAwareness(2)` + 이진화/색마스킹 전처리 + 자리별 0~9 단일
   숫자 템플릿 + PNG 저장. 이것만으로 대부분의 "못 읽음"이 해결될 가능성 높음.
2. 그래도 불안정: 0~9 kNN 분류기로 교체(라벨링 1회). 이동 후 좌표 안정화 + 연속
   2프레임 일치 검증.
3. ROI가 자꾸 어긋나면: 게임 창 클라이언트 기준 ROI 앵커링.
4. OCR/화면인식 자체가 한계면: 그리드 셀 추적(섹션 5-2) 또는 미니맵 기반 위치추정으로
   아키텍처 전환.
5. 정확도 최우선이면: 메모리 리딩(섹션 5-1). 단, 밴/패치 리스크 감수.

전략 요약:
- 정확도가 목표면 -> 메모리 리딩. 화면 인식 문제가 통째로 사라짐.
- 밴 회피/견고함이 목표면 -> 그리드 셀 추적 + ImageSearch. 이 게임의 실제 작동 모델에 부합.

---

## 참고: 이 작업은 게임 운영정책(ToS) 위반 소지

게임 자동화는 대개 운영정책 위반이라 계정 제재 가능성이 있다(실제 180일 정지 사례
존재). 개인 학습/실험 범위에서만 활용하고 리스크는 감안할 것.

---

## 출처 (주요)

작동 원리 / 바람의나라:
- PROJECT-AUTOMATION-TK (NexusTK 메모리 봇): https://github.com/Digbased/PROJECT-AUTOMATION-TK/blob/master/NexusTK.ahk
- AutoHotkey NexusTK 메모리 스크립트: https://www.autohotkey.com/boards/viewtopic.php?t=112164
- cheatdot 바람의나라 클래식 매크로: https://cheatdot.com/games/baram_country/877
- postype 그리드 셀 추적 설명: https://www.postype.com/@cpuu/post/12118970
- fmkorea ImageSearch 활용: https://www.fmkorea.com/5983253909
- 넥슨 매크로 제재 안내: https://baram.nexon.com/BaramKin/View/25213

OpenCV 템플릿 매칭:
- OpenCV 템플릿 매칭 공식 문서: https://docs.opencv.org/4.x/d4/dc6/tutorial_py_template_matching.html
- 멀티스케일 매칭(PyImageSearch): https://pyimagesearch.com/2015/01/26/multi-scale-template-matching-using-python-opencv/
- OpenCV 임계처리 문서: https://docs.opencv.org/4.x/d7/d4d/tutorial_py_thresholding.html

OCR:
- Tesseract ImproveQuality(공식): https://github.com/tesseract-ocr/tessdoc/blob/main/ImproveQuality.md
- PSM 모드 설명: https://pyimagesearch.com/2021/11/15/tesseract-page-segmentation-modes-psms-explained-how-to-improve-your-ocr-accuracy/
- whitelist + OEM 이슈: https://github.com/tesseract-ocr/tesseract/issues/998
- OpenCV kNN 숫자 인식: https://docs.opencv.org/4.x/d8/d4b/tutorial_py_knn_opencv.html

대안 아키텍처:
- Auto-Maple (미니맵 템플릿 매칭 봇): https://github.com/tanjeffreyz/auto-maple
- pymem 문서: https://pymem.readthedocs.io/en/stable/api_pymem_memory.html
- WowClassicGrindBot (순수 픽셀봇): https://github.com/Xian55/WowClassicGrindBot
- ORB vs SIFT 비교: https://datahacker.rs/feature-matching-methods-comparison-in-opencv/

화면 캡처:
- DXcam: https://github.com/ra1nty/DXcam
- BetterCam: https://github.com/RootKit-Org/BetterCam
- python-mss DPI 이슈: https://github.com/BoboTiG/python-mss/issues/116
- Windows DPI awareness: https://learn.microsoft.com/en-us/windows/win32/api/shellscalingapi/ne-shellscalingapi-process_dpi_awareness
