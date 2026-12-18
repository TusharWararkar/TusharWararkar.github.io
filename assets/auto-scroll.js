/* ═══════════════════════════════════════════════════════════════════
   AUTO-SCROLL: sideways rows that move by themselves.
   Shared by all three pages. Load it before the page's own script.

     AutoScroll.steps(row, { every:3200 })   one item at a time (shelves)
     AutoScroll.drift(row, { speed:26 })     slow, steady glide (chips)
     AutoScroll.watch(row)                   only tells you when to hold off

   Rows go to the end, then come back. They only move when they overflow
   and are on screen, and they wait while someone is using them: mouse
   over the row, a touch, swipe or wheel (plus REST ms), keyboard focus
   inside, or a dialog open. Off for visitors who ask for reduced motion.
   ═══════════════════════════════════════════════════════════════════ */
window.AutoScroll = (function () {
  "use strict";
  var REST = 5000;   /* ms to wait after someone touches or scrolls a row */
  var off = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
            /[?&]still=1/.test(location.search);

  /* Focus only counts when it came from the keyboard; a tapped button
     keeps focus and would otherwise hold its row forever. */
  var keys = false;
  document.addEventListener("keydown", function () { keys = true; }, true);
  document.addEventListener("pointerdown", function () { keys = false; }, true);

  /* also: other elements that count as using the row (a shelf's arrows) */
  function watch(row, also) {
    var over = 0, touching = false, until = 0, seen = !("IntersectionObserver" in window);
    function rest() { until = Date.now() + REST; }
    [row].concat(also || []).forEach(function (n) {
      n.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") over++; });
      n.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") over = Math.max(0, over - 1); });
      n.addEventListener("click", rest);
    });
    row.addEventListener("pointerdown", rest);
    row.addEventListener("wheel", rest, { passive: true });
    row.addEventListener("touchstart", function () { touching = true; rest(); }, { passive: true });
    ["touchend", "touchcancel"].forEach(function (t) {
      row.addEventListener(t, function (e) { touching = e.touches.length > 0; rest(); }, { passive: true });
    });
    if (!seen) new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; }, { threshold: 0.3 }).observe(row);

    return {
      overflows: function () { return row.scrollWidth - row.clientWidth > 4; },
      held: function () {
        return off || !seen || document.hidden || over > 0 || touching || Date.now() < until ||
               (keys && row.contains(document.activeElement)) || !!document.querySelector("dialog[open]");
      }
    };
  }

  function steps(row, o) {
    o = o || {};
    var w = watch(row, o.also), dir = 1;
    if (off) return;
    function move() {
      if (w.held() || !w.overflows()) return;
      var items = Array.prototype.filter.call(row.children, function (n) { return !n.hidden; });
      if (items.length < 2) return;
      var max = row.scrollWidth - row.clientWidth;
      if (row.scrollLeft >= max - 4) dir = -1;
      else if (row.scrollLeft <= 4) dir = 1;
      row.scrollBy({ left: dir * (items[1].offsetLeft - items[0].offsetLeft), behavior: "smooth" });
    }
    /* delay keeps neighbouring rows from moving in lockstep */
    setTimeout(function () { setInterval(move, o.every || 3200); }, o.delay || 0);
  }

  /* o.stop(): return true to leave the row where it is, e.g. once a filter is on */
  function drift(row, o) {
    o = o || {};
    var w = watch(row, o.also), dir = 1, pos = 0, last = 0, wait = 0;
    if (off) return;
    function frame(now) {
      requestAnimationFrame(frame);
      var dt = Math.min(now - last, 50); last = now;
      if (w.held() || !w.overflows() || (o.stop && o.stop())) return;
      if (Math.abs(row.scrollLeft - pos) > 2) pos = row.scrollLeft;   /* someone moved it */
      if (now < wait) return;
      var max = row.scrollWidth - row.clientWidth;
      pos += dir * (o.speed || 26) * dt / 1000;
      if (pos >= max) { pos = max; dir = -1; wait = now + 1800; }
      else if (pos <= 0) { pos = 0; dir = 1; wait = now + 1800; }
      row.scrollLeft = pos;
    }
    setTimeout(function () { requestAnimationFrame(frame); }, o.delay || 1500);
  }

  return { watch: watch, steps: steps, drift: drift };
})();
