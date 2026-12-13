/* 알바노동랩 공통 코어 — 2026년 기준 상수와 숫자 유틸 (ES5 호환) */
var WPK = (function () {
  var CONST = {
    YEAR: 2026,
    MIN_WAGE: 10320,              // 2026년 적용 최저임금(시간급)
    MIN_WAGE_MONTH: 2156880,      // 월 209시간 환산
    WEEKS_PER_MONTH: 4.345,       // 365 / 7 / 12
    MONTH_HOURS_STANDARD: 209,    // 주 40시간 + 주휴 8시간 기준

    // 4대보험 (2026년, 근로자 부담)
    NP_RATE_EMPLOYEE: 0.0475,     // 국민연금 9.5%의 절반
    NP_RATE_TOTAL: 0.095,
    NP_BASE_MIN: 410000,          // 기준소득월액 하한
    NP_BASE_MAX: 6590000,         // 기준소득월액 상한
    NH_RATE_EMPLOYEE: 0.03595,    // 건강보험 7.19%의 절반
    NH_RATE_TOTAL: 0.0719,
    LTC_RATE_OF_NH: 0.1314,       // 장기요양 = 건강보험료의 13.14%
    EI_RATE_EMPLOYEE: 0.009,      // 고용보험(실업급여분) 1.8%의 절반
    EI_RATE_EMPLOYEE_TOTAL: 0.018,

    // 실업급여(구직급여) 2026.1.1 이후 이직자
    JOBSEEK_CAP_BASE: 113500,     // 급여기초임금일액 상한
    JOBSEEK_CAP_DAY: 68100,       // 1일 상한액
    JOBSEEK_RATE: 0.6,
    JOBSEEK_MIN_RATE: 0.8,        // 최저임금의 80%
    WAITING_DAYS: 7,              // 대기기간

    WEEKLY_MIN_HOURS: 15          // 주휴수당 발생 기준
  };

  /** 숫자로 변환. 비어 있거나 숫자가 아니면 fallback */
  function toNum(value, fallback) {
    var n = parseFloat(String(value).replace(/,/g, '').replace(/\s/g, ''));
    if (isNaN(n) || !isFinite(n)) { return (typeof fallback === 'number') ? fallback : 0; }
    return n;
  }

  /** 0 이상으로 제한 */
  function nonNeg(value, fallback) {
    var n = toNum(value, fallback);
    return n < 0 ? 0 : n;
  }

  function clamp(n, min, max) {
    if (n < min) { return min; }
    if (n > max) { return max; }
    return n;
  }

  /** 원 단위 반올림 */
  function round(n) {
    if (!isFinite(n)) { return 0; }
    return Math.round(n);
  }

  /** 10원 미만 절사 (4대보험료 고지 관행). 부동소수점 오차 보정 */
  function floor10(n) {
    if (!isFinite(n) || n <= 0) { return 0; }
    return Math.floor((n + 1e-6) / 10) * 10;
  }

  /** 1,234,567 형식 (toLocaleString 미지원 환경 대응) */
  function comma(n) {
    var v = String(round(n));
    var neg = false;
    if (v.charAt(0) === '-') { neg = true; v = v.substring(1); }
    var out = '';
    var count = 0;
    for (var i = v.length - 1; i >= 0; i--) {
      out = v.charAt(i) + out;
      count++;
      if (count % 3 === 0 && i > 0) { out = ',' + out; }
    }
    return (neg ? '-' : '') + out;
  }

  /** "1,234,567원" */
  function won(n) { return comma(n) + '원'; }

  /** 소수 자리 제한 후 표기 (예: 4.3시간) */
  function hours(n) {
    var v = Math.round(n * 10) / 10;
    var s = String(v);
    if (s.indexOf('.') === -1) { s += '.0'; }
    return s;
  }

  /** 퍼센트 표기 */
  function pct(rate, digits) {
    var d = (typeof digits === 'number') ? digits : 2;
    var v = rate * 100;
    var p = Math.pow(10, d);
    return String(Math.round(v * p) / p) + '%';
  }

  function isNum(value) {
    var n = parseFloat(String(value).replace(/,/g, ''));
    return !isNaN(n) && isFinite(n);
  }

  return {
    CONST: CONST,
    toNum: toNum,
    nonNeg: nonNeg,
    clamp: clamp,
    round: round,
    floor10: floor10,
    comma: comma,
    won: won,
    hours: hours,
    pct: pct,
    isNum: isNum
  };
})();

if (typeof module !== 'undefined' && module.exports) { module.exports = WPK; }
