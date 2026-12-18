/* ==========================================================================
   Know Your Chemical — app shell, router, shared helpers
   Vanilla JS, no build step. Data comes from window.KYC_ELEMENTS / KYC_CHEMICALS.
   ========================================================================== */
(function () {
  "use strict";

  const $app = document.getElementById("app");
  const $subtitle = document.getElementById("topbarSubtitle");

  const ELEMENTS = window.KYC_ELEMENTS || [];
  const CHEMICALS = window.KYC_CHEMICALS || [];

  const ELEMENTS_BY_NUM = Object.fromEntries(ELEMENTS.map((e) => [e.number, e]));
  const CHEM_BY_ID = Object.fromEntries(CHEMICALS.map((c) => [c.id, c]));

  /* ---------------------------------------------------------------------
     Category color coding (pastel, mapped to CSS variables)
     --------------------------------------------------------------------- */
  const CATEGORY_COLORS = {
    "alkali metal": { bg: "var(--pink)", deep: "var(--pink-deep)" },
    "alkaline earth metal": { bg: "var(--peach)", deep: "var(--peach-deep)" },
    "transition metal": { bg: "var(--sky)", deep: "var(--sky-deep)" },
    "post-transition metal": { bg: "var(--mint)", deep: "var(--mint-deep)" },
    "metalloid": { bg: "var(--teal)", deep: "var(--teal-deep)" },
    "diatomic nonmetal": { bg: "var(--lemon)", deep: "var(--lemon-deep)" },
    "polyatomic nonmetal": { bg: "var(--lemon)", deep: "var(--lemon-deep)" },
    "noble gas": { bg: "var(--grape)", deep: "var(--grape-deep)" },
    "lanthanide": { bg: "var(--lavender)", deep: "var(--lavender-deep)" },
    "actinide": { bg: "var(--coral)", deep: "var(--coral-deep)" },
  };
  function categoryColor(cat) {
    if (!cat) return { bg: "var(--slate)", deep: "var(--slate-deep)" };
    const key = Object.keys(CATEGORY_COLORS).find((k) => cat.includes(k));
    return CATEGORY_COLORS[key] || { bg: "var(--slate)", deep: "var(--slate-deep)" };
  }
  function categoryLabel(cat) {
    if (!cat) return "Unknown";
    if (cat.startsWith("unknown")) return "Unclassified";
    return cat.replace(/\b\w/g, (c) => c.toUpperCase());
  }

  /* ---------------------------------------------------------------------
     Favorites (localStorage)
     --------------------------------------------------------------------- */
  const FAV_KEY = "kyc_favorites_v1";
  function getFavorites() {
    try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; }
    catch (e) { return []; }
  }
  function isFavorite(kind, id) {
    return getFavorites().some((f) => f.kind === kind && f.id === id);
  }
  function toggleFavorite(kind, id) {
    let favs = getFavorites();
    const exists = favs.some((f) => f.kind === kind && f.id === id);
    if (exists) favs = favs.filter((f) => !(f.kind === kind && f.id === id));
    else favs.unshift({ kind, id, ts: Date.now() });
    localStorage.setItem(FAV_KEY, JSON.stringify(favs));
    return !exists;
  }

  const RECENT_KEY = "kyc_recent_v1";
  function pushRecent(kind, id) {
    let recent = [];
    try { recent = JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch (e) {}
    recent = recent.filter((r) => !(r.kind === kind && r.id === id));
    recent.unshift({ kind, id, ts: Date.now() });
    recent = recent.slice(0, 8);
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
  }
  function getRecent() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; }
    catch (e) { return []; }
  }

  /* ---------------------------------------------------------------------
     Small DOM helpers
     --------------------------------------------------------------------- */
  function h(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function esc(str) {
    if (str === undefined || str === null) return "";
    return String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }
  function fmtNum(n, digits) {
    if (n === undefined || n === null || n === "") return "—";
    const num = Number(n);
    if (Number.isNaN(num)) return String(n);
    return num.toLocaleString(undefined, { maximumFractionDigits: digits ?? 3 });
  }
  function kelvinToC(k) {
    if (k === undefined || k === null) return null;
    return Math.round((k - 273.15) * 10) / 10;
  }
  function toast(msg) {
    const el = h(`<div class="toast glass-strong">${esc(msg)}</div>`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  }

  function pubchemImg(cid, size) {
    size = size || 300;
    return `https://pubchem.ncbi.nlm.nih.gov/image/imgsrv.fcgi?cid=${cid}&t=l`;
  }

  function hazardLevel(chem) {
    if (!chem || !chem.ghs) return "safe";
    if (chem.ghs.signal === "Danger") return "danger";
    if (chem.ghs.signal === "Warning") return "warning";
    return "safe";
  }
  function hazardBadge(chem) {
    const lvl = hazardLevel(chem);
    if (lvl === "danger") return `<span class="badge badge-danger">⚠️ Hazardous</span>`;
    if (lvl === "warning") return `<span class="badge badge-warning">⚠ Caution</span>`;
    return `<span class="badge badge-safe">✓ Low hazard</span>`;
  }

  /* ---------------------------------------------------------------------
     Router
     --------------------------------------------------------------------- */
  const routes = {};
  function registerRoute(name, renderFn) { routes[name] = renderFn; }

  function currentRoute() {
    const hash = location.hash.replace(/^#\/?/, "");
    const [route, ...rest] = hash.split("/");
    return { route: route || "home", param: rest.join("/") };
  }

  function navigate(route, param) {
    location.hash = "#/" + route + (param ? "/" + param : "");
  }
  window.KYC_navigate = navigate;

  function setActiveTab(route) {
    document.querySelectorAll(".tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.route === route);
    });
  }

  const SUBTITLES = {
    home: "Elements & compounds, explained",
    periodic: "Tap any element to explore",
    chemicals: "Search common chemicals",
    favorites: "Your saved reference list",
    about: "About this app",
    element: "Element profile",
    chemical: "Chemical profile",
  };

  function render() {
    const { route, param } = currentRoute();
    const topRoute = ["home", "periodic", "chemicals", "favorites", "about"].includes(route)
      ? route
      : (route === "element" ? "periodic" : route === "chemical" ? "chemicals" : "home");
    setActiveTab(topRoute);
    $subtitle.textContent = SUBTITLES[route] || SUBTITLES[topRoute] || "";

    const fn = routes[route] || routes.home;
    $app.innerHTML = "";
    const node = fn(param);
    if (node) $app.appendChild(node);
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  window.addEventListener("hashchange", render);
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => navigate(btn.dataset.route));
  });
  document.getElementById("favNavBtn").addEventListener("click", () => navigate("favorites"));

  /* Expose shared context to view modules */
  window.KYC = {
    ELEMENTS, CHEMICALS, ELEMENTS_BY_NUM, CHEM_BY_ID,
    categoryColor, categoryLabel,
    getFavorites, isFavorite, toggleFavorite,
    pushRecent, getRecent,
    h, esc, fmtNum, kelvinToC, toast,
    pubchemImg, hazardLevel, hazardBadge,
    registerRoute, navigate,
  };

  window.KYC.start = function () {
    if (!location.hash) location.hash = "#/home";
    render();
  };
})();
