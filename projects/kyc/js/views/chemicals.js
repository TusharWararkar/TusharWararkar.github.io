(function () {
  "use strict";
  const K = window.KYC;

  const FILTERS = [
    { key: "all", label: "All" },
    { key: "hazard", label: "⚠️ Hazardous" },
    { key: "warning", label: "⚠ Caution" },
    { key: "safe", label: "✓ Low hazard" },
    { key: "gas", label: "Gas" },
    { key: "liquid", label: "Liquid" },
    { key: "solid", label: "Solid" },
  ];

  function renderChemicals() {
    const wrap = K.h(`<div class="view"></div>`);

    wrap.appendChild(K.h(`
      <div class="section">
        <p class="eyebrow">Database</p>
        <div class="section-head"><h2>Chemicals</h2></div>
      </div>
    `));

    const search = K.h(`
      <div class="search-bar glass">
        <span class="search-icon">🔍</span>
        <input type="text" placeholder="Search by name, formula, or CAS…" id="chemSearch" autocomplete="off" />
      </div>
    `);
    wrap.appendChild(search);

    let activeFilter = sessionStorage.getItem("kyc_chem_filter") || "all";
    sessionStorage.removeItem("kyc_chem_filter");

    const chipRow = K.h(`<div class="chip-row"></div>`);
    FILTERS.forEach((f) => {
      const chip = K.h(`<button class="chip ${f.key === activeFilter ? "active" : ""}">${K.esc(f.label)}</button>`);
      chip.addEventListener("click", () => {
        activeFilter = f.key;
        chipRow.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        renderList();
      });
      chipRow.appendChild(chip);
    });
    wrap.appendChild(chipRow);

    const countLabel = K.h(`<p class="eyebrow" id="chemCount"></p>`);
    wrap.appendChild(countLabel);

    const listEl = K.h(`<div id="chemListWrap"></div>`);
    wrap.appendChild(listEl);

    function matchesFilter(c) {
      if (activeFilter === "all") return true;
      if (activeFilter === "hazard") return K.hazardLevel(c) === "danger";
      if (activeFilter === "warning") return K.hazardLevel(c) === "warning";
      if (activeFilter === "safe") return K.hazardLevel(c) === "safe";
      if (["gas", "liquid", "solid"].includes(activeFilter)) {
        return (c.physicalState || "").toLowerCase() === activeFilter;
      }
      return true;
    }

    function renderList() {
      const q = (search.querySelector("#chemSearch").value || "").trim().toLowerCase();
      const items = K.CHEMICALS.filter((c) => {
        if (!matchesFilter(c)) return false;
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          (c.formula || "").toLowerCase().includes(q) ||
          (c.cas || "").includes(q)
        );
      });
      countLabel.textContent = `${items.length} result${items.length === 1 ? "" : "s"}`;
      listEl.innerHTML = "";
      if (!items.length) {
        listEl.appendChild(K.h(`
          <div class="empty-state"><div class="ico">🧪</div><p>No chemicals match your search.</p></div>
        `));
        return;
      }
      items.forEach((c) => {
        const isFav = K.isFavorite("chemical", c.id);
        const row = K.h(`
          <div class="list-card glass">
            <div class="list-thumb"><img src="${K.esc(K.pubchemImg(c.cid))}" alt="" loading="lazy" onerror="this.parentElement.style.background='var(--slate)'; this.remove();"/></div>
            <div class="list-body">
              <h4>${K.esc(c.name)}</h4>
              <div class="meta">
                <span>${K.esc(c.formula || "")}</span>
                ${K.hazardBadge(c)}
              </div>
            </div>
            <button class="list-fav ${isFav ? "active" : ""}">${isFav ? "❤️" : "🤍"}</button>
          </div>
        `);
        row.addEventListener("click", (e) => {
          if (e.target.closest(".list-fav")) return;
          K.pushRecent("chemical", c.id);
          K.navigate("chemical", c.id);
        });
        row.querySelector(".list-fav").addEventListener("click", (e) => {
          e.stopPropagation();
          const nowFav = K.toggleFavorite("chemical", c.id);
          e.currentTarget.textContent = nowFav ? "❤️" : "🤍";
          e.currentTarget.classList.toggle("active", nowFav);
        });
        listEl.appendChild(row);
      });
    }

    search.querySelector("#chemSearch").addEventListener("input", renderList);
    renderList();

    return wrap;
  }

  K.registerRoute("chemicals", renderChemicals);
})();
