/* 2026 실업급여(구직급여) 모의계산 로직 (ES5) */
var Unemployment = (function () {
  var C = WPK.CONST;

  /** 고용보험 가입기간(개월)과 연령으로 소정급여일수 산정 */
  function benefitDays(months, age, disabled) {
    var m = WPK.nonNeg(months, 0);
    var old = (WPK.toNum(age, 0) >= 50) || disabled === true;
    if (m < 12) { return 120; }
    if (m < 36) { return old ? 180 : 150; }
    if (m < 60) { return old ? 210 : 180; }
    if (m < 120) { return old ? 240 : 210; }
    return old ? 270 : 240;
  }

  /**
   * 1일 구직급여액
   * @param {number} avgDaily 1일 평균임금
   * @param {number} hoursPerDay 1일 소정근로시간
   */
  function dailyAmount(avgDaily, hoursPerDay) {
    var h = WPK.clamp(WPK.toNum(hoursPerDay, 8), 1, 8);
    var avg = WPK.nonNeg(avgDaily, 0);
    var base = Math.min(avg, C.JOBSEEK_CAP_BASE);
    var raw = base * C.JOBSEEK_RATE;
    var lower = C.MIN_WAGE * h * C.JOBSEEK_MIN_RATE;
    var upper = C.JOBSEEK_CAP_DAY;
    var daily = WPK.clamp(raw, lower, upper);
    return {
      avgDaily: avg,
      baseDaily: base,
      raw: raw,
      lower: lower,
      upper: upper,
      daily: daily,
      // 어느 쪽이 적용됐는지
      applied: raw < lower ? 'lower' : (raw >= upper ? 'upper' : 'normal'),
      hoursPerDay: h
    };
  }

  /**
   * 전체 모의계산
   * @param {object} input {wageTotal, periodDays, hoursPerDay, months, age, disabled}
   */
  function calc(input) {
    var o = input || {};
    var wageTotal = WPK.nonNeg(o.wageTotal, 0);
    var periodDays = WPK.nonNeg(o.periodDays, 92) || 92;
    var avgDaily = wageTotal / periodDays;
    var d = dailyAmount(avgDaily, o.hoursPerDay);
    var days = benefitDays(o.months, o.age, o.disabled);
    var insuredDays = WPK.nonNeg(o.months, 0) * 30;
    var eligible = insuredDays >= 180;
    var total = WPK.round(d.daily * days);

    return {
      avgDaily: avgDaily,
      baseDaily: d.baseDaily,
      raw: d.raw,
      lower: d.lower,
      upper: d.upper,
      daily: d.daily,
      applied: d.applied,
      days: days,
      total: total,
      insuredDays: insuredDays,
      eligible: eligible,
      // 4주(28일) 단위 지급액
      fourWeek: WPK.round(d.daily * 28),
      // 실업인정 1회(4주) 기준
      monthlyApprox: WPK.round(d.daily * 30),
      waitingDeduction: WPK.round(d.daily * C.WAITING_DAYS)
    };
  }

  /** 하한액 표 (1일 소정근로시간별) */
  function lowerTable() {
    var rows = [];
    for (var h = 8; h >= 1; h--) {
      rows.push({ hours: h, amount: C.MIN_WAGE * h * C.JOBSEEK_MIN_RATE });
    }
    return rows;
  }

  return {
    calc: calc,
    dailyAmount: dailyAmount,
    benefitDays: benefitDays,
    lowerTable: lowerTable
  };
})();

if (typeof module !== 'undefined' && module.exports) { module.exports = Unemployment; }
