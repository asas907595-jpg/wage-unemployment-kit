/* 실업급여(구직급여) 모의계산기 UI (ES5) */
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
    var wageTotal = WPK.nonNeg(getVal('u-wage', 6000000), 6000000);
    var periodDays = WPK.nonNeg(getVal('u-days', 92), 92);
    var hoursPerDay = WPK.clamp(WPK.toNum(getVal('u-hours', 8), 8), 1, 8);
    var months = WPK.nonNeg(getVal('u-months', 24), 24);
    var age = WPK.nonNeg(getVal('u-age', 35), 35);
    var disabled = el('u-disabled') ? el('u-disabled').checked : false;

    var r = Unemployment.calc({
      wageTotal: wageTotal,
      periodDays: periodDays,
      hoursPerDay: hoursPerDay,
      months: months,
      age: age,
      disabled: disabled
    });

    setText('r-daily', WPK.won(r.daily));
    setText('r-avg', WPK.won(r.avgDaily));
    setText('r-base', WPK.won(r.baseDaily));
    setText('r-raw', WPK.won(r.raw));
    setText('r-lower', WPK.won(r.lower));
    setText('r-upper', WPK.won(r.upper));
    setText('r-days', r.days + '일');
    setText('r-fourweek', WPK.won(r.fourWeek));
    setText('r-total', WPK.won(r.total));
    setText('r-wait', WPK.won(r.waitingDeduction));

    var applied = '평균임금의 60%가 그대로 적용되었습니다.';
    if (r.applied === 'lower') {
      applied = '계산액이 하한액보다 낮아 하한액(최저임금의 80%)이 적용되었습니다.';
    } else if (r.applied === 'upper') {
      applied = '계산액이 상한액을 넘어 2026년 상한액 68,100원이 적용되었습니다.';
    }
    setText('r-applied', applied);
    setText('r-insured', Math.round(r.insuredDays) + '일');

    var eligibleNode = el('r-eligible');
    if (eligibleNode) {
      if (r.eligible) {
        eligibleNode.textContent = '가입기간 180일 요건 충족(약 ' + Math.round(r.insuredDays) + '일)';
        eligibleNode.className = 'result-note';
      } else {
        eligibleNode.textContent = '피보험 단위기간이 180일 미만이면 원칙적으로 수급자격이 없습니다. (현재 약 ' + Math.round(r.insuredDays) + '일)';
        eligibleNode.className = 'result-note';
      }
    }

    setText('r-summary', '1일 ' + WPK.won(r.daily) + ' × ' + r.days + '일 = ' + WPK.won(r.total));
  }

  function bind(id) {
    var n = el(id);
    if (n) { n.addEventListener('input', render); n.addEventListener('change', render); }
  }

  bind('u-wage'); bind('u-days'); bind('u-hours'); bind('u-months'); bind('u-age'); bind('u-disabled');

  var chips = document.querySelectorAll('[data-u]');
  for (var i = 0; i < chips.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var node = el(btn.getAttribute('data-u'));
        if (node) { node.value = btn.getAttribute('data-value'); }
        render();
      });
    })(chips[i]);
  }

  render();
})();
