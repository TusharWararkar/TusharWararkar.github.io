(function () {
  "use strict";
  const K = window.KYC;

  function pickFeatured() {
    const featuredIds = ["water", "caffeine", "sodium-chloride", "ethanol", "glucose", "aspirin"];
    const day = new Date().getDate() % featuredIds.length;
    const id = featuredIds[day];
    return K.CHEM_BY_ID[id] || K.CHEMICALS[0];
  }

  function recentList() {
    return K.getRecent().map((r) => {
      const item = r.kind === "element" ? K.ELEMENTS_BY_NUM[r.id] : K.CHEM_BY_ID[r.id];
      return item ? { kind: r.kind, item } : null;
    }).filter(Boolean).slice(0, 4);
  }

  function renderHome() {
    const wrap = K.h(`<div class="view"></div>`);

    // search
    const search = K.h(`
      <div class="search-bar glass">
        <span class="search-icon">🔍</span>
        <input type="text" placeholder="Search elements or chemicals…" id="homeSearch" autocomplete="off" />
      </div>
    `);
    wrap.appendChild(search);

    const results = K.h(`<div id="homeResults"></div>`);
    wrap.appendChild(results);

    const mainContent = K.h(`<div id="homeMain"></div>`);
    wrap.appendChild(mainContent);

    function buildMain() {
      mainContent.innerHTML = "";

      // quick categories
      const quickSection = K.h(`
        <div class="section">
          <div class="section-head"><h2>Explore</h2></div>
          <div class="quick-grid">
            <div class="quick-card qc-mint" data-nav="periodic">
              <div class="qc-icon">🧫</div>
              <div><h3>Periodic Table</h3><p>118 elements</p></div>
            </div>
            <div class="quick-card qc-lav" data-nav="chemicals">
              <div class="qc-icon">🧬</div>
              <div><h3>Chemicals</h3><p>${K.CHEMICALS.length} compounds</p></div>
            </div>
            <div class="quick-card qc-pink" data-nav="chemicals" data-filter="hazard">
              <div class="qc-icon">☣️</div>
              <div><h3>Hazardous</h3><p>Know the risks</p></div>
            </div>
            <div class="quick-card qc-sky" data-nav="favorites">
              <div class="qc-icon">⭐</div>
              <div><h3>Saved</h3><p>Your reference list</p></div>
            </div>
          </div>
        </div>
      `);
      quickSection.querySelectorAll(".quick-card").forEach((c) => {
        c.addEventListener("click", () => {
          const route = c.dataset.nav;
          if (c.dataset.filter === "hazard") {
            sessionStorage.setItem("kyc_chem_filter", "hazard");
          }
          K.navigate(route);
        });
      });
      mainContent.appendChild(quickSection);

      // featured chemical of the day
      const feat = pickFeatured();
      if (feat) {
        const col = K.categoryColor("diatomic nonmetal");
        const featSection = K.h(`
          <div class="section">
            <div class="section-head"><h2>Chemical of the Day</h2></div>
            <div class="hero-card glass" id="featCard">
              <div class="hero-thumb">
                <img src="${K.esc(K.pubchemImg(feat.cid))}" alt="${K.esc(feat.name)} structure" loading="lazy" onerror="this.style.display='none'"/>
              </div>
              <div class="hero-body">
                <p class="eyebrow">${K.esc(feat.formula || "")}</p>
                <h3>${K.esc(feat.name)}</h3>
                <p>${K.esc((feat.summary || "").slice(0, 90))}${(feat.summary || "").length > 90 ? "…" : ""}</p>
                ${K.hazardBadge(feat)}
              </div>
            </div>
          </div>
        `);
        featSection.querySelector("#featCard").addEventListener("click", () => {
          K.pushRecent("chemical", feat.id);
          K.navigate("chemical", feat.id);
        });
        mainContent.appendChild(featSection);
      }

      // recently viewed
      const recents = recentList();
      if (recents.length) {
        const sec = K.h(`
          <div class="section">
            <div class="section-head"><h2>Recently Viewed</h2></div>
            <div id="recentList"></div>
          </div>
        `);
        const list = sec.querySelector("#recentList");
        recents.forEach(({ kind, item }) => {
          list.appendChild(buildRecentCard(kind, item));
        });
        mainContent.appendChild(sec);
      }

      // stat strip
      const stat = K.h(`
        <div class="section">
          <div class="info-card glass">
            <h3>🎓 Did you know?</h3>
            <p>${K.esc(randomFact())}</p>
          </div>
        </div>
      `);
      mainContent.appendChild(stat);
    }

    function buildRecentCard(kind, item) {
      if (kind === "element") {
        const col = K.categoryColor(item.category);
        const card = K.h(`
          <div class="list-card glass">
            <div class="list-thumb" style="background:${col.deep}; color:#fff;">${K.esc(item.symbol)}</div>
            <div class="list-body">
              <h4>${K.esc(item.name)}</h4>
              <div class="meta"><span>#${item.number}</span> · <span>${K.esc(K.categoryLabel(item.category))}</span></div>
            </div>
          </div>
        `);
        card.addEventListener("click", () => K.navigate("element", item.number));
        return card;
      } else {
        const card = K.h(`
          <div class="list-card glass">
            <div class="list-thumb"><img src="${K.esc(K.pubchemImg(item.cid))}" alt="" loading="lazy" onerror="this.parentElement.style.background='var(--slate)'"/></div>
            <div class="list-body">
              <h4>${K.esc(item.name)}</h4>
              <div class="meta"><span>${K.esc(item.formula || "")}</span></div>
            </div>
          </div>
        `);
        card.addEventListener("click", () => K.navigate("chemical", item.id));
        return card;
      }
    }

    function runSearch(q) {
      q = q.trim().toLowerCase();
      if (!q) {
        results.innerHTML = "";
        mainContent.style.display = "";
        return;
      }
      mainContent.style.display = "none";
      const elMatches = K.ELEMENTS.filter((e) =>
        e.name.toLowerCase().includes(q) || e.symbol.toLowerCase() === q || String(e.number) === q
      ).slice(0, 6);
      const chemMatches = K.CHEMICALS.filter((c) =>
        c.name.toLowerCase().includes(q) ||
        (c.formula || "").toLowerCase().includes(q) ||
        (c.cas || "").includes(q)
      ).slice(0, 8);

      results.innerHTML = "";
      if (!elMatches.length && !chemMatches.length) {
        results.appendChild(K.h(`
          <div class="empty-state">
            <div class="ico">🔬</div>
            <p>No matches for "${K.esc(q)}"</p>
          </div>
        `));
        return;
      }
      if (elMatches.length) {
        const sec = K.h(`<div class="section"><p class="eyebrow">Elements</p><div id="elRes"></div></div>`);
        const list = sec.querySelector("#elRes");
        elMatches.forEach((e) => {
          const col = K.categoryColor(e.category);
          const row = K.h(`
            <div class="list-card glass">
              <div class="list-thumb" style="background:${col.deep}; color:#fff;">${K.esc(e.symbol)}</div>
              <div class="list-body"><h4>${K.esc(e.name)}</h4><div class="meta">#${e.number} · ${K.esc(K.categoryLabel(e.category))}</div></div>
            </div>
          `);
          row.addEventListener("click", () => { K.pushRecent("element", e.number); K.navigate("element", e.number); });
          list.appendChild(row);
        });
        results.appendChild(sec);
      }
      if (chemMatches.length) {
        const sec = K.h(`<div class="section"><p class="eyebrow">Chemicals</p><div id="chemRes"></div></div>`);
        const list = sec.querySelector("#chemRes");
        chemMatches.forEach((c) => {
          const row = K.h(`
            <div class="list-card glass">
              <div class="list-thumb"><img src="${K.esc(K.pubchemImg(c.cid))}" alt="" loading="lazy" onerror="this.parentElement.style.background='var(--slate)'"/></div>
              <div class="list-body"><h4>${K.esc(c.name)}</h4><div class="meta">${K.esc(c.formula || "")} · CAS ${K.esc(c.cas || "—")}</div></div>
            </div>
          `);
          row.addEventListener("click", () => { K.pushRecent("chemical", c.id); K.navigate("chemical", c.id); });
          list.appendChild(row);
        });
        results.appendChild(sec);
      }
    }

    search.querySelector("#homeSearch").addEventListener("input", (e) => runSearch(e.target.value));
    buildMain();
    return wrap;
  }

  const FACTS = [
    "Water (H₂O) is one of the few substances that's less dense as a solid than a liquid — that's why ice floats.",
    "The CAS Registry Number system has assigned unique IDs to over 200 million chemical substances since 1957.",
    "Helium is the only element discovered in space (on the Sun) before it was found on Earth.",
    "Table salt, sodium chloride, is made from two elements that are individually dangerous: reactive sodium metal and toxic chlorine gas.",
    "GHS hazard pictograms use a red diamond border worldwide so hazards are recognizable regardless of language.",
    "Carbon forms more compounds than any other element — over 10 million and counting.",
    "Gold is so unreactive it can be found in nature as a pure metal, which is part of why ancient civilizations prized it.",
    "Nitrogen makes up about 78% of the air you're breathing right now.",
  ];
  function randomFact() {
    return FACTS[Math.floor(Math.random() * FACTS.length)];
  }

  K.registerRoute("home", renderHome);
})();
