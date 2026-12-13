/* 2026 4대보험 간이 계산 로직 (ES5) */
var FourInsurance = (function () {
  var C = WPK.CONST;

  // 사업장 규모별 고용안정·직업능력개발 보험료율(사업주 전액 부담)
  var STABILITY = {
    under150: 0.0025,   // 150인 미만
    priority: 0.0045,   // 150인 이상 우선지원대상기업
    mid: 0.0065,        // 150인 이상 1,000인 미만
    large: 0.0085       // 1,000인 이상, 국가·지방자치단체
  };

  function stabilityRate(key) {
    if (STABILITY.hasOwnProperty(key)) { return STABILITY[key]; }
    return STABILITY.under150;
  }

  /**
   * 월 보수 기준 4대보험료
   * @param {number} pay 월 보수(세전, 비과세 제외)
   * @param {string} size 사업장 규모 키
   * @param {number} injuryRate 산재보험료율(%) — 사업주 전액, 0이면 미계산
   */
  function calc(pay, size, injuryRate) {
    var p = WPK.nonNeg(pay, 0);

    // 국민연금: 기준소득월액 상·하한 적용
    var npBase = WPK.clamp(p, C.NP_BASE_MIN, C.NP_BASE_MAX);
    var npEmployee = WPK.floor10(npBase * C.NP_RATE_EMPLOYEE);
    var npEmployer = WPK.floor10(npBase * C.NP_RATE_EMPLOYEE);

    // 건강보험: 보수월액 기준
    var nhEmployee = WPK.floor10(p * C.NH_RATE_EMPLOYEE);
    var nhEmployer = WPK.floor10(p * C.NH_RATE_EMPLOYEE);

    // 장기요양: 건강보험료 × 13.14% (노사 각 50%)
    var ltcEmployee = WPK.floor10(nhEmployee * C.LTC_RATE_OF_NH);
    var ltcEmployer = WPK.floor10(nhEmployer * C.LTC_RATE_OF_NH);

    // 고용보험: 실업급여분 1.8%를 노사 각 0.9%
    var eiEmployee = WPK.floor10(p * C.EI_RATE_EMPLOYEE);
    var eiEmployer = WPK.floor10(p * C.EI_RATE_EMPLOYEE);
    var stability = WPK.floor10(p * stabilityRate(size));
    var eiEmployerTotal = eiEmployer + stability;

    // 산재보험: 사업주 전액 (입력 요율, %)
    var injury = WPK.floor10(p * (WPK.nonNeg(injuryRate, 0) / 100));

    var employeeTotal = npEmployee + nhEmployee + ltcEmployee + eiEmployee;
    var employerTotal = npEmployer + nhEmployer + ltcEmployer + eiEmployerTotal + injury;

    return {
      pay: p,
      npBase: npBase,
      np: { employee: npEmployee, employer: npEmployer },
      nh: { employee: nhEmployee, employer: nhEmployer },
      ltc: { employee: ltcEmployee, employer: ltcEmployer },
      ei: { employee: eiEmployee, employer: eiEmployer, stability: stability, employerTotal: eiEmployerTotal },
      injury: injury,
      employeeTotal: employeeTotal,
      employerTotal: employerTotal,
      total: employeeTotal + employerTotal,
      netPay: WPK.round(p - employeeTotal),
      employeeRate: p > 0 ? employeeTotal / p : 0
    };
  }

  /** 근로자 부담분만 간단히 (주휴 계산기 연동용) */
  function employeeOnly(pay) {
    return calc(pay, 'under150', 0);
  }

  return { calc: calc, employeeOnly: employeeOnly, STABILITY: STABILITY, stabilityRate: stabilityRate };
})();

if (typeof module !== 'undefined' && module.exports) { module.exports = FourInsurance; }
