/* ═══════════════════════════════════════════════════════════════════
   THE IN-HOUSE LAB (Profile section of index.html)
   The room, the person and the glassware are SVG. This file draws
   everything wet on the canvas between them, and moves the few SVG parts
   that work with it:

     flask       liquid boils: bubbles grow, rise and break the surface
     condenser   vapour climbs the neck, cools, and runs down as droplets
     receiver    each drip rings the surface and raises the level
     beaker      a stirrer pulls a vortex; every drop from the pipette
                 swirls in pink and fades, until the endpoint, when it stays
     wall screen crude viscosity falls by 60%, as on the OIL India project

   Hovering turns the heat up and the chemist looks your way. It rests
   when it is off screen; for reduced motion it shows one still frame.
   All coordinates are the SVG's own: 720 x 520.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  var box = document.getElementById("lab"), cv = document.getElementById("labFx");
  if (!box || !cv || !cv.getContext) return;
  var c = cv.getContext("2d");
  var still = /[?&]still=1/.test(location.search) || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(id) { return document.getElementById(id); }
  var arm = $("labArm"), bulb = $("labBulb"), lids = $("labLids"), eyes = $("labEyes"), head = $("labHead"),
      trace = $("labTrace"), area = $("labArea"), dot = $("labDot"), pct = $("labPct"), temp = $("labTemp"), rpm = $("labRpm");

  var VW = 720, VH = 520, TAU = Math.PI * 2, k = 1;
  function size() {
    var w = box.clientWidth, d = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.max(1, Math.round(w * d)); cv.height = Math.round(cv.width * VH / VW); k = cv.width / VW;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mix(a, b, p) { return a + (b - a) * p; }
  function rgba(a, b, p, al) { return "rgba(" + [0, 1, 2].map(function (i) { return Math.round(mix(a[i], b[i], p)); }).join(",") + "," + al + ")"; }

  /* a soft round puff, drawn once and stamped many times */
  function puff(rgb) {
    var s = document.createElement("canvas"); s.width = s.height = 64;
    var g = s.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(" + rgb + ",.9)"); r.addColorStop(.5, "rgba(" + rgb + ",.35)"); r.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return s;
  }
  var MIST = puff("255,255,255"), PINK = puff("226,48,124"), GLOW = puff("255,120,40");
  function stamp(img, x, y, r, a) { c.globalAlpha = a; c.drawImage(img, x - r, y - r, r * 2, r * 2); }

  /* ── where things are ── */
  var F = { x:168, y:338, r:53 }, LEVEL = 322;                          /* boiling flask */
  var AX = { x:214, y:202.5, c:Math.cos(23.8 * Math.PI / 180), s:Math.sin(23.8 * Math.PI / 180) };  /* condenser axis */
  var TIP = { x:408, y:332 }, R = { x:408, top:322, neck:350, base:436 };  /* drip tip, receiver */
  var B = { x:560, y:344, w:42, base:403 }, DROP = { x:560, y:313 };      /* beaker, pipette tip */
  function onAxis(s, n) { return [AX.x + AX.c * s - AX.s * n, AX.y + AX.s * s + AX.c * n]; }
  function recHalf(y) { return y < R.neck ? 11.5 : 11.5 + 30 * (y - R.neck) / (428 - R.neck); }

  /* the inside of the glass, so vapour can't leak out of it */
  var glass = new Path2D();
  glass.arc(F.x, F.y, F.r, 0, TAU); glass.rect(157.5, 150, 21, 145);
  (function () {
    var a = onAxis(-40, -6), b = onAxis(196, -5), d = onAxis(196, 5), e = onAxis(-40, 8);
    glass.moveTo(a[0], a[1]); glass.lineTo(b[0], b[1]); glass.lineTo(d[0], d[1]); glass.lineTo(e[0], e[1]); glass.closePath();
  })();

  /* ── state ── */
  var t = 0, heat = 1, want = 1, bubbles = [], bumps = [], mist = [], wet = [], drips = [], rings = [], pend = 0, level = .16, swap = 0;
  var spin = 0, dye = [], bRings = [], reagent = 0, falling = [], doses = 0, pink = 0, pinkTo = 0, hold = 0, squeeze = 0, splash = [];
  var motes = [], run = 0, blinkAt = 2, look = null, lx = 0, ly = 0, nextRead = 0, warmth = 78.4;
  for (var i = 0; i < 12; i++) motes.push({ x:rnd(230, 470), y:rnd(180, 420), r:rnd(.5, 1.1), p:rnd(0, TAU), v:rnd(3, 9) });

  function surf(x) {
    var y = LEVEL + (Math.sin(x * .15 + t * 5.4) * 1.1 + Math.sin(x * .33 - t * 8.1) * .7) * heat;
    for (var i = 0; i < bumps.length; i++) { var b = bumps[i], d = (x - b.x) / 6; y -= b.a * Math.exp(-d * d); }
    return y;
  }

  function step(dt) {
    t += dt;
    heat += (want - heat) * Math.min(1, dt * 1.6);

    /* boiling */
    if (Math.random() < dt * 30 * heat) {
      var a = rnd(.18, .82) * Math.PI;
      bubbles.push({ x:F.x + Math.cos(a) * 48, y:F.y + Math.sin(a) * 48, r:rnd(.7, 1.5), g:rnd(1.2, 3.6), v:rnd(14, 26), p:rnd(0, TAU) });
    }
    bubbles = bubbles.filter(function (b) {
      b.v += 120 * dt * heat; b.r += b.g * dt; b.y -= b.v * dt; b.x += Math.sin(t * 9 + b.p) * 14 * dt + (F.x - b.x) * .5 * dt;
      if (b.y - b.r > surf(b.x)) return true;
      bumps.push({ x:b.x, a:b.r * 1.5 });
      if (Math.random() < .5) mist.push({ s:0, x:b.x, y:LEVEL - 4, r:rnd(7, 13), a:0, v:rnd(20, 34), p:rnd(0, TAU) });
      if (b.r > 2.4 && Math.random() < .5) splash.push({ x:b.x, y:LEVEL - 2, vx:rnd(-18, 18), vy:rnd(-70, -36), r:rnd(.7, 1.3), c:0 });
      return false;
    });
    bumps = bumps.filter(function (b) { b.a *= Math.exp(-9 * dt); return b.a > .1; });

    /* vapour: up the neck, over, and down the condenser, thinning as it cools */
    mist = mist.filter(function (m) {
      if (m.s === 0) {
        m.a = Math.min(.5, m.a + dt * .9); m.y -= m.v * heat * dt; m.x += Math.sin(t * 2 + m.p) * 5 * dt;
        if (m.y < 306) m.x += (F.x - m.x) * 5 * dt;
        if (m.y < 292) { m.v = Math.min(74, m.v + 60 * dt); m.r += (8 - m.r) * 3 * dt; }
        if (m.y < 186) { m.s = 1; m.d = -42; m.n = rnd(-3, 3); }
      } else {
        m.d += mix(70, 20, clamp(m.d / 150, 0, 1)) * dt; m.r = 7.5;
        m.a = .5 * (1 - clamp((m.d - 10) / 150, 0, 1));
        var q = onAxis(m.d, m.n); m.x = q[0]; m.y = q[1];
        if (m.d > 20 && wet.length < 14 && Math.random() < dt * .8) wet.push({ d:m.d, r:rnd(.9, 1.7), v:4 });
      }
      return m.a > .015;
    });
    if (mist.length > 90) mist.splice(0, mist.length - 90);

    /* condensate runs down the lower wall and gathers at the tip */
    wet = wet.filter(function (w) {
      w.v += (16 + w.r * 26) * dt; w.d += w.v * dt;
      if (w.d < 198) return true;
      pend += .34; return false;
    });
    if (pend >= 1) { pend -= 1; drips.push({ y:TIP.y + 3, v:0 }); }
    var sy = R.base - level * 78;
    drips = drips.filter(function (d) {
      d.v += 620 * dt; d.y += d.v * dt;
      if (d.y < sy) return true;
      rings.push({ r:1, a:.9 }); level += .02;
      for (var i = 0; i < 3; i++) splash.push({ x:R.x + rnd(-3, 3), y:sy, vx:rnd(-22, 22), vy:rnd(-64, -30), r:rnd(.7, 1.2), c:1 });
      return false;
    });
    rings = rings.filter(function (r) { r.r += 34 * dt; r.a -= 1.1 * dt; return r.a > 0; });
    if (level > .62) swap = 1;                       /* full: empty it again, slowly */
    if (swap) { level -= .16 * dt; if (level < .16) swap = 0; }

    /* the beaker: dose, swirl, endpoint */
    spin += dt * 13;
    reagent += dt / (hold ? 9 : 1.9);
    squeeze = clamp((reagent - .72) / .28, 0, 1);
    if (reagent >= 1) { reagent = 0; if (!hold) falling.push({ y:DROP.y, v:0 }); }
    falling = falling.filter(function (d) {
      d.v += 620 * dt; d.y += d.v * dt;
      if (d.y < B.y + 4) return true;
      bRings.push({ r:2, a:.9 }); doses++;
      for (var i = 0; i < 16; i++) dye.push({ a:rnd(0, TAU), r:rnd(1, 7), y:B.y + rnd(5, 12), v:rnd(5, 15), l:1, s:rnd(6, 11) });
      pinkTo = doses >= 7 ? 1 : doses * .035;
      if (doses >= 7) hold = 5.5;
      return false;
    });
    if (hold) { hold -= dt; if (hold <= 0) { hold = 0; doses = 0; pinkTo = 0; } }
    pink += (pinkTo - pink) * Math.min(1, dt * (pinkTo > pink ? 1.5 : .8));
    dye = dye.filter(function (p) {
      p.a += dt * 11 / (1 + p.r / 13); p.r = Math.min(37, p.r + dt * 9); p.y = Math.min(B.base - 8, p.y + p.v * dt);
      p.l -= dt * (doses >= 7 ? .3 : .62); return p.l > 0;
    });
    bRings = bRings.filter(function (r) { r.r += 40 * dt; r.a -= 1.3 * dt; return r.a > 0; });
    splash = splash.filter(function (p) { p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life = (p.life || 0) + dt; return p.life < .34; });
    motes.forEach(function (m) { m.y -= m.v * dt; m.x += Math.sin(t * .6 + m.p) * 5 * dt; if (m.y < 165) { m.y = 425; m.x = rnd(230, 470); } });
    run = (run + dt / 12) % 1.35;
  }

  /* ── drawing ── */
  function liquid(pts, top, bot, x0, x1, y0, y1) {
    var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot);
    c.fillStyle = g; c.beginPath(); pts(); c.closePath(); c.fill();
    /* darker at the sides, where the glass is thickest */
    g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, "rgba(0,0,0,.26)"); g.addColorStop(.2, "rgba(0,0,0,0)"); g.addColorStop(.62, "rgba(255,255,255,.1)"); g.addColorStop(1, "rgba(0,0,0,.24)");
    c.fillStyle = g; c.fill();
  }
  function lens(x, y, rx, ry, fill, edge) {
    c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
    if (edge) { c.strokeStyle = edge; c.lineWidth = 1; c.stroke(); }
  }

  function draw() {
    var i, x;
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, VW, VH); c.globalAlpha = 1;

    /* dust in the window light */
    motes.forEach(function (m) { stamp(MIST, m.x, m.y, m.r * 2.2, .26 * (.5 + .5 * Math.sin(t * .8 + m.p)) * clamp((m.y - 160) / 60, 0, 1)); });

    /* heat under the flask */
    c.globalCompositeOperation = "lighter";
    stamp(GLOW, F.x, 388, 62, (.3 + .05 * Math.sin(t * 7)) * Math.min(1.5, heat)); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;

    /* flask */
    c.save(); c.beginPath(); c.arc(F.x, F.y, F.r, 0, TAU); c.clip();
    liquid(function () {
      c.moveTo(F.x - 56, surf(F.x - 56)); for (x = F.x - 52; x <= F.x + 56; x += 4) c.lineTo(x, surf(x));
      c.lineTo(F.x + 56, 400); c.lineTo(F.x - 56, 400);
    }, "rgba(244,170,62,.92)", "rgba(168,76,14,.96)", F.x - 53, F.x + 53, LEVEL, 392);
    c.globalCompositeOperation = "lighter"; stamp(GLOW, F.x, 396, 46, .38 * Math.min(1.5, heat)); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
    bubbles.forEach(function (b) {
      c.fillStyle = "rgba(255,240,214,.2)"; c.strokeStyle = "rgba(255,244,224,.8)"; c.lineWidth = .8;
      c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); c.stroke();
      if (b.r > 1.5) { c.fillStyle = "rgba(255,255,255,.95)"; c.beginPath(); c.arc(b.x - b.r * .35, b.y - b.r * .35, b.r * .24, 0, TAU); c.fill(); }
    });
    c.strokeStyle = "rgba(255,226,160,.95)"; c.lineWidth = 1.6; c.beginPath();
    for (x = F.x - 56; x <= F.x + 56; x += 3) c[x === F.x - 56 ? "moveTo" : "lineTo"](x, surf(x)); c.stroke();
    c.restore();

    /* vapour and the wet inner wall, kept inside the glass */
    c.save(); c.clip(glass);
    mist.forEach(function (m) { stamp(MIST, m.x, m.y, m.r * 1.5, m.a); });
    c.globalAlpha = 1;
    wet.forEach(function (w) {
      var p = onAxis(w.d, 3.2);
      c.fillStyle = "rgba(226,170,60,.9)"; c.beginPath(); c.ellipse(p[0], p[1], w.r * 1.25, w.r, .415, 0, TAU); c.fill();
      c.fillStyle = "rgba(255,255,255,.95)"; c.beginPath(); c.arc(p[0] - w.r * .3, p[1] - w.r * .3, w.r * .42, 0, TAU); c.fill();
    });
    c.restore();

    /* receiver */
    var sy = R.base - level * 78, half = recHalf(sy);
    liquid(function () {
      c.moveTo(R.x - half + 1, sy);
      c.lineTo(R.x - 41, 427); c.quadraticCurveTo(R.x - 45, 437, R.x - 35, 437); c.lineTo(R.x + 35, 437); c.quadraticCurveTo(R.x + 45, 437, R.x + 41, 427);
      c.lineTo(R.x + half - 1, sy);
    }, "rgba(255,228,140,.72)", "rgba(240,176,58,.86)", R.x - 42, R.x + 42, sy, 437);
    lens(R.x, sy, half - 1, 3.4, "rgba(255,243,196,.9)", "rgba(196,140,40,.5)");
    c.save(); c.beginPath(); c.ellipse(R.x, sy, half - 1, 3.4, 0, 0, TAU); c.clip();
    rings.forEach(function (r) { c.strokeStyle = "rgba(170,110,20," + r.a.toFixed(2) + ")"; c.lineWidth = 1.1; c.beginPath(); c.ellipse(R.x, sy, r.r, r.r * .13, 0, 0, TAU); c.stroke(); });
    c.restore();
    /* the hanging drip, and the ones on their way */
    function tear(x, y, r) {
      c.fillStyle = "rgba(255,226,140,.96)"; c.beginPath(); c.moveTo(x, y - r * 1.9); c.quadraticCurveTo(x + r * 1.15, y - r * .3, x + r * .95, y + r * .25);
      c.arc(x, y + r * .25, r * .95, 0, Math.PI); c.quadraticCurveTo(x - r * 1.15, y - r * .3, x, y - r * 1.9); c.fill();
      c.fillStyle = "rgba(255,255,255,.95)"; c.beginPath(); c.arc(x - r * .3, y + r * .1, r * .28, 0, TAU); c.fill();
    }
    if (pend > .05) tear(TIP.x, TIP.y + 1 + pend * 2, .8 + pend * 2.1);
    drips.forEach(function (d) { tear(R.x, d.y, 2.9); });

    /* beaker */
    var CLEAR = [196, 226, 241], ROSE = [232, 62, 134], dip = 30 + Math.sin(t * 3) * 2.5;
    liquid(function () {
      c.moveTo(B.x - B.w, B.y); c.lineTo(B.x + B.w, B.y);
      c.lineTo(B.x + B.w, B.base - 7); c.quadraticCurveTo(B.x + B.w, B.base, B.x + B.w - 7, B.base);
      c.lineTo(B.x - B.w + 7, B.base); c.quadraticCurveTo(B.x - B.w, B.base, B.x - B.w, B.base - 7);
    }, rgba(CLEAR, ROSE, pink * .8, .72 + pink * .14), rgba([120, 182, 212], [176, 22, 92], pink * .92, .8 + pink * .12), B.x - B.w, B.x + B.w, B.y, B.base);
    c.save(); c.beginPath(); c.rect(B.x - B.w + 1, B.y - 2, B.w * 2 - 2, B.base - B.y); c.clip();
    dye.forEach(function (p) {
      var z = Math.sin(p.a); stamp(PINK, B.x + Math.cos(p.a) * p.r, p.y + z * p.r * .14, p.s * (1 + .15 * z), clamp(p.l, 0, 1) * (.42 + .16 * z));
    });
    c.globalAlpha = 1;
    /* the vortex: a funnel of lighter liquid with rings turning round it */
    var lean = Math.sin(t * 5) * 1.8, fun = c.createLinearGradient(0, B.y, 0, B.y + dip);
    fun.addColorStop(0, rgba([226, 243, 251], [255, 190, 216], pink, .85)); fun.addColorStop(1, rgba([226, 243, 251], [255, 150, 194], pink, .1));
    c.fillStyle = fun; c.beginPath(); c.moveTo(B.x - 30, B.y); c.quadraticCurveTo(B.x - 6, B.y + 5, B.x + lean, B.y + dip); c.quadraticCurveTo(B.x + 6, B.y + 5, B.x + 30, B.y); c.closePath(); c.fill();
    for (i = 0; i < 4; i++) {
      var q = spin * .8 + i * 1.7, w = [22, 13, 8, 4.5][i];
      c.strokeStyle = "rgba(40,90,130," + [.32, .3, .26, .22][i] + ")"; c.lineWidth = 1.1; c.beginPath();
      c.ellipse(B.x + lean * i * .3, B.y + 2.5 + i * 5, w, w * .17, 0, q, q + 4.2); c.stroke();
    }
    /* stir bar: a blur, and the bar itself caught mid-turn */
    lens(B.x, B.base - 6, 17, 3.4, "rgba(255,255,255,.3)");
    var len = 4 + Math.abs(Math.cos(spin * 1.3)) * 13;
    c.strokeStyle = "#F7FAFC"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(B.x - len, B.base - 6); c.lineTo(B.x + len, B.base - 6); c.stroke();
    c.strokeStyle = "rgba(120,140,160,.6)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(B.x - len, B.base - 4.2); c.lineTo(B.x + len, B.base - 4.2); c.stroke();
    c.restore();
    lens(B.x, B.y, B.w - 1, 4, rgba([226, 243, 251], [255, 196, 220], pink, .5), "rgba(255,255,255,.85)");
    bRings.forEach(function (r) { c.strokeStyle = "rgba(255,255,255," + r.a.toFixed(2) + ")"; c.beginPath(); c.ellipse(B.x, B.y + 4, r.r, r.r * .16, 0, 0, TAU); c.stroke(); });
    function bead(y, r) { c.fillStyle = "#D92A74"; c.beginPath(); c.ellipse(DROP.x, y, r * .86, r * 1.12, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(DROP.x - r * .3, y - r * .3, r * .28, 0, TAU); c.fill(); }
    if (squeeze > .1 && !hold) bead(DROP.y + squeeze * 2.4, .8 + squeeze * 2.1);
    falling.forEach(function (d) { bead(d.y, 2.9); });

    splash.forEach(function (p) { c.fillStyle = p.c ? "rgba(255,226,140,.95)" : "rgba(255,196,110,.95)"; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); });
  }

  /* ── the SVG parts that move with it ── */
  function pose() {
    var s = squeeze * squeeze, sway = Math.sin(t * 1.1) * 1.1;
    if (arm) arm.setAttribute("transform", "translate(" + (sway * .5).toFixed(2) + " " + (Math.sin(t * 1.7) * .7).toFixed(2) + ")");
    if (bulb) bulb.setAttribute("transform", "translate(560 242) scale(" + (1 - .3 * s).toFixed(3) + " " + (1 + .06 * s).toFixed(3) + ") translate(-560 -242)");
    DROP.x = 560 + sway * .5;
    /* eyes: on the pipette, now and then on the flask, or on you */
    var gx = -2.2, gy = 1.6;
    if (look) { gx = look[0]; gy = look[1]; } else if (t % 9 > 6.6) { gx = -3; gy = .4; }
    lx += (gx - lx) * .12; ly += (gy - ly) * .12;
    if (eyes) eyes.setAttribute("transform", "translate(" + lx.toFixed(2) + " " + ly.toFixed(2) + ")");
    if (head) head.setAttribute("transform", "rotate(" + (lx * .7 + Math.sin(t * .8) * .5).toFixed(2) + " 609 214)");
    var b = 0;
    if (t > blinkAt) { b = 1 - Math.abs((t - blinkAt) / .09 - 1); if (t > blinkAt + .18) { blinkAt = t + rnd(2.2, 5); b = 0; } }
    if (lids) lids.setAttribute("transform", "translate(0 157) scale(1 " + clamp(b, 0, 1).toFixed(2) + ") translate(0 -157)");
    /* the trace: viscosity falls to 40% of where it started */
    if (trace) {
      var p = clamp(run / .82, 0, 1), d = "", X = 292, Y = 72, x = 292, y = 72;
      for (var i = 0; i <= 40; i++) {
        var u = i / 40; if (u > p) u = p;
        x = X + u * 118; y = Y + 48 * (1 - Math.exp(-3.4 * u)) / (1 - Math.exp(-3.4)) + Math.sin(u * 46) * 1.1 * (1 - u);
        d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); if (u >= p) break;
      }
      trace.setAttribute("d", d); area.setAttribute("d", d + "L" + x.toFixed(1) + " 134L292 134Z"); dot.setAttribute("cx", x.toFixed(1)); dot.setAttribute("cy", y.toFixed(1));
      var v = Math.round(60 * (1 - Math.exp(-3.4 * p)) / (1 - Math.exp(-3.4)));
      if (pct) pct.textContent = v ? "−" + v + "%" : "0%";
    }
    if (t > nextRead) {
      nextRead = t + .7; warmth = 78.4 + (heat - 1) * 9 + rnd(-.2, .2);
      if (temp) temp.textContent = warmth.toFixed(1) + "°C";
      if (rpm) rpm.textContent = Math.round(640 + rnd(-4, 4)) + " rpm";
    }
  }

  size();
  if (still) {                       /* one good frame: mid-boil, mid-swirl */
    for (var n = 0; n < 520; n++) step(1 / 40);
    run = .9; blinkAt = 1e9; pose(); draw();
    window.addEventListener("resize", function () { size(); draw(); });
    return;
  }
  for (var w = 0; w < 200; w++) step(1 / 40);     /* start warm, not empty */

  var last = 0, raf = 0, seen = false;
  function frame(now) {
    raf = 0; if (!seen || document.hidden) return;
    var dt = last ? Math.min((now - last) / 1000, .05) : .016; last = now;
    step(dt); pose(); draw(); raf = requestAnimationFrame(frame);
  }
  function wake() { if (seen && !document.hidden && !raf) { last = 0; raf = requestAnimationFrame(frame); } }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; wake(); }, { threshold:.05 }).observe(box);
  else seen = true;
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("resize", function () { size(); draw(); });
  box.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    var r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * VW - 609, y = (e.clientY - r.top) / r.height * VH - 164, d = Math.max(60, Math.hypot(x, y));
    look = [clamp(x / d, -1, 1) * 3, clamp(y / d, -1, 1) * 1.8]; want = 1.7;
  });
  box.addEventListener("pointerleave", function () { look = null; want = 1; });
  pose(); draw(); wake();
})();
