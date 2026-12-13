/* 알바노동랩 공통 UI — 모바일 메뉴, 연도 표시, 링크 복사 (ES5) */
(function () {
  function byId(id) {
    return document.getElementById(id);
  }

  // 모바일 메뉴
  var toggle = byId('nav-toggle');
  var nav = byId('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var opened = nav.className.indexOf('is-open') !== -1;
      nav.className = opened ? 'site-nav' : 'site-nav is-open';
      toggle.setAttribute('aria-expanded', opened ? 'false' : 'true');
    });
  }

  // 푸터 연도
  var yearEl = byId('year');
  if (yearEl) {
    yearEl.textContent = '2026';
  }

  // 링크 복사 버튼
  var copyButtons = document.querySelectorAll('[data-copy]');
  var i;
  for (i = 0; i < copyButtons.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy') || '';
        function done() {
          var original = btn.textContent;
          btn.textContent = '복사됨';
          setTimeout(function () { btn.textContent = original; }, 1400);
        }
        if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () {});
        }
      });
    })(copyButtons[i]);
  }

  // 결과 인쇄
  var printButtons = document.querySelectorAll('[data-print]');
  for (i = 0; i < printButtons.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        if (typeof window !== 'undefined' && window.print) { window.print(); }
      });
    })(printButtons[i]);
  }
})();
