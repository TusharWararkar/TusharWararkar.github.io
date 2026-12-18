/* ═══════════════════════════════════════════════════════════════════
   THEME SWITCH: fills in every <button class="tswitch"> and keeps its
   aria-checked (true = dark) in step with the page's theme, however the
   theme was changed: this switch, another switch, the library's lamp, or
   the system setting. Each page still does the actual flip on click.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  var root = document.documentElement;
  var INNER =
    '<span class="tswitch__track" aria-hidden="true">' +
      '<i class="tswitch__halo"></i>' +
      '<i class="tswitch__star" style="--x:1.55em;--y:.55em;--s:.5em;--sd:.12s;--tw:2.8s"></i>' +
      '<i class="tswitch__star" style="--x:.75em;--y:.72em;--s:.34em;--sd:.2s;--tw:2.2s"></i>' +
      '<i class="tswitch__star" style="--x:1.15em;--y:1.3em;--s:.36em;--sd:.28s;--tw:3.1s"></i>' +
      '<i class="tswitch__star" style="--x:2.35em;--y:.72em;--s:.34em;--sd:.36s;--tw:2.5s"></i>' +
      '<i class="tswitch__star" style="--x:2.05em;--y:1.45em;--s:.28em;--sd:.44s;--tw:1.9s"></i>' +
      '<i class="tswitch__star tswitch__star--dot" style="--x:1.9em;--y:1em;--s:.1em;--sd:.3s;--tw:1.6s"></i>' +
      '<i class="tswitch__star tswitch__star--dot" style="--x:2.62em;--y:1.35em;--s:.09em;--sd:.4s;--tw:2.1s"></i>' +
      '<i class="tswitch__star tswitch__star--dot" style="--x:2.05em;--y:.3em;--s:.09em;--sd:.22s;--tw:1.8s"></i>' +
      '<i class="tswitch__star tswitch__star--dot" style="--x:.45em;--y:1.32em;--s:.09em;--sd:.16s;--tw:2.3s"></i>' +
      '<i class="tswitch__cloud tswitch__cloud--back"></i>' +
      '<i class="tswitch__cloud tswitch__cloud--front"></i>' +
    '</span>' +
    '<span class="tswitch__slide" aria-hidden="true"><span class="tswitch__knob">' +
      '<i class="tswitch__moon"><b></b><b></b><b></b></i>' +
    '</span></span>' +
    '<span class="tswitch__pop" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';

  function isDark() {
    var t = root.getAttribute("data-theme");
    if (t) return t === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  var switches = Array.prototype.slice.call(document.querySelectorAll(".tswitch"));
  if (!switches.length) return;

  function sync() {
    var d = String(isDark());
    switches.forEach(function (s) {
      s.setAttribute("aria-checked", d);
      s.title = d === "true" ? "Switch to light mode" : "Switch to dark mode";
    });
  }

  switches.forEach(function (s) {
    if (!s.querySelector(".tswitch__knob")) s.innerHTML = INNER;
    s.setAttribute("role", "switch");
    if (!s.getAttribute("aria-label")) s.setAttribute("aria-label", "Dark mode");
    s.classList.add("is-still");
    s.addEventListener("click", function () {
      s.classList.remove("is-anim");
      void s.offsetWidth;            /* restart the squish and bubbles */
      s.classList.add("is-anim");
      clearTimeout(s._t);
      s._t = setTimeout(function () { s.classList.remove("is-anim"); }, 1300);
    });
  });
  sync();
  /* Let the first paint land in place, then allow movement. */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      switches.forEach(function (s) { s.classList.remove("is-still"); });
    });
  });

  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  if (mq.addEventListener) mq.addEventListener("change", sync);
  else if (mq.addListener) mq.addListener(sync);
})();
