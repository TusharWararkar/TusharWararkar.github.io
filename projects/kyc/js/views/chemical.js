(function () {
  "use strict";
  const K = window.KYC;

  const PICTOGRAM_EMOJI = {
    "explosive": "💥",
    "flammable": "🔥",
    "oxidizing": "🔺",
    "compressed gas": "🧯",
    "corrosive": "🧪",
    "acute toxic": "☠️",
    "irritant": "❗",
    "health hazard": "🫁",
    "environmental hazard": "🐟",
  };
  function pictogramIcon(name) {
    const key = Object.keys(PICTOGRAM_EMOJI).find((k) => name.toLowerCase().includes(k));
    return PICTOGRAM_EMOJI[key] || "⚠️";
  }

  function renderChemical(id) {
    const c = K.CHEM_BY_ID[id];
    const wrap = K.h(`<div class="view"></div>`);
    if (!c) {
      wrap.appendChild(K.h(`<div class="empty-state"><div class="ico">🧪</div><p>Chemical not found.</p></div>`));
      return wrap;
    }
    K.pushRecent("chemical", c.id);

    const back = K.h(`<button class="back-btn glass">←</button>`);
    back.addEventListener("click", () => history.back());
    wrap.appendChild(back);

    const lvl = K.hazardLevel(c);
    const heroBg = lvl === "danger" ? "var(--danger-bg)" : lvl === "warning" ? "var(--warning-bg)" : "var(--safe-bg)";
    const isFav = K.isFavorite("chemical", c.id);

    const hero = K.h(`
      <div class="detail-hero glass" style="background: linear-gradient(160deg, ${heroBg}, rgba(255,255,255,0.4));">
        <div class="detail-photo-wrap">
          <img src="${K.esc(K.pubchemImg(c.cid))}" alt="${K.esc(c.name)} structure" loading="lazy" onerror="this.parentElement.style.display='none'"/>
        </div>
        <h2>${K.esc(c.name)}</h2>
        <div class="sub">${K.esc(c.formula || "")}${c.iupacName ? " · " + K.esc(c.iupacName) : ""}</div>
        <div style="margin-top:10px; display:flex; justify-content:center;">${K.hazardBadge(c)}</div>
        <div style="margin-top:14px;">
          <button class="btn ${isFav ? "btn-primary" : "btn-ghost"}" id="favBtn">${isFav ? "★ Saved" : "☆ Save to favorites"}</button>
        </div>
      </div>
    `);
    hero.querySelector("#favBtn").addEventListener("click", (e) => {
      const nowFav = K.toggleFavorite("chemical", c.id);
      K.toast(nowFav ? "Added to favorites" : "Removed from favorites");
      const btn = e.currentTarget;
      btn.textContent = nowFav ? "★ Saved" : "☆ Save to favorites";
      btn.className = "btn " + (nowFav ? "btn-primary" : "btn-ghost");
    });
    wrap.appendChild(hero);

    // identifiers
    const idProps = [
      ["CAS Number", c.cas || "—"],
      ["Molecular Formula", c.formula || "—"],
      ["Molar Mass", c.molarMass ? `${K.fmtNum(c.molarMass)} g/mol` : "—"],
      ["PubChem CID", c.cid || "—"],
    ];
    const idGrid = K.h(`<div class="prop-grid"></div>`);
    idProps.forEach(([k, v]) => idGrid.appendChild(K.h(`<div class="prop-cell glass"><div class="k">${K.esc(k)}</div><div class="v">${K.esc(v)}</div></div>`)));
    const idSection = K.h(`<div class="section"><div class="section-head"><h2>Identifiers</h2></div></div>`);
    idSection.appendChild(idGrid);
    wrap.appendChild(idSection);

    // physical properties — short data points go in the 2-col grid;
    // Appearance is a free-text sentence from PubChem and needs full width
    const physProps = [];
    if (c.physicalState) physProps.push(["Physical State", c.physicalState]);
    if (c.meltingPoint) physProps.push(["Melting Point", c.meltingPoint]);
    if (c.boilingPoint) physProps.push(["Boiling Point", c.boilingPoint]);
    if (c.density) physProps.push(["Density", c.density]);
    if (c.solubility) physProps.push(["Solubility", c.solubility]);
    if (physProps.length || c.appearance) {
      const physSection = K.h(`<div class="section"><div class="section-head"><h2>Physical Properties</h2></div></div>`);
      if (physProps.length) {
        const physGrid = K.h(`<div class="prop-grid"></div>`);
        physProps.forEach(([k, v]) => physGrid.appendChild(K.h(`<div class="prop-cell glass"><div class="k">${K.esc(k)}</div><div class="v" style="font-size:12.5px;">${K.esc(v)}</div></div>`)));
        physSection.appendChild(physGrid);
      }
      if (c.appearance) {
        physSection.appendChild(K.h(`
          <div class="info-card glass" style="margin-top:${physProps.length ? "10px" : "0"};">
            <h3>👁️ Appearance</h3>
            <p>${K.esc(c.appearance)}</p>
          </div>
        `));
      }
      wrap.appendChild(physSection);
    }

    // hazard info (GHS)
    if (c.ghs && (c.ghs.pictograms?.length || c.ghs.statements?.length)) {
      const section = K.h(`<div class="section"><div class="section-head"><h2>Hazard Information</h2></div></div>`);
      const card = K.h(`<div class="info-card glass"></div>`);
      if (c.ghs.signal) {
        card.appendChild(K.h(`<div class="signal-word ${c.ghs.signal === "Danger" ? "signal-danger" : "signal-warning"}">${K.esc(c.ghs.signal)}</div>`));
      }
      if (c.ghs.pictograms?.length) {
        const row = K.h(`<div class="pictogram-row"></div>`);
        c.ghs.pictograms.forEach((p) => {
          row.appendChild(K.h(`<div class="pictogram" title="${K.esc(p)}">${pictogramIcon(p)}</div>`));
        });
        card.appendChild(row);
      }
      if (c.ghs.statements?.length) {
        c.ghs.statements.forEach((s) => {
          card.appendChild(K.h(`<div class="hazard-statement">${K.esc(s)}</div>`));
        });
      }
      section.appendChild(card);
      wrap.appendChild(section);
    } else {
      wrap.appendChild(K.h(`
        <div class="section">
          <div class="info-card glass">
            <h3>✓ No major hazards on record</h3>
            <p>No GHS hazard classification was found for this substance in PubChem. Always check a proper Safety Data Sheet (SDS) before handling any chemical.</p>
          </div>
        </div>
      `));
    }

    if (c.summary) {
      wrap.appendChild(K.h(`
        <div class="section">
          <div class="info-card glass">
            <h3>📖 About ${K.esc(c.name)}</h3>
            <p>${K.esc(c.summary)}</p>
          </div>
        </div>
      `));
    }

    wrap.appendChild(K.h(`
      <div class="section" style="text-align:center;">
        <a href="https://pubchem.ncbi.nlm.nih.gov/compound/${K.esc(c.cid)}" target="_blank" rel="noopener"><span class="link">View full data on PubChem ↗</span></a>
      </div>
    `));

    return wrap;
  }

  K.registerRoute("chemical", renderChemical);
})();
