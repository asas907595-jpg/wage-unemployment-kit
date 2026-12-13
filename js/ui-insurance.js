/* 4대보험 간이 계산기 UI (ES5) */
(function () {
  var C = WPK.CONST;

  function el(id) { return document.getElementById(id); }
  function setText(id, value) { var n = el(id); if (n) { n.textContent = value; } }
  function getVal(id, fallback) {
    var n = el(id);
    if (!n) { return fallback; }
    return n.value === '' ? fallback : n.value;
  }

  function render() {
    var pay = WPK.nonNeg(getVal('i-pay', 3000000), 3000000);
    var sizeNode = el('i-size');
    var size = sizeNode ? sizeNode.value : 'under150';
    var injuryRate = WPK.nonNeg(getVal('i-injury', 1.47), 1.47);

    var r = FourInsurance.calc(pay, size, injuryRate);

    setText('r-np-e', WPK.won(r.np.employee));
    setText('r-np-r', WPK.won(r.np.employer));
    setText('r-np-base', WPK.won(r.npBase));
    setText('r-nh-e', WPK.won(r.nh.employee));
    setText('r-nh-r', WPK.won(r.nh.employer));
    setText('r-ltc-e', WPK.won(r.ltc.employee));
    setText('r-ltc-r', WPK.won(r.ltc.employer));
    setText('r-ei-e', WPK.won(r.ei.employee));
    setText('r-ei-r', WPK.won(r.ei.employer));
    setText('r-stab', WPK.won(r.ei.stability));
    setText('r-injury', WPK.won(r.injury));
    setText('r-emp-total', WPK.won(r.employeeTotal));
    setText('r-er-total', WPK.won(r.employerTotal));
    setText('r-total', WPK.won(r.total));
    setText('r-net', WPK.won(r.netPay));
    setText('r-rate', WPK.pct(r.employeeRate, 2));
    setText('r-net-note', '세전 ' + WPK.won(r.pay) + ' − 근로자 부담 ' + WPK.won(r.employeeTotal) + ' (소득세·지방소득세 제외)');

    var verdict = el('r-minwage');
    if (verdict) {
      var monthlyHours = C.MONTH_HOURS_STANDARD;
      var minMonthly = C.MIN_WAGE_MONTH;
      if (pay < minMonthly) {
        verdict.textContent = '2026년 최저임금 월 환산액(' + WPK.won(minMonthly) + ', 월 ' + monthlyHours + '시간 기준)보다 낮습니다.';
      } else {
        verdict.textContent = '2026년 최저임금 월 환산액(' + WPK.won(minMonthly) + ') 이상입니다.';
      }
    }
  }

  function bind(id) {
    var n = el(id);
    if (n) { n.addEventListener('input', render); n.addEventListener('change', render); }
  }

  bind('i-pay'); bind('i-size'); bind('i-injury');

  var chips = document.querySelectorAll('[data-i]');
  for (var i = 0; i < chips.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var node = el(btn.getAttribute('data-i'));
        if (node) { node.value = btn.getAttribute('data-value'); }
        render();
      });
    })(chips[i]);
  }

  render();
})();
