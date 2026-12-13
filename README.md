# 알바노동랩 (Alba Labor Lab)

2026년 기준 **주휴수당·실업급여·4대보험·가산수당 계산기**와 **근로권리 가이드**를 제공하는 독립 정적 웹사이트입니다.
빌드 도구 없이 HTML/CSS/JS만으로 동작하며, GitHub Pages의 `/wage-unemployment-kit/` 서브패스와 커스텀 도메인 루트(`/`) 어디에 올려도 상대경로로 연결됩니다.

- 기준 URL: `https://asas907595-jpg.github.io/wage-unemployment-kit`
- 문의: asas907595@gmail.com
- 디자인: 딥 슬레이트 `#0f172a` + 비비드 오렌지 `#ea580c` + 웜 아이보리, 둥근 카드·큰 숫자 인포그래픽, 모바일 우선
- 광고: Google AdSense `ca-pub-2724184968728867`

## 페이지 구성 (17개 HTML + 404)

```
index.html                                  허브 + 주휴수당 빠른 계산 위젯
calculators/index.html                      계산기 모음
calculators/weekly-pay.html                 2026 주휴수당 & 알바 월급 계산기
calculators/unemployment.html               실업급여(구직급여) 모의계산기
calculators/four-insurance.html             4대보험 간이 계산기
calculators/overtime.html                   연장·야간·휴일 가산수당 계산기
guides/index.html                           가이드 모음
guides/minimum-wage-weekly-2026.html        2026 최저임금과 주휴수당 발생 요건
guides/unemployment-180days.html            피보험 단위기간 180일과 자진퇴사 인정 사유
guides/parttime-under-15-hours-insurance.html  초단시간 근로자 4대보험
guides/under-5-employees-labor-law.html     5인 미만 사업장 근로기준법 차이
guides/severance-pay-parttime.html          알바 퇴직금과 평균임금
guides/unpaid-wage-report.html              임금체불 신고와 간이대지급금
about.html / privacy.html / terms.html / contact.html
404.html                                    (AdSense 스크립트 제외)
```

## 파일 구조

```
css/style.css            디자인 시스템 전체
js/core.js               2026 상수 + 숫자 유틸 (ES5)
js/calc-weekly.js        주휴수당 계산 로직
js/calc-unemployment.js  실업급여 계산 로직
js/calc-insurance.js     4대보험 계산 로직
js/calc-overtime.js      가산수당 계산 로직
js/ui-*.js               각 페이지의 입력 바인딩·결과 렌더링
js/common.js             모바일 메뉴, 연도, 복사·인쇄 버튼
scripts/run-tests.py     계산 로직 + 화면 렌더링 테스트 (dukpy)
scripts/test-calculators.js  단위 테스트 케이스 (92개)
scripts/verify.py        정적 사이트 검증 (링크·id·head·sitemap·분량 등)
scripts/dom-stub.js      UI 테스트용 최소 DOM
```

## 검증 실행

```bash
cd wage-unemployment-kit
python3 scripts/run-tests.py   # 계산 로직 92 + 화면 렌더링 71 = 163 checks
python3 scripts/verify.py      # 1,299 static checks
```

두 스크립트 모두 0으로 종료하면 통과입니다. `verify.py`는 다음을 확인합니다.

- `.nojekyll`, `ads.txt`, `robots.txt`, `sitemap.xml` 존재와 내용
- 404를 제외한 모든 HTML `<head>`의 AdSense 스크립트
- title/description/canonical/viewport, `lang="ko"`, h1 1개
- id 중복, `label for`, `#anchor`, `data-*` 버튼 대상
- 모든 내부 링크·CSS·JS의 상대경로 해석과 실제 파일 존재
- UI 스크립트가 참조하는 id가 해당 페이지에 존재
- index에서 모든 페이지 도달 가능, sitemap URL과 파일 일치
- 가이드 6편 본문 3,500자 이상

## 2026년 적용 기준값

| 항목 | 값 | 비고 |
|---|---|---|
| 최저임금 | 시간급 10,320원 / 월 2,156,880원 | 209시간 기준, 2025.8.5 고시 |
| 국민연금 | 총 9.5% (근로자 4.75%) | 기준소득월액 41만~659만 원 |
| 건강보험 | 총 7.19% (근로자 3.595%) | |
| 장기요양 | 건강보험료의 13.14% | 노사 각 50% |
| 고용보험 | 실업급여 1.8% (근로자 0.9%) | 고용안정·직능개발 사업주 0.25~0.85% |
| 실업급여 상한 | 1일 68,100원 | 2026.1.1 이후 이직자 |
| 실업급여 하한 | 1일 66,048원 (8시간) | 최저임금 × 80% |
| 주휴수당 | 주 15시간 이상 + 개근 | (주 시간÷40)×8, 최대 8시간 |
| 가산수당 | 연장 1.5배 / 야간 +0.5 / 휴일 1.5·2배 | 5인 이상 |

요율·금액이 바뀌면 `js/core.js`의 `CONST`만 수정하고, 가이드 상단의 기준 연도와 `sitemap.xml`의 `lastmod`, 각 페이지의 `dateModified`를 갱신한 뒤 테스트를 다시 실행하세요.

## 배포

1. 저장소 루트에 이 폴더의 내용을 올립니다.
2. GitHub Pages를 `main` 브랜치 루트로 설정합니다.
3. `.nojekyll`이 있으므로 Jekyll 처리를 거치지 않습니다.
4. 커스텀 도메인을 붙여도 모든 링크가 상대경로라 그대로 동작합니다. (canonical·sitemap·robots의 URL은 도메인에 맞게 교체)

## 주의

계산 결과와 가이드는 일반 정보이며 법적 판단을 대신하지 않습니다. 실제 급여·수급액은 근로계약, 취업규칙, 고용센터 심사에 따라 달라집니다.
