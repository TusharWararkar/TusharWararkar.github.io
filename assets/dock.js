/* ═══════════════════════════════════════════════════════════════════
   THE CERTIFICATE DOCK (home page, section 05)
   The page lists only the names of the certificates. Point at one and a
   crane lands its container on the quay, the doors swing open and the
   certificate is hoisted out. Move away and it goes back inside.

   Mouse      hover shows it, click opens it full size
   Touch      tap a name to show it, tap the certificate for full size
   Keyboard   Tab along the names, Enter opens it full size

   Everything comes from the list in index.html (#manifest): each
   <a class="mani__a"> links to the big picture and carries
     data-small              the small picture
     data-w, data-h          its size
     data-title, data-sub    the words in the viewer (assets/lightbox.js)
   The look is in index.html, under "05 Education".
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  var wrap = document.getElementById("manifest");
  if (!wrap) return;
  var links = Array.prototype.slice.call(wrap.querySelectorAll(".mani__a"));
  if (!links.length) return;
  var calm = /[?&]still=1/.test(location.search) || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var narrow = window.matchMedia("(max-width:639px)"), noHover = window.matchMedia("(hover:none)");

  /* ── the scene ── */
  function door(side) { return '<span class="dock__door dock__door--' + side + '"><b></b></span>'; }
  var ropes = '<i class="dock__rope"></i><i class="dock__rope dock__rope--r"></i>';
  var dock = document.createElement("div");
  dock.className = "dock";
  dock.innerHTML =
    '<div class="dock__scene">' +
      '<svg class="dock__bg" viewBox="0 0 400 416" preserveAspectRatio="none" aria-hidden="true">' +
        '<g fill="var(--far-2)"><path d="M0 262v-26h30v-22h26v30h34v-46h22v40h40v-18h30v42z"/><path d="M240 262v-34h28v-24h30v36h30v-58h20v44h26v-20h26v56z"/></g>' +
        '<rect y="260" width="400" height="110" fill="var(--sea-1)"/><rect y="300" width="400" height="70" fill="var(--sea-2)" opacity=".55"/>' +
        '<g class="dock__waves" stroke="var(--wave)" stroke-width="2" stroke-linecap="round"><path d="M20 276h26M92 288h18M300 278h30M352 294h22M28 312h20M346 324h26"/></g>' +
        '<g class="dock__ship"><path d="M4 246h74l-7 20H13z" fill="var(--hull)"/><path d="M13 266h58l-2 5H15z" fill="var(--boot)"/><path d="M10 226h12v20H10z" fill="var(--white)"/>' +
          '<path d="M26 236h14v10H26z" fill="var(--c4)"/><path d="M41 236h14v10H41z" fill="var(--c2)"/><path d="M56 236h14v10H56z" fill="var(--c1)"/><path d="M34 225h14v10H34z" fill="var(--c5)"/></g>' +
        '<g fill="var(--crane-2)"><path d="M12 20h13v342H12zM375 20h13v342h-13z"/></g><path d="M25 84l34-62M375 84l-34-62" stroke="var(--crane-2)" stroke-width="7"/>' +
        '<rect y="360" width="400" height="56" fill="var(--quay)"/><rect y="360" width="400" height="7" fill="var(--quay-top)"/><rect y="394" width="400" height="22" fill="var(--quay-2)"/>' +
      '</svg>' +
      '<span class="dock__box" aria-hidden="true">' + ropes + '<span class="dock__in"></span>' + door("l") + door("r") + '</span>' +
      '<a class="dock__cert" tabindex="-1" data-cursor="Open">' + ropes + '<span class="dock__paper"><img alt="" width="560" height="430" decoding="async"></span></a>' +
      '<svg class="dock__beam" viewBox="0 0 400 34" aria-hidden="true"><path d="M0 23l20-19 20 19 20-19 20 19 20-19 20 19 20-19 20 19 20-19 20 19 20-19 20 19 20-19 20 19 20-19 20 19 20-19 20 19 20-19 20 19" fill="none" stroke="var(--crane-2)" stroke-width="3.5"/>' +
        '<path d="M0 0h400v6H0zM0 20h400v6H0z" fill="var(--crane)"/><rect x="138" y="17" width="124" height="16" rx="3" fill="var(--crane-3)"/><rect x="138" y="17" width="124" height="3.5" rx="1.5" fill="var(--crane-2)"/></svg>' +
    '</div>' +
    '<p class="dock__cap"></p>';
  function $(s) { return dock.querySelector(s); }
  var box = $(".dock__box"), cert = $(".dock__cert"), paper = $(".dock__paper"), img = $("img"), cap = $(".dock__cap"), marks = dock.querySelectorAll(".dock__door b");
  var REST = (noHover.matches ? "Tap" : "Point at") + " a name and the crane brings the certificate in.";
  marks[0].textContent = "TW"; marks[1].textContent = "KU"; cap.textContent = REST;
  if (calm) dock.classList.add("is-still");
  wrap.appendChild(dock); wrap.classList.add("has-dock");

  function on(c) { dock.classList.add(c); }
  function off(c) { dock.classList.remove(c); }
  function has(c) { return dock.classList.contains(c); }

  /* ── one job at a time: [what to do, how long to wait after it] ── */
  var timer = 0, want = -1, cur = -1;
  function play(steps) {
    clearTimeout(timer);
    (function next() {
      var s = steps.shift();
      if (!s) return;
      s[0]();
      if (calm || !s[1]) next(); else timer = setTimeout(next, s[1]);
    })();
  }
  function lift() { on("is-hooked"); on("is-up"); }
  function drop() { off("is-up"); }
  function landed() {
    off("is-hooked");
    if (!calm && box.animate) box.animate([{ transform:"none" }, { transform:"translateY(-2.4%) rotate(.35deg)" }, { transform:"none" }], { duration:190, easing:"ease-out" });
  }
  function load() {
    cur = want;
    var a = links[cur], mine = cur, big = new Image();
    dock.style.setProperty("--cc", "var(--c" + (cur % 5 + 1) + ")");
    marks[1].textContent = (cur < 9 ? "0" : "") + (cur + 1);
    img.width = +a.getAttribute("data-w"); img.height = +a.getAttribute("data-h");
    img.src = a.getAttribute("data-small"); img.alt = "Certificate: " + a.getAttribute("data-title");
    cert.href = a.href;
    big.onload = function () { if (cur === mine) img.src = big.src; };
    big.src = a.href;
  }
  function out() {
    img.style.visibility = ""; on("is-out");
    if (!calm && paper.animate) paper.animate([{ transform:"rotate(-3.2deg)" }, { transform:"rotate(2.2deg)" }, { transform:"rotate(-1.2deg)" }, { transform:"rotate(.5deg)" }, { transform:"none" }], { duration:1500, easing:"ease-in-out" });
  }
  function show(i) {
    if (i === want) return;
    want = i;
    links.forEach(function (a, k) { a.classList.toggle("is-on", k === i); });
    var steps = [];
    if (i < 0) {
      cap.textContent = REST;
      if (has("is-up")) steps.push([drop, 420]);
      if (has("is-out")) steps.push([function () { off("is-out"); }, 210]);
      steps.push([function () { off("is-open"); off("is-hooked"); }, 0]);
      play(steps); return;
    }
    cap.textContent = links[i].getAttribute("data-sub");
    if (i !== cur) {
      steps.push([function () {}, 80]);            /* passing over a name isn't stopping at it */
      if (has("is-out")) steps.push([function () { off("is-out"); }, 150]);
      if (has("is-open")) steps.push([function () { off("is-open"); }, 170]);
      if (!has("is-up")) steps.push([lift, 300]);
      steps.push([load, 30]);
    }
    if (i !== cur || has("is-up") || has("is-hooked")) steps.push([drop, 400], [landed, 90]);
    steps.push([function () { on("is-open"); }, 230], [out, 0]);
    play(steps);
  }

  /* ── phones: the dock opens under the name that was tapped ── */
  var folding = null;
  function under(i) {
    if (folding) { folding.cancel(); folding = null; }
    var li = links[i].parentNode, was = links[i].getBoundingClientRect().top, fresh = dock.parentNode === wrap;
    li.appendChild(dock);
    window.scrollBy({ top:links[i].getBoundingClientRect().top - was, behavior:"instant" });
    var r = dock.getBoundingClientRect(), over = r.bottom + 14 - window.innerHeight;
    if (fresh && !calm && dock.animate) dock.animate([{ height:0, opacity:0 }, { height:dock.offsetHeight + "px", opacity:1 }], { duration:340, easing:"cubic-bezier(.16,1,.3,1)" });
    var by = Math.min(Math.max(over, 0), links[i].getBoundingClientRect().top - 130);     /* all of the dock, but never the name under the header */
    if (by) window.scrollBy({ top:by, behavior:calm ? "instant" : "smooth" });
  }
  function home() { if (dock.parentNode !== wrap) wrap.appendChild(dock); }
  function fold() {
    show(-1);
    if (dock.parentNode === wrap) return;
    if (calm || !dock.animate) { home(); return; }
    var mine = folding = dock.animate([{ height:dock.offsetHeight + "px", opacity:1 }, { height:0, opacity:0 }], { duration:240, easing:"ease-in", fill:"forwards" });
    setTimeout(function () { if (folding !== mine) return; home(); mine.cancel(); folding = null; }, 240);
  }
  function relayout() { if (!narrow.matches) home(); else if (want >= 0) under(want); }
  if (narrow.addEventListener) narrow.addEventListener("change", relayout);

  /* ── pointing, tapping, tabbing ── */
  var how = "", leave = 0;
  function viewing() { return !!document.querySelector("dialog[open]"); }
  links.forEach(function (a, i) {
    a.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !narrow.matches) { clearTimeout(leave); show(i); } });
    a.addEventListener("focus", function () { if (!narrow.matches && how !== "touch" && a.matches(":focus-visible")) { clearTimeout(leave); show(i); } });
  });
  wrap.addEventListener("pointerenter", function () { clearTimeout(leave); });
  wrap.addEventListener("pointerleave", function (e) {
    if (e.pointerType !== "mouse" || narrow.matches || viewing()) return;
    clearTimeout(leave); leave = setTimeout(function () { show(-1); }, 260);
  });
  wrap.addEventListener("focusout", function (e) { if (how === "key" && !viewing() && !wrap.contains(e.relatedTarget)) show(-1); });
  document.addEventListener("keydown", function () { how = "key"; }, true);
  document.addEventListener("pointerdown", function (e) { how = e.pointerType; }, true);
  document.addEventListener("close", function () { if (!narrow.matches && how === "mouse" && !wrap.matches(":hover")) show(-1); }, true);
  wrap.addEventListener("click", function (e) {
    var a = e.target.closest("a"), i = links.indexOf(a);
    if (a === cert || e.target.closest(".dock__scene")) {      /* anywhere in the scene opens the one on show */
      if (want < 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); links[want].dispatchEvent(new MouseEvent("click", { bubbles:false, cancelable:true, detail:-1 })); return;
    }
    if (i < 0 || e.detail < 0 || how === "key" || !(narrow.matches || how === "touch") || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); e.stopPropagation();       /* a tap shows it here first, not in the viewer */
    if (i === want) { fold(); return; }
    if (narrow.matches) under(i);
    show(i);
  }, true);

  /* the viewer grows out of the certificate that is on show */
  if (window.Lightbox) {
    links.pic = function (i) { return i === cur && has("is-out") ? img : null; };
    Lightbox.add(links);
  }

  /* fetch the small pictures as the section comes near; land the first container when it is seen */
  if ("IntersectionObserver" in window) {
    var near = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      near.disconnect(); links.forEach(function (a) { new Image().src = a.getAttribute("data-small"); });
    }, { rootMargin:"500px 0px" });
    near.observe(wrap);
    if (!calm) {
      lift();
      var seen = new IntersectionObserver(function (es) {
        if (!es.some(function (e) { return e.isIntersecting; })) return;
        seen.disconnect(); if (want < 0) play([[function () {}, 350], [drop, 400], [landed, 0]]);
      }, { threshold:.3 });
      seen.observe(dock);
    }
  }
})();
