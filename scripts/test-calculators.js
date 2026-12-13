/* 계산 로직 단위 테스트 (ES5, dukpy/브라우저 공용)
 * 실행: python3 scripts/run-tests.py
 */

var TESTS = 0;
var FAILS = 0;
var LOG = [];

function ok(name, cond, detail) {
  TESTS++;
  if (!cond) {
    FAILS++;
    LOG.push('FAIL :: ' + name + (detail ? ' :: ' + detail : ''));
  }
}

function eq(name, actual, expected) {
  ok(name, String(actual) === String(expected), 'expected ' + expected + ', got ' + actual);
}

function near(name, actual, expected, tolerance) {
  var t = tolerance || 0.51;
  ok(name, Math.abs(actual - expected) <= t, 'expected ~' + expected + ', got ' + actual);
}

/* ---------- 코어 ---------- */
eq('comma 1234567', WPK.comma(1234567), '1,234,567');
eq('comma 0', WPK.comma(0), '0');
eq('comma -45000', WPK.comma(-45000), '-45,000');
eq('won 247680', WPK.won(247680), '247,680원');
eq('toNum with comma', WPK.toNum('1,234,500'), 1234500);
eq('toNum fallback', WPK.toNum('abc', 7), 7);
eq('floor10 14171.49', WPK.floor10(14171.49), 14170);
eq('clamp low', WPK.clamp(100, 410000, 6590000), 410000);
eq('clamp high', WPK.clamp(9000000, 410000, 6590000), 6590000);
eq('pct', WPK.pct(0.0971733, 2), '9.72%');

/* ---------- 주휴수당 ---------- */
var w20 = WeeklyPay.week(10320, 20, true);
eq('주휴 20h 시간', w20.holidayHours, 4);
eq('주휴 20h 수당', w20.holidayPay, 41280);
eq('주휴 20h 주급', w20.weekPay, 247680);
eq('주휴 20h 실질시급', w20.effectiveRate, 12384);

var w15 = WeeklyPay.week(10320, 15, true);
eq('주휴 15h 시간', w15.holidayHours, 3);
eq('주휴 15h 수당', w15.holidayPay, 30960);
eq('주휴 15h 주급', w15.weekPay, 185760);

var w40 = WeeklyPay.week(10320, 40, true);
eq('주휴 40h 시간', w40.holidayHours, 8);
eq('주휴 40h 수당', w40.holidayPay, 82560);
eq('주휴 40h 주급', w40.weekPay, 495360);

var w45 = WeeklyPay.week(10320, 45, true);
eq('주휴 45h 상한 8시간', w45.holidayHours, 8);
eq('주휴 45h 주급', w45.weekPay, 546960);

var w10 = WeeklyPay.week(10320, 10, true);
eq('15시간 미만 대상 아님', w10.eligible, false);
eq('15시간 미만 주휴 0', w10.holidayPay, 0);
eq('15시간 미만 사유', w10.reason, 'under15');

var wAbsent = WeeklyPay.week(10320, 20, false);
eq('결근 시 대상 아님', wAbsent.eligible, false);
eq('결근 시 주휴 0', wAbsent.holidayPay, 0);
eq('결근 사유', wAbsent.reason, 'absence');

var m20 = WeeklyPay.month(10320, 20, true);
eq('월 환산 20h', m20.monthPay, 1076170);
near('월 근로시간 20h', m20.monthHours, 104.28, 0.01);
eq('월 주휴수당 20h', m20.monthHolidayPay, 179362);

var m40 = WeeklyPay.month(10320, 40, true);
eq('월 환산 40h', m40.monthPay, 2152339);

/* ---------- 실업급여 ---------- */
eq('급여일수 6개월', Unemployment.benefitDays(6, 35, false), 120);
eq('급여일수 24개월 35세', Unemployment.benefitDays(24, 35, false), 150);
eq('급여일수 24개월 55세', Unemployment.benefitDays(24, 55, false), 180);
eq('급여일수 24개월 장애인', Unemployment.benefitDays(24, 35, true), 180);
eq('급여일수 48개월 40세', Unemployment.benefitDays(48, 40, false), 180);
eq('급여일수 48개월 50세', Unemployment.benefitDays(48, 50, false), 210);
eq('급여일수 84개월 40세', Unemployment.benefitDays(84, 40, false), 210);
eq('급여일수 84개월 60세', Unemployment.benefitDays(84, 60, false), 240);
eq('급여일수 144개월 40세', Unemployment.benefitDays(144, 40, false), 240);
eq('급여일수 144개월 60세', Unemployment.benefitDays(144, 60, false), 270);

var d1 = Unemployment.dailyAmount(100000, 8);
eq('하한 적용', d1.daily, 66048);
eq('하한 판정', d1.applied, 'lower');
eq('하한액 8시간', d1.lower, 66048);

