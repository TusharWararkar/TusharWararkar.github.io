(function () {
  "use strict";
  const K = window.KYC;

  function renderFavorites() {
    const wrap = K.h(`<div class="view"></div>`);
    wrap.appendChild(K.h(`
      <div class="section">
        <p class="eyebrow">Your list</p>
        <div class="section-head"><h2>Saved</h2></div>
      </div>
    `));

    const favs = K.getFavorites();
    if (!favs.length) {
      wrap.appendChild(K.h(`
        <div class="empty-state">
          <div class="ico">⭐</div>
          <p>Nothing saved yet. Tap the star on any element or chemical to keep it here for quick reference.</p>
        </div>
      `));
      return wrap;
    }

    const elFavs = favs.filter((f) => f.kind === "element").map((f) => K.ELEMENTS_BY_NUM[f.id]).filter(Boolean);
    const chemFavs = favs.filter((f) => f.kind === "chemical").map((f) => K.CHEM_BY_ID[f.id]).filter(Boolean);

    if (elFavs.length) {
      const sec = K.h(`<div class="section"><p class="eyebrow">Elements</p><div id="favEl"></div></div>`);
      const list = sec.querySelector("#favEl");
      elFavs.forEach((el) => {
        const col = K.categoryColor(el.category);
        const row = K.h(`
          <div class="list-card glass">
            <div class="list-thumb" style="background:${col.deep}; color:#fff;">${K.esc(el.symbol)}</div>
            <div class="list-body"><h4>${K.esc(el.name)}</h4><div class="meta">#${el.number} · ${K.esc(K.categoryLabel(el.category))}</div></div>
            <button class="list-fav active">❤️</button>
          </div>
        `);
        row.addEventListener("click", (e) => {
          if (e.target.closest(".list-fav")) return;
          K.navigate("element", el.number);
        });
        row.querySelector(".list-fav").addEventListener("click", (e) => {
          e.stopPropagation();
          K.toggleFavorite("element", el.number);
          row.remove();
        });
        list.appendChild(row);
      });
      wrap.appendChild(sec);
    }

    if (chemFavs.length) {
      const sec = K.h(`<div class="section"><p class="eyebrow">Chemicals</p><div id="favChem"></div></div>`);
      const list = sec.querySelector("#favChem");
      chemFavs.forEach((c) => {
        const row = K.h(`
          <div class="list-card glass">
            <div class="list-thumb"><img src="${K.esc(K.pubchemImg(c.cid))}" alt="" loading="lazy" onerror="this.parentElement.style.background='var(--slate)'"/></div>
            <div class="list-body"><h4>${K.esc(c.name)}</h4><div class="meta">${K.esc(c.formula || "")}</div></div>
            <button class="list-fav active">❤️</button>
          </div>
        `);
        row.addEventListener("click", (e) => {
          if (e.target.closest(".list-fav")) return;
          K.navigate("chemical", c.id);
        });
        row.querySelector(".list-fav").addEventListener("click", (e) => {
          e.stopPropagation();
          K.toggleFavorite("chemical", c.id);
          row.remove();
        });
        list.appendChild(row);
      });
      wrap.appendChild(sec);
    }

    return wrap;
  }

  K.registerRoute("favorites", renderFavorites);
})();
