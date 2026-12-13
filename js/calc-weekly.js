/* 2026 주휴수당 & 알바 월급 계산 로직 (ES5) */
var WeeklyPay = (function () {
  var C = WPK.CONST;

  /**
   * 주 단위 계산
   * @param {number} rate     시급
   * @param {number} hours    주 소정근로시간
   * @param {boolean} perfect 개근 여부 (결근이 없으면 true)
   */
  function week(rate, hours, perfect) {
    var h = WPK.nonNeg(hours, 0);
    var r = WPK.nonNeg(rate, 0);
    var eligible = (h >= C.WEEKLY_MIN_HOURS) && perfect === true;

    // 주휴시간 = (주 소정근로시간 / 40) × 8, 최대 8시간
    var holidayHours = 0;
    if (eligible) {
      holidayHours = Math.min((h / 40) * 8, 8);
    }

    var workPay = WPK.round(h * r);
    var holidayPay = WPK.round(holidayHours * r);
    var total = workPay + holidayPay;

    return {
      eligible: eligible,
      holidayHours: holidayHours,
      holidayPay: holidayPay,
      workPay: workPay,
      weekPay: total,
      // 주휴를 포함한 실질 시급
      effectiveRate: h > 0 ? total / h : 0,
      reason: eligible ? 'ok'
        : (perfect !== true ? 'absence' : 'under15')
    };
  }

  /**
   * 월 환산 (평균 4.345주)
   */
  function month(rate, hours, perfect) {
    var w = week(rate, hours, perfect);
    var h = WPK.nonNeg(hours, 0);
    var monthHours = (h + w.holidayHours) * C.WEEKS_PER_MONTH;
    var monthPay = WPK.round((h + w.holidayHours) * WPK.nonNeg(rate, 0) * C.WEEKS_PER_MONTH);
    return {
      week: w,
      monthHours: monthHours,
      monthPay: monthPay,
      yearPay: monthPay * 12,
      monthHolidayPay: WPK.round(w.holidayPay * C.WEEKS_PER_MONTH)
    };
  }

  /** 주 15시간 기준 안내 문구 */
  function verdict(hours, perfect) {
    if (perfect !== true) {
      return '결근이 있는 주에는 주휴수당이 발생하지 않습니다.';
    }
    if (WPK.nonNeg(hours, 0) < C.WEEKLY_MIN_HOURS) {
      return '주 소정근로시간이 15시간 미만이라 주휴수당 대상이 아닙니다.';
    }
    return '주 15시간 이상·개근 요건을 충족해 주휴수당이 발생합니다.';
  }

  return { week: week, month: month, verdict: verdict };
})();

if (typeof module !== 'undefined' && module.exports) { module.exports = WeeklyPay; }