var d2 = Unemployment.dailyAmount(200000, 8);
eq('상한 적용', d2.daily, 68100);
eq('상한 판정', d2.applied, 'upper');
eq('기초일액 상한', d2.baseDaily, 113500);

var d3 = Unemployment.dailyAmount(112000, 8);
eq('60% 그대로', d3.daily, 67200);
eq('일반 판정', d3.applied, 'normal');

var d4 = Unemployment.dailyAmount(50000, 4);
eq('4시간 하한', d4.daily, 33024);

var u1 = Unemployment.calc({
  wageTotal: 9000000, periodDays: 92, hoursPerDay: 8, months: 24, age: 35, disabled: false
});
near('평균임금', u1.avgDaily, 97826.09, 0.01);
eq('1일 급여', u1.daily, 66048);
eq('급여일수', u1.days, 150);
eq('총 수급액', u1.total, 9907200);
eq('4주 수령액', u1.fourWeek, 1849344);
eq('180일 충족', u1.eligible, true);

var u2 = Unemployment.calc({
  wageTotal: 1500000, periodDays: 92, hoursPerDay: 8, months: 4, age: 30, disabled: false
});
eq('180일 미달', u2.eligible, false);
eq('4개월 급여일수', u2.days, 120);

/* ---------- 4대보험 ---------- */
var i1 = FourInsurance.calc(3000000, 'under150', 1.47);
eq('국민연금 근로자', i1.np.employee, 142500);
eq('건강보험 근로자', i1.nh.employee, 107850);
eq('장기요양 근로자', i1.ltc.employee, 14170);
eq('고용보험 근로자', i1.ei.employee, 27000);
eq('근로자 합계', i1.employeeTotal, 291520);
eq('실수령액', i1.netPay, 2708480);
eq('고용안정 요율', i1.ei.stability, 7500);
eq('산재보험', i1.injury, 44100);
eq('사업주 합계', i1.employerTotal, 343120);
eq('4대보험 총액', i1.total, 634640);
eq('근로자 부담률', WPK.pct(i1.employeeRate, 2), '9.72%');

var i2 = FourInsurance.calc(7000000, 'large', 0);
eq('국민연금 상한 기준', i2.npBase, 6590000);
eq('국민연금 상한액', i2.np.employee, 313020);
eq('1000인 이상 고용안정', i2.ei.stability, 59500);

var i3 = FourInsurance.calc(300000, 'under150', 0);
eq('국민연금 하한 기준', i3.npBase, 410000);
eq('국민연금 하한액', i3.np.employee, 19470);

var i4 = FourInsurance.employeeOnly(2000000);
eq('근로자 부담만', i4.employeeTotal, 194340);
eq('사업주 산재 0', i4.injury, 0);

/* ---------- 가산수당 ---------- */
var o1 = Overtime.calc({ rate: 10320, baseHours: 40, overtime: 6, night: 0, holiday8: 0, holidayOver: 0, holidayNight: 0, fivePlus: true });
eq('기본급', o1.basePay, 412800);
eq('연장수당', o1.overtimePay, 92880);
eq('주 합계', o1.total, 505680);
eq('월 환산', o1.monthly, 2197180);
eq('가산 합계', o1.premium, 30960);

var o2 = Overtime.calc({ rate: 10320, baseHours: 40, overtime: 6, night: 6, holiday8: 0, holidayOver: 0, holidayNight: 0, fivePlus: true });
eq('야간 가산', o2.nightPay, 30960);
eq('연장+야간 합계', o2.total, 536640);

var o3 = Overtime.calc({ rate: 10320, baseHours: 40, overtime: 0, night: 0, holiday8: 8, holidayOver: 2, holidayNight: 0, fivePlus: true });
eq('휴일 8+2 수당', o3.holidayPay, 165120);

var o4 = Overtime.calc({ rate: 10320, baseHours: 40, overtime: 0, night: 0, holiday8: 0, holidayOver: 0, holidayNight: 0, fivePlus: true });
eq('가산 없음 합계', o4.total, 412800);
eq('가산 없음 할증', o4.premium, 0);

var o5 = Overtime.calc({ rate: 10320, baseHours: 40, overtime: 6, night: 0, holiday8: 0, holidayOver: 0, holidayNight: 0, fivePlus: false });
eq('5인 미만 연장', o5.overtimePay, 61920);
eq('5인 미만 합계', o5.total, 474720);
eq('5인 미만 할증 0', o5.premium, 0);
eq('5인 미만 근로시간', o5.workedHours, 46);

var o6 = Overtime.calc({ rate: 12000, baseHours: 40, overtime: 0, night: 0, holiday8: 0, holidayOver: 0, holidayNight: 4, fivePlus: true });
eq('휴일 야간 가산', o6.holidayNightPay, 24000);

/* ---------- 결과 ---------- */
LOG.push('TESTS=' + TESTS + ' FAILS=' + FAILS);
for (var i = 0; i < LOG.length; i++) {
  print(LOG[i]);
}
