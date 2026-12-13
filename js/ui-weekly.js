/* 주휴수당 & 알바 월급 계산기 UI (ES5) */
(function () {
  var C = WPK.CONST;

  function el(id) { return document.getElementById(id); }
  function setText(id, value) { var n = el(id); if (n) { n.textContent = value; } }
  function getVal(id, fallback) {
    var n = el(id);
    if (!n) { return fallback; }
    return n.value === '' ? fallback : n.value;
  }
  function show(id, visible) {
    var n = el(id);
    if (!n) { return; }
    n.hidden = !visible;
    n.style.display = visible ? '' : 'none';
  }

  function render() {
    var rate = WPK.nonNeg(getVal('w-rate', C.MIN_WAGE), C.MIN_WAGE);
    var hours = WPK.nonNeg(getVal('w-hours', 20), 20);
    var days = WPK.nonNeg(getVal('w-days', 4), 4);
    var attendNode = el('w-attend');
    var perfect = attendNode ? attendNode.value !== 'absence' : true;

    var w = WeeklyPay.week(rate, hours, perfect);
    var m = WeeklyPay.month(rate, hours, perfect);

    setText('r-holiday-hours', WPK.hours(w.holidayHours) + '시간');
    setText('r-holiday', WPK.won(w.holidayPay));
    setText('r-workpay', WPK.won(w.workPay));
    setText('r-weekpay', WPK.won(w.weekPay));
    setText('r-monthpay', WPK.won(m.monthPay));
    setText('r-monthhours', WPK.hours(m.monthHours) + '시간');
    setText('r-effective', WPK.won(w.effectiveRate));
    setText('r-note', WeeklyPay.verdict(hours, perfect));

    // 1일 평균 근무시간 안내
    var perDay = el('r-perday');
    if (perDay) {
      var avg = days > 0 ? hours / days : 0;
      perDay.textContent = avg > 0 ? WPK.hours(avg) + '시간' : '-';
    }

    // 4대보험 참고 공제
    var useIns = el('w-insurance') ? el('w-insurance').checked : false;
    var monthDays = days * C.WEEKS_PER_MONTH;
    var insurable = hours >= C.WEEKLY_MIN_HOURS && monthDays >= 8;
    var deduct = 0;
    if (useIns && insurable) {
      deduct = FourInsurance.employeeOnly(m.monthPay).employeeTotal;
    }
    setText('r-deduct', useIns ? (insurable ? WPK.won(deduct) : '대상 아님') : '-');
    setText('r-net', useIns && insurable ? WPK.won(m.monthPay - deduct) : WPK.won(m.monthPay));
    show('r-deduct-row', useIns);
    show('r-net-row', useIns);
    setText('r-insure-note', !useIns ? ''
      : (insurable
        ? '국민연금·건강보험·장기요양·고용보험 근로자 부담분을 2026년 요율로 추정했습니다. 소득세·지방소득세는 빠져 있습니다.'
        : '주 15시간 미만이거나 월 근로일수가 8일 미만이면 4대보험 가입 의무가 없을 수 있습니다.'));

    // 5인 미만 안내
    var warn = el('r-warn');
    if (warn) {
      warn.textContent = '';
    }
  }

  function bind(id) {
    var n = el(id);
    if (n) { n.addEventListener('input', render); n.addEventListener('change', render); }
  }

  bind('w-rate'); bind('w-hours'); bind('w-days'); bind('w-attend'); bind('w-insurance');

  // 빠른 선택 버튼
  var chips = document.querySelectorAll('[data-w]');
  for (var i = 0; i < chips.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-w');
        var value = btn.getAttribute('data-value');
        var node = el(target);
        if (node) { node.value = value; }
        render();
      });
    })(chips[i]);
  }

  render();
})();
