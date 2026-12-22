/* ═══════════════════════════════════════════════════════════════════
   EFFECTS, shared by every page. Load it after the page's markup.

   1. Cursor     a circle that follows the mouse, stretches as it moves
                 and inverts what it passes over. It grows on links.
                   data-cursor="View"   shows that word in a red disc
                   data-cursor="big"    a large lens (the name in the footer)
   2. Ripples    the page floats on water: the pointer leaves a wake in a
                 field of small buoys behind the content, a click drops a
                 stone in. It sleeps when the water is calm.
   3. Magnet     [data-magnet] leans toward the pointer.

   All off for visitors who ask for reduced motion (or ?still=1). The
   cursor needs a real mouse; on touch, a tap makes a ripple.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  var root = document.documentElement;
  if (/[?&]still=1/.test(location.search) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function isMouse(e) { return e.pointerType === "mouse" || e.pointerType === "pen"; }

  /* ═══ 1. Cursor ═══ */
  (function () {
    var cur = document.createElement("div"), disc = document.createElement("i"), word = document.createElement("b");
    cur.className = "cur"; cur.setAttribute("aria-hidden", "true"); cur.appendChild(disc); cur.appendChild(word);
    var x = 0, y = 0, tx = 0, ty = 0, vx = 0, vy = 0, on = false, raf = 0, over = null, last = 0;
    var FIELD = "input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]),textarea,select";
    var LINK = "a[href],button,label,summary,[role=button],[role=switch]";

    /* an open pop-up sits above everything, so the circle has to move into it */
    function house() {
      var home = document.querySelector("dialog[open]") || document.body;
      if (cur.parentNode !== home) home.appendChild(cur);
    }
    function read(el) {
      over = el;
      var tag = el && el.closest ? el.closest("[data-cursor]") : null, say = tag && tag.getAttribute("data-cursor"),
          field = el && el.closest && el.closest(FIELD);
      cur.classList.toggle("is-on", on && !field);
      cur.classList.toggle("is-big", say === "big");
      cur.classList.toggle("is-label", !!say && say !== "big");
      cur.classList.toggle("is-link", !say && !!(el && el.closest && el.closest(LINK)));
      if (say && say !== "big") word.textContent = say;
    }
    function frame(now) {
      raf = 0;
      var dt = last ? Math.min(now - last, 40) : 16, f = 1 - Math.exp(-dt / 26);
      last = now;
      var nx = x + (tx - x) * f, ny = y + (ty - y) * f;
      vx += ((nx - x) * 16 / dt - vx) * .35; vy += ((ny - y) * 16 / dt - vy) * .35;
      x = nx; y = ny;
      var sp = Math.min(Math.hypot(vx, vy), 60), s = cur.classList.contains("is-label") ? sp / 260 : sp / 110;
      cur.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0)";
      disc.style.transform = sp > .4 ? "rotate(" + Math.atan2(vy, vx).toFixed(3) + "rad) scale(" + (1 + s).toFixed(3) + "," + (1 - s * .55).toFixed(3) + ")" : "";
      if (Math.abs(tx - x) + Math.abs(ty - y) > .1 || sp > .2) raf = requestAnimationFrame(frame);
      else last = 0;
    }
    function go() { if (!raf) raf = requestAnimationFrame(frame); }
    function leave() { on = false; cur.classList.remove("is-on"); }
    function off() { leave(); root.classList.remove("has-cursor"); }

    window.addEventListener("pointermove", function (e) {
      if (!isMouse(e) || !fine.matches) { off(); return; }
      tx = e.clientX; ty = e.clientY;
      if (!on) { on = true; x = tx; y = ty; vx = vy = 0; house(); root.classList.add("has-cursor"); read(e.target); }
      if (e.target !== over) read(e.target);
      go();
    }, { passive:true });
    window.addEventListener("pointerdown", function (e) { if (!isMouse(e)) { off(); return; } cur.classList.add("is-down"); });
    window.addEventListener("pointerup", function () { cur.classList.remove("is-down"); });
    window.addEventListener("dragend", function () { cur.classList.remove("is-down"); });
    root.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    /* scrolling moves the page under a still mouse: look again at what's there */
    var asked = 0;
    window.addEventListener("scroll", function () {
      if (!on || asked) return;
      asked = setTimeout(function () { asked = 0; if (on) { var el = document.elementFromPoint(tx, ty); if (el && el !== over) read(el); } }, 90);
    }, { passive:true });
    new MutationObserver(function (l) {
      if (!l.some(function (m) { return m.target.nodeName === "DIALOG"; })) return;
      house(); if (on) requestAnimationFrame(function () { read(document.elementFromPoint(tx, ty)); });
    }).observe(document.body, { attributes:true, attributeFilter:["open"], subtree:true });
  })();

  /* ═══ 2. Ripples ═══ */
  (function () {
    var cv = document.createElement("canvas"), c = cv.getContext("2d");
    if (!c) return;
    cv.className = "ripples"; cv.setAttribute("aria-hidden", "true");
    document.body.insertBefore(cv, document.body.firstChild);
    var CELL = 24, cols = 0, rows = 0, h, v, W = 0, H = 0, top = 0, raf = 0, calm = 0;
    var px = -1e4, py = -1e4, lx = null, ly = null, lamp = 0, lampTo = 0, idle = 0, inks = [];

    function size() {
      var d = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0);
      cols = Math.ceil(W / CELL) + 3; rows = Math.ceil(H / CELL) + 3;
      h = new Float32Array(cols * rows); v = new Float32Array(cols * rows);
      top = Math.floor(window.scrollY / CELL);
    }
    function colours() {
      var s = getComputedStyle(root);
      inks = ["--teal", "--ink-3", "--red"].map(function (n) { return s.getPropertyValue(n).trim() || "#0B7A84"; });
    }
    /* the water belongs to the page, so it scrolls with it */
    function follow() {
      var n = Math.floor(window.scrollY / CELL) - top;
      if (!n) return;
      top += n;
      [h, v].forEach(function (a) {
        if (Math.abs(n) >= rows) a.fill(0);
        else if (n > 0) { a.copyWithin(0, n * cols); a.fill(0, (rows - n) * cols); }
        else { a.copyWithin(-n * cols, 0); a.fill(0, 0, -n * cols); }
      });
    }
    function push(x, y, force, reach) {
      var gx = x / CELL + 1, gy = (y + window.scrollY % CELL) / CELL + 1, R = Math.ceil(reach * 2);
      for (var j = Math.max(1, Math.round(gy) - R); j <= Math.min(rows - 2, Math.round(gy) + R); j++)
        for (var i = Math.max(1, Math.round(gx) - R); i <= Math.min(cols - 2, Math.round(gx) + R); i++) {
          var dx = (i - gx) / reach, dy = (j - gy) / reach;
          v[j * cols + i] -= force * Math.exp(-dx * dx - dy * dy);
        }
      calm = 0; if (!raf) raf = requestAnimationFrame(frame);
    }

    function frame() {
      raf = 0; follow();
      var i, j, n, most = 0;
      for (j = 1; j < rows - 1; j++) for (i = 1; i < cols - 1; i++) {
        n = j * cols + i; v[n] = (v[n] + (h[n - 1] + h[n + 1] + h[n - cols] + h[n + cols] - 4 * h[n]) * .2 - h[n] * .045) * .95;
      }
      for (n = 0; n < h.length; n++) { h[n] += v[n]; var m = h[n] < 0 ? -h[n] : h[n]; if (m > most) most = m; }
      idle++; if (idle > 70) lampTo = 0;
      lamp += (lampTo - lamp) * .07;

      c.clearRect(0, 0, W, H);
      var off = window.scrollY % CELL, list = [[], [], []];
      for (j = 1; j < rows - 1; j++) for (i = 1; i < cols - 1; i++) {
        n = j * cols + i;
        var x = (i - 1) * CELL, y = (j - 1) * CELL - off, a = h[n] < 0 ? -h[n] : h[n], ddx = x - px, ddy = y - py,
            near = lamp * Math.max(0, 1 - (ddx * ddx + ddy * ddy) / 44100), al = Math.min(.62, a * 2.2) + near * .3;
        if (al < .03) continue;
        list[a > .2 ? 2 : a > .045 ? 0 : 1].push(x + (h[n - 1] - h[n + 1]) * 16, y + (h[n - cols] - h[n + cols]) * 16, .9 + Math.min(1.7, a * 5) + near * .35, Math.min(.8, al));
      }
      for (var q = 0; q < 3; q++) {
        c.fillStyle = inks[q];
        for (i = 0; i < list[q].length; i += 4) {
          c.globalAlpha = list[q][i + 3]; c.beginPath(); c.arc(list[q][i], list[q][i + 1], list[q][i + 2], 0, 6.2832); c.fill();
        }
      }
      c.globalAlpha = 1;
      calm = most < .012 && lamp < .01 ? calm + 1 : 0;
      if (calm < 12) raf = requestAnimationFrame(frame);
      else { h.fill(0); v.fill(0); c.clearRect(0, 0, W, H); }
    }

    size(); colours();
    window.addEventListener("pointermove", function (e) {
      if (!isMouse(e)) return;
      px = e.clientX; py = e.clientY; lampTo = 1; idle = 0;
      if (lx !== null) {
        var d = Math.hypot(px - lx, py - ly), n = Math.min(12, Math.ceil(d / 14));
        for (var s = 1; s <= n; s++) push(lx + (px - lx) * s / n, ly + (py - ly) * s / n, clamp(d / 60, .015, .17) / Math.sqrt(n), 1.05);
      }
      lx = px; ly = py;
    }, { passive:true });
    root.addEventListener("pointerleave", function () { lampTo = 0; lx = null; });
    window.addEventListener("pointerdown", function (e) { push(e.clientX, e.clientY, 1.1, 1.3); }, { passive:true });
    window.addEventListener("scroll", function () { if (raf) return; if (lamp > .02) raf = requestAnimationFrame(frame); }, { passive:true });
    window.addEventListener("resize", size);
    new MutationObserver(function () { setTimeout(colours, 40); }).observe(root, { attributes:true, attributeFilter:["data-theme"] });
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", colours);
  })();

  /* ═══ 3. Magnet ═══ */
  (function () {
    if (!fine.matches) return;
    Array.prototype.forEach.call(document.querySelectorAll("[data-magnet]"), function (el) {
      var pull = +el.getAttribute("data-magnet") || .22;
      el.addEventListener("pointermove", function (e) {
        if (!isMouse(e)) return;
        var r = el.getBoundingClientRect(), m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
        var dx = e.clientX - (r.left - m.e + r.width / 2), dy = e.clientY - (r.top - m.f + r.height / 2);
        el.style.transform = "translate(" + clamp(dx * pull, -14, 14).toFixed(1) + "px," + clamp(dy * pull, -14, 14).toFixed(1) + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  })();
})();
