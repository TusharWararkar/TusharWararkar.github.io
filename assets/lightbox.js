/* ═══════════════════════════════════════════════════════════════════
   LIGHTBOX: drawings and certificates lift off the page and pop up big.
   The look is in assets/effects.css (.lb).

     Lightbox.add(links, twins)

   `links` is a list of <a href="the big picture"> with a small <img>
   inside. They open as one set: arrows, ← →, or a swipe to move along;
   Esc, the cross, a swipe down or a click beside the picture to close.

     data-title      heading under the picture
     data-sub        the line below it
     data-link       address for the button (optional) ...
     data-link-text  ... and its words, e.g. "Verify on Coursera"

   `twins` (optional) are second copies of the same links, in the same
   order, for rows that loop. They open the original's picture.

   Links without an <img> (the certificate names) carry data-small, data-w
   and data-h instead. `links.pic(i)` may return the picture to grow out
   of, or null when none is on show (see assets/dock.js).

   Without JavaScript the link simply opens the picture.
   ═══════════════════════════════════════════════════════════════════ */
window.Lightbox = (function () {
  "use strict";
  var calm = /[?&]still=1/.test(location.search) || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var POP = "cubic-bezier(.18,.9,.24,1)";
  var box, stage, paper, img, title, sub, count, link, prev, next, set = [], at = 0, busy = false, token = 0;

  function icon(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  function build() {
    box = document.createElement("dialog");
    box.className = "lb"; box.setAttribute("aria-label", "Picture viewer");
    box.innerHTML =
      '<div class="lb__in"><div class="lb__stage" tabindex="-1" autofocus><div class="lb__paper"><img class="lb__img" alt="" draggable="false"></div></div>' +
      '<div class="lb__bar"><button class="lb__b lb__p" type="button" aria-label="Previous">' + icon("M15 5l-7 7 7 7") + '</button>' +
      '<button class="lb__b lb__q" type="button" aria-label="Next">' + icon("M9 5l7 7-7 7") + '</button>' +
      '<div class="lb__txt"><div aria-live="polite"><p class="lb__t"></p><p class="lb__s"></p></div>' +
      '<div class="lb__side"><span class="lb__n"></span><a class="btn" target="_blank" rel="noopener"></a></div></div></div></div>' +
      '<button class="lb__b lb__x" type="button" aria-label="Close">' + icon("M6 6l12 12M18 6L6 18") + '</button>';
    document.body.appendChild(box);
    function $(s) { return box.querySelector(s); }
    stage = $(".lb__stage"); paper = $(".lb__paper"); img = $(".lb__img"); title = $(".lb__t"); sub = $(".lb__s");
    count = $(".lb__n"); link = $(".lb__side .btn"); prev = $(".lb__p"); next = $(".lb__q");
    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function () { go(1); });
    $(".lb__x").addEventListener("click", close);
    box.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
    box.addEventListener("click", function (e) { if (!moved && !e.target.closest("button,a,.lb__img,.lb__txt")) close(); });
    box.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
      else if (!/^(PageUp|PageDown|Home|End|ArrowUp|ArrowDown)$/.test(e.key) && !(e.key === " " && !e.target.closest("button"))) return;
      e.preventDefault();
    });
    /* the page behind must not scroll; two fingers may still zoom */
    box.addEventListener("wheel", function (e) { if (!e.ctrlKey) e.preventDefault(); }, { passive:false });
    box.addEventListener("touchmove", function (e) { if (e.touches.length < 2) e.preventDefault(); }, { passive:false });
    window.addEventListener("resize", function () { if (box.open) fit(); });
    drag(); tilt();
  }

  /* the small picture on the page; of two copies, the one nearer the middle of the screen */
  function copies(i) { return [set[i]].concat(set.twins ? [set.twins[i]] : []); }
  function thumb(i) {
    if (set.pic) return set.pic(i);
    return copies(i).map(function (a) { var m = a.querySelector("img"), r = m.getBoundingClientRect(); return { m:m, d:Math.abs(r.left + r.width / 2 - window.innerWidth / 2) }; })
      .sort(function (a, b) { return a.d - b.d; })[0].m;
  }
  function mod(i) { return (i + set.length) % set.length; }

  /* size the picture ourselves, so it doesn't jump when the big file replaces the small one */
  function fit() {
    var a = set[at], t = set.pic ? null : thumb(at), w = +a.getAttribute("data-w") || t && (t.naturalWidth || +t.getAttribute("width")) || 4, h = +a.getAttribute("data-h") || t && (t.naturalHeight || +t.getAttribute("height")) || 5;
    var k = Math.min(stage.clientWidth / w, stage.clientHeight / h, 1500 / Math.max(w, h));
    img.style.width = Math.round(w * k) + "px"; img.style.height = Math.round(h * k) + "px";
  }
  function fill(i) {
    at = i;
    var a = set[i], t = thumb(i), mine = ++token, big = new Image();
    img.src = a.getAttribute("data-small") || t.currentSrc || t.src; img.alt = t && t.alt || a.getAttribute("data-title") || "";
    big.src = a.href;
    (big.decode ? big.decode() : new Promise(function (ok, no) { big.onload = ok; big.onerror = no; }))
      .then(function () { if (mine === token) img.src = big.src; }, function () {});
    title.textContent = a.getAttribute("data-title") || "";
    sub.textContent = a.getAttribute("data-sub") || "";
    count.textContent = set.length > 1 ? (i + 1) + " / " + set.length : "";
    var href = a.getAttribute("data-link");
    link.hidden = !href;
    if (href) { link.href = href; link.textContent = a.getAttribute("data-link-text") || "Open"; } else link.removeAttribute("href");
    prev.hidden = next.hidden = set.length < 2;
    if (set.length > 1) [mod(i + 1), mod(i - 1)].forEach(function (n) { new Image().src = set[n].href; });
  }
  /* where the picture has to start from to look like it was the one on the page */
  function from(t) {
    if (!t) return "translateY(40px) scale(.8)";
    var a = t.getBoundingClientRect(), b = img.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > window.innerHeight || a.right < 0 || a.left > window.innerWidth) return "translateY(40px) scale(.8)";
    return "translate(" + (a.left + a.width / 2 - b.left - b.width / 2) + "px," + (a.top + a.height / 2 - b.top - b.height / 2) + "px) scale(" + a.width / b.width + ")";
  }
  function hide(i, on) { if (set.pic) { var p = set.pic(i); if (p) p.style.visibility = on ? "hidden" : ""; } else if (set[i]) copies(i).forEach(function (a) { a.querySelector("img").style.visibility = on ? "hidden" : ""; }); }

  function open(list, i) {
    if (!box) build();
    if (box.open) return;
    set = list; busy = false; box.classList.remove("is-closing");
    fill(i); box.showModal(); fit();
    if (calm) return;
    var start = from(thumb(i));
    hide(i, true);
    img.animate([
      { transform:start + " rotate(-3deg)" },
      { transform:"translateY(-14px) scale(1.035) rotate(.8deg)", offset:.62 },
      { transform:"none" }
    ], { duration:640, easing:POP });
  }
  function close() {
    if (!box.open || busy) return;
    if (calm) { box.close(); return; }
    busy = true; paper.style.transform = "";
    var t = thumb(at), i = at;
    if (t) t.scrollIntoView({ block:"nearest", inline:"nearest", behavior:"instant" });
    box.classList.add("is-closing");
    var back = img.animate([{ transform:getComputedStyle(img).transform }, { transform:from(t), opacity:t ? 1 : 0 }], { duration:300, easing:"cubic-bezier(.5,0,.2,1)", fill:"forwards" });
    setTimeout(function () { box.close(); box.classList.remove("is-closing"); back.cancel(); img.style.transform = ""; hide(i, false); busy = false; }, 290);
  }
  function go(d) {
    if (busy || set.length < 2) return;
    var old = at, i = mod(at + d);
    hide(old, false);
    if (calm) { fill(i); fit(); return; }
    busy = true;
    img.animate([{ transform:getComputedStyle(img).transform, opacity:1 }, { transform:"translateX(" + -d * 22 + "%) rotate(" + -d * 5 + "deg)", opacity:0 }], { duration:170, easing:"ease-in", fill:"forwards" }).onfinish = function () {
      this.cancel(); img.style.transform = "";
      fill(i); fit(); hide(i, true); busy = false;
      img.animate([{ transform:"translateX(" + d * 24 + "%) rotate(" + d * 5 + "deg)", opacity:0 }, { transform:"none", opacity:1 }], { duration:480, easing:POP });
    };
  }

  /* fingers: sideways for the next one, down to put it back */
  var moved = false;
  function drag() {
    var id = null, x = 0, y = 0, dx = 0, dy = 0;
    stage.addEventListener("pointerdown", function (e) { moved = false; if (e.pointerType === "mouse" || !e.isPrimary || busy) return; id = e.pointerId; x = e.clientX; y = e.clientY; dx = dy = 0; });
    stage.addEventListener("pointermove", function (e) {
      if (e.pointerId !== id) return;
      dx = e.clientX - x; dy = e.clientY - y;
      if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
      if (window.visualViewport && visualViewport.scale > 1.05) return;
      img.style.transform = Math.abs(dx) > Math.abs(dy) ? "translateX(" + dx + "px) rotate(" + dx / 40 + "deg)" : "translateY(" + Math.max(0, dy) + "px) scale(" + (1 - Math.min(.2, Math.max(0, dy) / 1600)) + ")";
    });
    function end(e) {
      if (e.pointerId !== id) return;
      id = null;
      if (e.type === "pointerup" && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) && set.length > 1) { go(dx < 0 ? 1 : -1); return; }
      if (e.type === "pointerup" && dy > 90 && dy > Math.abs(dx)) { close(); return; }
      if (!calm && moved) img.animate([{ transform:img.style.transform || "none" }, { transform:"none" }], { duration:360, easing:POP });
      img.style.transform = "";
    }
    stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
  }
  /* the sheet leans with the mouse, as if held in the hand */
  function tilt() {
    if (calm) return;
    box.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || busy) return;
      var u = e.clientX / window.innerWidth - .5, v = e.clientY / window.innerHeight - .5;
      paper.style.transform = "rotateX(" + (-v * 7).toFixed(2) + "deg) rotateY(" + (u * 9).toFixed(2) + "deg)";
    });
  }

  function add(links, twins) {
    var pic = links.pic;
    links = Array.prototype.slice.call(links);
    links.pic = pic;
    if (twins) links.twins = Array.prototype.slice.call(twins);
    links.concat(links.twins || []).forEach(function (a, i) {
      a.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault(); open(links, i % links.length);
      });
    });
  }
  return { add:add };
})();
