/* 2026 연장·야간·휴일근로 가산수당 계산 로직 (ES5) */
var Overtime = (function () {
  var C = WPK.CONST;

  var RATE = {
    overtime: 1.5,        // 연장근로: 1 + 0.5
    night: 0.5,           // 야간근로 가산: +0.5
    holidayWithin8: 1.5,  // 휴일 8시간 이내: 1 + 0.5
    holidayOver8: 2.0     // 휴일 8시간 초과: 1 + 1.0
  };

  /**
   * @param {object} input
   *  rate, baseHours, overtime, night, holiday8, holidayOver, holidayNight, fivePlus
   */
  function calc(input) {
    var o = input || {};
    var rate = WPK.nonNeg(o.rate, 0);
    var baseHours = WPK.nonNeg(o.baseHours, 0);
    var overtime = WPK.nonNeg(o.overtime, 0);
    var night = WPK.nonNeg(o.night, 0);
    var holiday8 = WPK.nonNeg(o.holiday8, 0);
    var holidayOver = WPK.nonNeg(o.holidayOver, 0);
    var holidayNight = WPK.nonNeg(o.holidayNight, 0);
    var fivePlus = o.fivePlus !== false; // 기본값: 5인 이상

    var basePay = WPK.round(rate * baseHours);
    var otPay = WPK.round(rate * overtime * RATE.overtime);
    var nightPay = WPK.round(rate * night * RATE.night);
    var holPay = WPK.round(rate * (holiday8 * RATE.holidayWithin8 + holidayOver * RATE.holidayOver8));
    var holNightPay = WPK.round(rate * holidayNight * RATE.night);

    var total;
    var premium;
    var workedHours = baseHours + overtime + night + holiday8 + holidayOver + holidayNight;

    if (fivePlus) {
      total = basePay + otPay + nightPay + holPay + holNightPay;
      premium = WPK.round(rate * (overtime * 0.5 + night * 0.5 + holiday8 * 0.5 + holidayOver * 1.0 + holidayNight * 0.5));
    } else {
      // 5인 미만: 가산수당 규정 미적용 → 실제 근로시간 × 시급
      total = WPK.round(rate * workedHours);
      otPay = WPK.round(rate * overtime);
      nightPay = WPK.round(rate * night);
      holPay = WPK.round(rate * (holiday8 + holidayOver));
      holNightPay = WPK.round(rate * holidayNight);
      premium = 0;
    }

    return {
      basePay: basePay,
      overtimePay: otPay,
      nightPay: nightPay,
      holidayPay: holPay,
      holidayNightPay: holNightPay,
      total: total,
      premium: premium,
      workedHours: workedHours,
      monthly: WPK.round(total * C.WEEKS_PER_MONTH),
      effectiveRate: workedHours > 0 ? total / workedHours : 0,
      fivePlus: fivePlus,
      rates: RATE
    };
  }

  return { calc: calc, RATE: RATE };
})();

if (typeof module !== 'undefined' && module.exports) { module.exports = Overtime; }
