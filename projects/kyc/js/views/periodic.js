(function () {
  "use strict";
  const K = window.KYC;

  // lanthanides/actinides placed on rows 8-9 per xpos/ypos convention already in dataset
  function renderPeriodic() {
    const wrap = K.h(`<div class="view"></div>`);

    wrap.appendChild(K.h(`
      <div class="section">
        <p class="eyebrow">Interactive</p>
        <div class="section-head"><h2>Periodic Table</h2></div>
      </div>
    `));

    const scrollWrap = K.h(`<div class="ptable-scroll"><div class="ptable-grid" id="ptGrid"></div></div>`);
    const grid = scrollWrap.querySelector("#ptGrid");

    K.ELEMENTS.forEach((el) => {
      const col = K.categoryColor(el.category);
      const tile = K.h(`
        <button class="el-tile" style="grid-column:${el.xpos}; grid-row:${el.ypos}; background:${col.bg};">
          <span class="el-num">${el.number}</span>
          <span class="el-sym">${K.esc(el.symbol)}</span>
        </button>
      `);
      tile.addEventListener("click", () => {
        K.pushRecent("element", el.number);
        K.navigate("element", el.number);
      });
      grid.appendChild(tile);
    });

    wrap.appendChild(scrollWrap);

    // legend
    const seen = {};
    const legendItems = [];
    K.ELEMENTS.forEach((el) => {
      const label = K.categoryLabel(el.category);
      if (!seen[label]) {
        seen[label] = true;
        legendItems.push({ label, color: K.categoryColor(el.category).deep });
      }
    });
    const legend = K.h(`<div class="legend-row"></div>`);
    legendItems.forEach((li) => {
      legend.appendChild(K.h(`
        <div class="legend-item"><span class="legend-dot" style="background:${li.color}"></span>${K.esc(li.label)}</div>
      `));
    });
    wrap.appendChild(K.h(`<div class="section"></div>`)).appendChild(legend);

    wrap.appendChild(K.h(`
      <div class="section">
        <div class="info-card glass">
          <h3>🧭 Tip</h3>
          <p>Scroll sideways to see the full table. Tap any tile for properties, electron configuration, and a real sample photo.</p>
        </div>
      </div>
    `));

    return wrap;
  }

  K.registerRoute("periodic", renderPeriodic);
})();
