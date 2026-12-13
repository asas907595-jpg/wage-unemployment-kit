/* 메인 페이지 주휴수당 빠른 계산 위젯 (ES5) */
(function () {
  var C = WPK.CONST;

  function el(id) { return document.getElementById(id); }
  function setText(id, value) {
    var node = el(id);
    if (node) { node.textContent = value; }
  }
  function val(id, fallback) {
    var node = el(id);
    if (!node) { return fallback; }
    return node.value === '' ? fallback : node.value;
  }

  function render() {
    var rate = WPK.nonNeg(val('q-rate', C.MIN_WAGE), C.MIN_WAGE);
    var hours = WPK.nonNeg(val('q-hours', 20), 20);
    var attend = el('q-attend') ? el('q-attend').value : 'perfect';
    var perfect = attend !== 'absence';

    var w = WeeklyPay.week(rate, hours, perfect);
    var m = WeeklyPay.month(rate, hours, perfect);

    setText('q-holiday', WPK.won(w.holidayPay));
    setText('q-week', WPK.won(w.weekPay));
    setText('q-month', WPK.won(m.monthPay));
    setText('q-note', WeeklyPay.verdict(hours, perfect));

    var eff = el('q-eff');
    if (eff) {
      eff.textContent = '주휴 포함 실질 시급 ' + WPK.won(w.effectiveRate) + ' · 월 ' + WPK.hours(m.monthHours) + '시간';
    }
  }

  function bind(id) {
    var node = el(id);
    if (node) { node.addEventListener('input', render); node.addEventListener('change', render); }
  }

  bind('q-rate');
  bind('q-hours');
  bind('q-attend');

  var sets = document.querySelectorAll('[data-q]');
  for (var i = 0; i < sets.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var node = el(btn.getAttribute('data-q'));
        if (node) { node.value = btn.getAttribute('data-value'); }
        render();
      });
    })(sets[i]);
  }

  render();
})();
