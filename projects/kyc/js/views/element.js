(function () {
  "use strict";
  const K = window.KYC;

  function renderElement(param) {
    const num = Number(param);
    const el = K.ELEMENTS_BY_NUM[num];
    if (!el) {
      const wrap = K.h(`<div class="view"></div>`);
      wrap.appendChild(K.h(`<div class="empty-state"><div class="ico">🔬</div><p>Element not found.</p></div>`));
      return wrap;
    }
    K.pushRecent("element", el.number);
    const col = K.categoryColor(el.category);
    const wrap = K.h(`<div class="view"></div>`);

    const back = K.h(`<button class="back-btn glass">←</button>`);
    back.addEventListener("click", () => history.back());
    wrap.appendChild(back);

    const isFav = K.isFavorite("element", el.number);
    const hero = K.h(`
      <div class="detail-hero glass" style="background: linear-gradient(160deg, ${col.bg}, rgba(255,255,255,0.35));">
        <div class="el-big-num">Atomic Number ${el.number}</div>
        <div class="el-big-sym">${K.esc(el.symbol)}</div>
        <h2>${K.esc(el.name)}</h2>
        <div class="sub">${K.esc(K.categoryLabel(el.category))} · ${K.esc(el.phase || "Unknown phase")}</div>
        ${el.photo ? `
          <div class="detail-photo-wrap"><img src="${K.esc(el.photo)}" alt="${K.esc(el.name)} sample" loading="lazy" onerror="this.parentElement.style.display='none'"/></div>
          <div class="photo-credit">${K.esc(el.photoTitle || "")}</div>
        ` : ""}
        <div style="margin-top:14px;">
          <button class="btn ${isFav ? "btn-primary" : "btn-ghost"}" id="favBtn">${isFav ? "★ Saved" : "☆ Save to favorites"}</button>
        </div>
      </div>
    `);
    hero.querySelector("#favBtn").addEventListener("click", (e) => {
      const nowFav = K.toggleFavorite("element", el.number);
      K.toast(nowFav ? "Added to favorites" : "Removed from favorites");
      const btn = e.currentTarget;
      btn.textContent = nowFav ? "★ Saved" : "☆ Save to favorites";
      btn.className = "btn " + (nowFav ? "btn-primary" : "btn-ghost");
    });
    wrap.appendChild(hero);

    // properties grid
    const meltC = K.kelvinToC(el.melt);
    const boilC = K.kelvinToC(el.boil);
    const props = [
      ["Atomic Mass", el.mass ? `${K.fmtNum(el.mass)} u` : "—"],
      ["Group / Period", `${el.group ?? "—"} / ${el.period}`],
      ["Block", el.block ? el.block.toUpperCase() : "—"],
      ["Phase (STP)", el.phase || "—"],
      ["Melting Point", meltC !== null ? `${K.fmtNum(meltC, 1)} °C` : "—"],
      ["Boiling Point", boilC !== null ? `${K.fmtNum(boilC, 1)} °C` : "—"],
      ["Density", el.density ? `${K.fmtNum(el.density)} g/cm³` : "—"],
      ["Electronegativity", el.electronegativity ? K.fmtNum(el.electronegativity, 2) : "—"],
    ];
    const propGrid = K.h(`<div class="prop-grid"></div>`);
    props.forEach(([k, v]) => {
      propGrid.appendChild(K.h(`
        <div class="prop-cell glass"><div class="k">${K.esc(k)}</div><div class="v">${K.esc(v)}</div></div>
      `));
    });
    const propSection = K.h(`<div class="section"><div class="section-head"><h2>Properties</h2></div></div>`);
    propSection.appendChild(propGrid);
    wrap.appendChild(propSection);

    if (el.electronConfig) {
      wrap.appendChild(K.h(`
        <div class="section">
          <div class="info-card glass">
            <h3>⚛️ Electron Configuration</h3>
            <p style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size:14px; letter-spacing:0.02em;">${K.esc(el.electronConfig)}</p>
          </div>
        </div>
      `));
    }

    if (el.appearance) {
      wrap.appendChild(K.h(`
        <div class="section">
          <div class="info-card glass">
            <h3>👁️ Appearance</h3>
            <p>${K.esc(el.appearance)}</p>
          </div>
        </div>
      `));
    }

    if (el.summary) {
      wrap.appendChild(K.h(`
        <div class="section">
          <div class="info-card glass">
            <h3>📖 About ${K.esc(el.name)}</h3>
            <p>${K.esc(el.summary)}</p>
          </div>
        </div>
      `));
    }

    const discovery = [];
    if (el.discoveredBy) discovery.push(`Discovered by <strong>${K.esc(el.discoveredBy)}</strong>`);
    if (el.namedBy) discovery.push(`named by <strong>${K.esc(el.namedBy)}</strong>`);
    if (discovery.length) {
      wrap.appendChild(K.h(`
        <div class="section">
          <div class="info-card glass">
            <h3>🕰️ History</h3>
            <p>${discovery.join(", ")}.</p>
          </div>
        </div>
      `));
    }

    if (el.source) {
      wrap.appendChild(K.h(`
        <div class="section" style="text-align:center;">
          <a href="${K.esc(el.source)}" target="_blank" rel="noopener" class="section-head" style="justify-content:center;"><span class="link">Read more on Wikipedia ↗</span></a>
        </div>
      `));
    }

    return wrap;
  }

  K.registerRoute("element", renderElement);
})();
