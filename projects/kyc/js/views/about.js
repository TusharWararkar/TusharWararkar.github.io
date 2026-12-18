(function () {
  "use strict";
  const K = window.KYC;

  function renderAbout() {
    const wrap = K.h(`<div class="view"></div>`);

    wrap.appendChild(K.h(`
      <div class="section" style="text-align:center;">
        <div class="about-logo">🧪</div>
        <h2 style="margin:0 0 4px;">Know Your Chemical</h2>
        <p style="color:var(--ink-soft); font-size:13px; font-weight:600; margin:0;">Version 1.0</p>
      </div>
    `));

    wrap.appendChild(K.h(`
      <div class="section">
        <div class="info-card glass">
          <h3>🔬 What this app does</h3>
          <p>Know Your Chemical helps you look up chemical elements and everyday compounds in one place — molecular structure, CAS registry number, physical properties, and GHS hazard classification — with a full interactive periodic table built in.</p>
        </div>
      </div>
    `));

    wrap.appendChild(K.h(`
      <div class="section">
        <div class="info-card glass">
          <h3>📚 Data sources</h3>
          <p>Element data and photos are drawn from the open Periodic-Table-JSON dataset (Wikimedia Commons imagery). Chemical properties, structures, CAS numbers, and GHS hazard data are sourced from the National Institutes of Health's PubChem database.</p>
        </div>
      </div>
    `));

    wrap.appendChild(K.h(`
      <div class="section">
        <div class="info-card glass">
          <h3>⚠️ Safety note</h3>
          <p>This app is for educational reference only and is not a substitute for an official Safety Data Sheet (SDS). Always follow proper lab safety protocols when handling any chemical.</p>
        </div>
      </div>
    `));

    wrap.appendChild(K.h(`
      <div class="section">
        <div class="dev-credit glass">
          <div class="dev-avatar">TH</div>
          <p style="margin:0 0 2px; font-weight:800; font-size:14.5px;">Developed by TUSH</p>
          <p style="margin:0; font-size:12px; color:var(--ink-faint); font-weight:600;">Built with curiosity for chemistry 🧬</p>
        </div>
      </div>
    `));

    return wrap;
  }

  K.registerRoute("about", renderAbout);
})();
