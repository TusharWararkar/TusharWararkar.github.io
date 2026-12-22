/* ═══════════════════════════════════════════════════════════════════
   THE SIGN: the big name at the bottom of the page, standing in the
   harbour. The look is in assets/effects.css (.sign).

   The letters are painted in "difference" mode, so they turn into the
   opposite of whatever passes behind them: a ship that sails by, the sun
   (or the moon) coming up, and a container on a crane that follows the
   pointer. Click to let the container go; the crane fetches another.
   The letters stretch toward the pointer, like something soft.

   In the page:
     <footer class="sign" data-sign>
       <div class="sign__stage"><p class="sign__name">Tushar</p></div>
       <div class="sign__sea"> ... small print ... </div>
     </footer>

   With reduced motion (or ?still=1) everything holds still.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  var foot = document.querySelector("[data-sign]");
  if (!foot) return;
  var stage = foot.querySelector(".sign__stage"), name = foot.querySelector(".sign__name");
  if (!stage || !name) return;
  var calm = /[?&]still=1/.test(location.search) || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COLOURS = ["--c1", "--c2", "--c4", "--c5", "--c3"], shade = 0;

  /* ── the drawings ── */
  function box(x, y, c) {
    return '<g transform="translate(' + x + " " + y + ')"><rect width="56" height="26" rx="1" style="fill:var(' + c + ')"/><rect width="56" height="26" fill="url(#sgRib)"/>' +
      '<rect width="56" height="2.4" fill="rgba(0,0,0,.2)"/><rect y="23.6" width="56" height="2.4" fill="rgba(0,0,0,.28)"/><path d="M48 4v18M51.5 4v18" stroke="rgba(0,0,0,.3)"/></g>';
  }
  var LOAD = [[348, 358, "--c1"], [404, 358, "--c2"], [460, 358, "--c3"], [516, 358, "--c4"], [572, 358, "--c5"], [628, 358, "--c1"], [348, 332, "--c6"], [404, 332, "--c4"],
    [460, 332, "--c1"], [516, 332, "--c7"], [572, 332, "--c2"], [628, 332, "--c4"], [404, 306, "--c2"], [460, 306, "--c5"], [516, 306, "--c1"], [572, 306, "--c4"], [460, 280, "--c4"], [516, 280, "--c2"]];
  var SHIP = '<svg class="sign__ship" viewBox="246 272 522 168" aria-hidden="true"><defs><pattern id="sgRib" width="5" height="26" patternUnits="userSpaceOnUse"><rect width="1.6" height="26" fill="rgba(0,0,0,.16)"/></pattern></defs>' +
    '<g style="fill:var(--bridge,var(--white))"><path d="M268 318h74v66h-74zM262 310h86v9h-86zM287 310l2-30h26l2 30z"/><path d="M335 310V282M327 290H343" style="stroke:var(--bridge,var(--white))" stroke-width="2"/></g>' +
    '<path d="M288 288h28v8h-28z" style="fill:var(--boot)"/><path d="M289 278h26v4h-26z" style="fill:var(--chassis)"/>' +
    '<path d="M274 323h62v7h-62zM274 338h10v5h-10zM290 338h10v5h-10zM306 338h10v5h-10zM322 338h10v5h-10zM274 352h10v5h-10zM290 352h10v5h-10zM306 352h10v5h-10zM322 352h10v5h-10zM274 366h10v5h-10zM290 366h10v5h-10zM306 366h10v5h-10zM322 366h10v5h-10z" style="fill:var(--win)"/>' +
    LOAD.map(function (b) { return box(b[0], b[1], b[2]); }).join("") +
    '<path d="M700 372h34v12h-34z" style="fill:var(--white)"/><path d="M250 384H762L744 438H270Q252 422 250 384Z" style="fill:var(--hull)"/><path d="M256 420H749.7L744 438H270Q260 431 256 420Z" style="fill:var(--boot)"/>' +
    '<path d="M250 382h512v3H250z" style="fill:var(--white)"/><text x="738" y="405" text-anchor="end" font-size="13" letter-spacing="1.5" style="fill:var(--white);font-family:var(--f-stencil)">RASAYAN</text></svg>';
  function crateArt(c) {
    return '<svg viewBox="-2 -9 60 37" aria-hidden="true"><path d="M8 0 28-8.5 48 0" fill="none" style="stroke:var(--cable)" stroke-width="1"/><path d="M-1-1.6h58v2.6H-1z" style="fill:var(--crane-2)"/>' + box(0, 1, c) + "</svg>";
  }

  /* ── set the stage ── */
  var word = name.textContent.trim(), letters;
  name.setAttribute("aria-label", word); name.textContent = "";
  letters = word.split("").map(function (ch) {
    var s = document.createElement("span"); s.setAttribute("aria-hidden", "true"); s.textContent = ch; name.appendChild(s);
    return { el:s, k:calm ? 1 : .02, v:0, x:0 };
  });
  var back = document.createElement("div");
  back.className = "sign__back"; back.setAttribute("aria-hidden", "true");
  back.innerHTML = '<i class="sign__sun"></i>' + SHIP + '<i class="sign__rail"></i><i class="sign__rope"></i><i class="sign__trolley"></i><div class="sign__crate"></div>';
  stage.insertBefore(back, name);
  function $(s) { return back.querySelector(s); }
  var sun = $(".sign__sun"), ship = $(".sign__ship"), rope = $(".sign__rope"), trolley = $(".sign__trolley"), crate = $(".sign__crate");
  crate.innerHTML = crateArt(COLOURS[0]);

  var W = 1, H = 1, SEA = 26, RAIL = 12, SHIPW = 1, BOXW = 1, BOXH = 1, REST = 1;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function measure() {
    W = stage.clientWidth || 1;
    name.style.fontSize = "100px";
    var natural = letters.reduce(function (sum, l) { return sum + l.el.offsetWidth; }, 0) || 300, fs = 100 * W * .985 / natural;
    name.style.fontSize = fs.toFixed(1) + "px";
    /* short, wide letters on a phone would look lost: let them stand taller there */
    REST = clamp(1.95 - W / 1900, 1.16, 1.75);
    var tall = fs * .7 * REST;
    H = Math.round(Math.min(tall * 1.42 + 34, Math.max(window.innerHeight * .8, tall * 1.2 + 30)));
    stage.style.height = H + "px";
    SHIPW = clamp(W * .43, 236, 780);     /* low enough to keep the top half of the letters clean */
    ship.style.width = SHIPW + "px";
    ship.style.bottom = (SEA - SHIPW * .048).toFixed(1) + "px";      /* afloat: the red paint under water, the hull above */
    BOXW = clamp(W * .17, 104, 250); BOXH = BOXW * 37 / 60; crate.style.width = BOXW + "px";
    letters.forEach(function (l) { l.x = l.el.offsetLeft + l.el.offsetWidth / 2; });
  }

  /* ── the moving parts ── */
  var px = 0, py = 0, inside = false, lastIn = -1e9, seen = !("IntersectionObserver" in window), raf = 0, last = 0, clock = 0, sail = .2, pWas = 0, falling = [];
  var tx = 0, tv = 0, len = 60, lv = 0, ang = 0, av = 0;       /* trolley, rope length, swing */

  function put(el, x, y, rest) { el.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0)" + (rest || ""); }
  function pose(p) {
    var bob = Math.sin(clock * 1.05);
    put(ship, sail * (W + SHIPW * 1.1) - SHIPW * 1.05, bob * 3, " rotate(" + (Math.sin(clock * .8) * .35).toFixed(3) + "deg)");
    put(sun, 0, (1 - p) * H * .62);
    var cx = tx + Math.sin(ang) * len, cy = RAIL + Math.cos(ang) * len;
    put(trolley, tx, 0);
    rope.style.transform = "translate3d(" + tx.toFixed(2) + "px," + RAIL + "px,0) rotate(" + (-ang).toFixed(4) + "rad) scaleY(" + Math.max(.01, len).toFixed(1) + ")";
    put(crate, cx - BOXW / 2, cy, " rotate(" + (-ang).toFixed(4) + "rad)");
    letters.forEach(function (l) { l.el.style.transform = "scaleY(" + (REST * l.k).toFixed(4) + ")"; });
    return { x:cx, y:cy };
  }

  function frame(now) {
    raf = 0;
    if (!seen) { last = 0; return; }
    var dt = last ? Math.min(now - last, 40) / 1000 : 1 / 60; last = now; clock += dt;
    var top = stage.getBoundingClientRect().top, p = clamp((window.innerHeight - top) / H, 0, 1);
    sail = sail + dt / 52 + (p - pWas) * .2; pWas = p;
    if (sail > 1) sail -= 1; else if (sail < 0) sail += 1;

    /* the crane goes to the pointer; left alone, it wanders up and down the rail */
    var mine = inside || now - lastIn < 1200,
        gx = mine ? clamp(px, BOXW * .3, W - BOXW * .3) : W * (.5 + .36 * Math.sin(clock * .33)),
        gl = mine ? clamp(py - RAIL - BOXH * .45, 14, H - BOXH - 26) : H * (.3 + .1 * Math.sin(clock * .47)), was = tv, steps = 2, h = dt / steps, i;
    for (i = 0; i < steps; i++) {
      tv += ((gx - tx) * (mine ? 46 : 5) - tv * (mine ? 10 : 5)) * h; tx += tv * h;
      lv += ((gl - len) * 40 - lv * 11) * h; len += lv * h;
      var pull = clamp((tv - was) / dt, -9000, 9000);
      av += (-(1500 / Math.max(90, len)) * Math.sin(ang) - pull / Math.max(130, len) * .36 * Math.cos(ang) - av * 1.7) * h; ang = clamp(ang + av * h, -.7, .7);
    }
    pose(p);

    /* the letters: each one is a soft spring that reaches up toward the pointer */
    var rise = clamp((p - .12) / .5, 0, 1);
    letters.forEach(function (l, n) {
      var near = mine ? Math.exp(-Math.pow((px - l.x) / (W * .13), 2)) : 0,
          goal = rise * (1 + near * .34 + .022 * Math.sin(clock * 1.5 - n * .85));
      if (rise < 1) goal = clamp(rise * 1.6 - n * .1, 0.02, 1);
      l.v += ((goal - l.k) * 120 - l.v * 11) * dt; l.k = Math.max(.01, l.k + l.v * dt);
    });

    /* boxes that were let go: fall, splash, float off */
    for (i = falling.length - 1; i >= 0; i--) {
      var f = falling[i], sea = H - f.h * .8;
      f.age += dt;
      if (!f.wet) {
        f.vy += 2600 * dt; f.y += f.vy * dt; f.x += f.vx * dt; f.a += f.va * dt;
        if (f.y >= sea) { f.y = sea; f.wet = true; f.vy *= .22; splash(f.x + f.w / 2); }
      } else {
        f.vy += ((sea - f.y) * 26 - f.vy * 2.4) * dt; f.y += f.vy * dt; f.a += (-f.a * 2.2 + Math.sin(clock * 1.6) * .06) * dt; f.x += 30 * dt;
      }
      var out = clamp((f.age - 7) / 2, 0, 1);
      put(f.el, f.x, f.y + out * f.h, " rotate(" + f.a.toFixed(4) + "rad)");
      if (out >= 1) { f.el.remove(); falling.splice(i, 1); }
    }
    raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && seen && !calm) { last = 0; raf = requestAnimationFrame(frame); } }

  function splash(x) {
    var s = document.createElement("i"); s.className = "sign__splash"; s.style.left = x + "px";
    back.appendChild(s); setTimeout(function () { s.remove(); }, 1100);
  }
  function drop() {
    if (falling.length > 5 || len < 12) return;
    var el = crate.cloneNode(true), at = pose(pWas); el.classList.add("is-loose");
    back.insertBefore(el, crate);
    falling.push({ el:el, x:at.x - BOXW / 2, y:at.y, w:BOXW, h:BOXH, vx:tv * .35, vy:Math.max(0, lv * .3), a:-ang, va:-av * .6 + (Math.random() - .5) * .5, age:0, wet:false });
    shade = (shade + 1) % COLOURS.length; crate.innerHTML = crateArt(COLOURS[shade]);
    len = -BOXH; lv = 0;                    /* the next one comes down from the rail */
  }

  measure();
  window.addEventListener("resize", function () { measure(); if (calm) stillLife(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); if (calm) stillLife(); });
  function stillLife() { sail = .56; tx = W * .8; len = H * .26; pose(1); }
  if (calm) { foot.classList.add("is-still"); stillLife(); return; }

  tx = W * .5;
  foot.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    var r = stage.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; inside = py > -40; lastIn = performance.now();
  }, { passive:true });
  foot.addEventListener("pointerleave", function () { inside = false; });
  stage.addEventListener("click", function (e) {
    if (e.target.closest("a,button")) return;
    drop();
  });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; wake(); }, { threshold:0 }).observe(foot);
  document.addEventListener("visibilitychange", function () { last = 0; });
  wake();
})();
