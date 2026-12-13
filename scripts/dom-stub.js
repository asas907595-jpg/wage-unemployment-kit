/* 테스트용 최소 DOM 스텁 (ES5) — 실제 계산기 UI 스크립트를 그대로 실행하기 위한 것 */
var __els = {};

function __El(id, tag) {
  this.id = id || '';
  this.tagName = String(tag || 'div').toUpperCase();
  this.value = '';
  this.checked = false;
  this.textContent = '';
  this.innerHTML = '';
  this.className = '';
  this.hidden = false;
  this.style = {};
  this.attrs = {};
  this.classList = {
    add: function () {},
    remove: function () {},
    toggle: function () {},
    contains: function () { return false; }
  };
}
__El.prototype.addEventListener = function () {};
__El.prototype.removeEventListener = function () {};
__El.prototype.setAttribute = function (k, v) { this.attrs[k] = String(v); };
__El.prototype.getAttribute = function (k) {
  return this.attrs.hasOwnProperty(k) ? this.attrs[k] : null;
};
__El.prototype.appendChild = function () {};
__El.prototype.focus = function () {};

function __getId(id) {
  if (!__els.hasOwnProperty(id)) {
    __els[id] = new __El(id, 'div');
  }
  return __els[id];
}

var document = {
  readyState: 'complete',
  title: '',
  documentElement: new __El('html', 'html'),
  body: new __El('body', 'body'),
  getElementById: function (id) { return __getId(id); },
  querySelectorAll: function () { return []; },
  querySelector: function () { return null; },
  addEventListener: function () {},
  createElement: function (tag) { return new __El('', tag); }
};

var window = {
  print: function () {},
  matchMedia: function () { return { matches: false, addListener: function () {} }; },
  addEventListener: function () {},
  scrollTo: function () {}
};

var navigator = { clipboard: null };

function setTimeout(fn) { if (typeof fn === 'function') { fn(); } return 0; }

/* DEFAULTS: 페이지 HTML에서 추출한 입력 기본값 (러너가 주입) */
function __applyDefaults() {
  if (typeof DEFAULTS === 'undefined') { return; }
  var id;
  for (id in DEFAULTS) {
    if (!DEFAULTS.hasOwnProperty(id)) { continue; }
    var node = __getId(id);
    var d = DEFAULTS[id];
    if (d.hasOwnProperty('value')) { node.value = d.value; }
    if (d.hasOwnProperty('checked')) { node.checked = d.checked; }
  }
}

function __snapshot() {
  var out = {};
  var id;
  for (id in __els) {
    if (!__els.hasOwnProperty(id)) { continue; }
    out[id] = {
      text: String(__els[id].textContent),
      value: String(__els[id].value),
      checked: !!__els[id].checked,
      hidden: !!__els[id].hidden
    };
  }
  return out;
}

__applyDefaults();
