/* 연장·야간·휴일근로 가산수당 계산기 UI (ES5) */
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
    var rate = WPK.nonNeg(getVal('o-rate', C.MIN_WAGE), C.MIN_WAGE);
    var baseHours = WPK.nonNeg(getVal('o-base', 40), 40);
    var overtime = WPK.nonNeg(getVal('o-ot', 6), 6);
    var night = WPK.nonNeg(getVal('o-night', 0), 0);
    var holiday8 = WPK.nonNeg(getVal('o-hol8', 0), 0);
    var holidayOver = WPK.nonNeg(getVal('o-holover', 0), 0);
    var holidayNight = WPK.nonNeg(getVal('o-holn', 0), 0);
    var fiveNode = el('o-five');
    var fivePlus = fiveNode ? fiveNode.value !== 'under5' : true;

    var r = Overtime.calc({
      rate: rate,
      baseHours: baseHours,
      overtime: overtime,
      night: night,
      holiday8: holiday8,
      holidayOver: holidayOver,
      holidayNight: holidayNight,
      fivePlus: fivePlus
    });

    setText('r-basepay', WPK.won(r.basePay));
    setText('r-ot', WPK.won(r.overtimePay));
    setText('r-night', WPK.won(r.nightPay));
    setText('r-hol', WPK.won(r.holidayPay));
    setText('r-holn', WPK.won(r.holidayNightPay));
    setText('r-total', WPK.won(r.total));
    setText('r-month', WPK.won(r.monthly));
    setText('r-premium', WPK.won(r.premium));
    setText('r-eff', WPK.won(r.effectiveRate));
    setText('r-hours', WPK.hours(r.workedHours) + '시간');

    // 5인 미만일 때는 가산 항목을 0으로 보여 주고 안내
    show('r-premium-row', fivePlus);
    setText('r-note', fivePlus
      ? '5인 이상 사업장 기준입니다. 연장 1.5배, 야간 +0.5배, 휴일 8시간 이내 1.5배·초과 2배를 적용했습니다. 겹치는 시간은 각각 더해집니다.'
      : '5인 미만 사업장은 근로기준법 제56조 가산수당이 적용되지 않아 실제 근로시간 × 시급으로 계산했습니다.');
  }

  function bind(id) {
    var n = el(id);
    if (n) { n.addEventListener('input', render); n.addEventListener('change', render); }
  }

  bind('o-rate'); bind('o-base'); bind('o-ot'); bind('o-night');
  bind('o-hol8'); bind('o-holover'); bind('o-holn'); bind('o-five');

  var chips = document.querySelectorAll('[data-o]');
  for (var i = 0; i < chips.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var node = el(btn.getAttribute('data-o'));
        if (node) { node.value = btn.getAttribute('data-value'); }
        render();
      });
    })(chips[i]);
  }

  render();
})();
