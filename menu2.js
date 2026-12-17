(() => {
  /* ------------------------------------------------------------------
     Menü 2 – Spaltenmenü, schiebt sich von oben herein
     - Einträge aus dem Entwurf: normale Schrift
     - Struktur in menu-data.js (keine ausgedachten Platzhalter mehr)
     - Eintrag mit Unterpunkten: Text + Pfeil = ein Klickziel → nächste Spalte
     - Eintrag ohne Unterpunkte: Link zur Seite; jede Unterspalte beginnt mit „Übersicht“
     ------------------------------------------------------------------ */
  const MENU = window.zkmMenu(); // Struktur aus menu-data.js (gemeinsam für alle drei Menüs)

  /* ---------- Baum vorbereiten ---------- */
  const slugify = (s) => s.toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/&/g, "und").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const byPath = new Map();
  (function prep(list, parent) {
    list.forEach((n) => {
      n.parent = parent;
      n.title = n.title || n.label.replace(/\u00AD/g, "");
      n.path = (parent ? parent.path : "") + "/" + (n.slug || slugify(n.title));
      n.img = n.img || (parent && parent.img) || 1;
      byPath.set(n.path, n);
      if (n.children) prep(n.children, n);
    });
  })(MENU, null);
  const ancestors = (n) => { const a = []; while (n) { a.unshift(n); n = n.parent; } return a; };

  /* ---------- Servicenavigation (Header-Links) → eigene Platzhalterseiten ---------- */
  [["digital", "Digital"], ["shop", "Shop"], ["newsletter", "Newsletter"], ["presse", "Presse"],
   ["leichte-sprache", "Leichte Sprache"], ["gebaerdensprache", "Gebärdensprache"],
   ["sprache", "Sprache wählen"], ["suche", "Suche"]]
    .forEach(([slug, title]) => byPath.set("/" + slug, { label: title, title, path: "/" + slug, parent: null }));

  /* ---------- DOM ---------- */
  const root = document.documentElement;
  const toggle = document.querySelector(".menu-toggle");
  const cols = document.getElementById("cols");
  const page = document.getElementById("page");

  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg>';
  const CHEVRON = '<svg viewBox="0 0 18 32" aria-hidden="true"><path d="M3 3l12 13L3 29"/></svg>';
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- Spaltenmenü ---------- */
  let sel = []; // gewählte Knoten je Spalte

  // Einträge mit Unterpunkten: Text + Pfeil sind EIN Klickziel und öffnen die nächste Spalte.
  // Jede Unterspalte beginnt mit „Übersicht“ (Link zur Seite des gewählten Punkts, ohne Pfeil).
  function column(items, depth, animate, parent) {
    const col = document.createElement("div");
    col.className = `col col--${depth}${animate ? " is-new" : ""}`;
    const active = sel[depth];
    const dim = (it) => (active && active !== it ? " is-dim" : "") + (active === it ? " is-active" : "");
    let i = 0;
    let html = "<ul>";
    if (parent) html += `<li class="row${active ? " is-dim" : ""}" style="--i:${i++}"><a class="row__link" href="#${parent.path}"><span>Übersicht</span></a></li>`;
    items.forEach((it, k) => {
      html += `<li class="row${dim(it)}" style="--i:${i++}">`
        + (it.children
          ? `<button class="row__open" type="button" data-k="${k}" aria-expanded="${active === it}"><span>${esc(it.label)}</span>${ARROW}</button>`
          : `<a class="row__link" href="#${it.path}"><span>${esc(it.label)}</span></a>`)
        + "</li>";
    });
    col.innerHTML = html + "</ul>";

    col.querySelectorAll(".row__open").forEach((b) => b.addEventListener("click", () => {
      const it = items[+b.dataset.k];
      const wasOpen = sel[depth] === it;
      sel = sel.slice(0, depth);
      if (!wasOpen) sel[depth] = it;
      render(depth + 1);
    }));
    col.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => close(false)));
    return col;
  }

  // fromDepth: ab welcher Spalte neu animiert wird
  function render(fromDepth = 0) {
    const list = [column(MENU, 0, fromDepth === 0)];
    sel.forEach((n, d) => { if (n && n.children) list.push(column(n.children, d + 1, d + 1 >= fromDepth, n)); });
    cols.replaceChildren(...list);
  }

  function open() {
    menuReverse.cancel(); root.classList.remove("is-closing");
    sel = []; // immer im Startzustand öffnen (nur erste Spalte), kein zuvor geöffneter Pfad
    render(0);
    root.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Menü schließen");
    setTimeout(() => cols.querySelector("a")?.focus({ preventScroll: true }), 400);
  }

  function close(focusToggle = true) {
    if (!root.classList.contains("is-open") || menuReverse.isClosing()) return;
    menuReverse.close(root, document.getElementById("menu")); // Abbau = Aufbau rückwärts
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Menü öffnen");
    if (focusToggle) toggle.focus();
  }

  toggle.addEventListener("click", () => (root.classList.contains("is-open") && !menuReverse.isClosing() ? close() : open()));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !root.classList.contains("is-open")) return;
    if (sel.length) { sel.pop(); render(99); } else close();
  });

  // Logo → Startseite des Klickdummys
  document.querySelector(".logo").addEventListener("click", (e) => {
    e.preventDefault();
    if (root.classList.contains("is-open")) close(false);
    if (location.hash) history.pushState(null, "", location.pathname);
    renderPage();
  });

  /* ---------- Platzhalterseiten ---------- */
  function phText(n) {
    const area = n.parent ? n.parent.title : "ZKM";
    return {
      lead: `Auf dieser Seite finden Sie künftig Informationen zum Thema „${n.title}“ im Bereich ${area}.`,
      body: [
        `Dieser Inhalt ist ein Platzhalter. Er zeigt, wo im Menü die Seite „${n.title}“ liegt und wie sie erreicht wird. Der endgültige Text wird von der Redaktion ergänzt.`,
        "Typischerweise stehen hier eine kurze Einführung, praktische Hinweise und weiterführende Links. Bilder, Termine oder Kontaktangaben können je nach Thema hinzukommen.",
      ],
    };
  }

  function renderPage() {
    const n = byPath.get(location.hash.slice(1));
    root.classList.toggle("is-page", !!n);
    if (!n) { page.innerHTML = ""; return; }

    const t = n.lead ? n : phText(n);
    const crumbs = ancestors(n).slice(0, -1)
      .map((a) => `<a href="#${a.path}"${a.ph ? ' class="ph"' : ""}>${esc(a.title)}</a>`).join("<span>/</span>");

    page.innerHTML = `
      <div class="page__inner">
        <nav class="crumbs" aria-label="Brotkrumen"><a href="#">Start</a>${crumbs ? "<span>/</span>" + crumbs : ""}</nav>
        <h1${n.ph ? ' class="ph"' : ""}>${esc(n.title)}</h1>
        <span class="tag">Platzhalterseite</span>
        <div class="page__img sk" aria-hidden="true"></div>
        <p class="lead">${esc(t.lead)}</p>
        ${t.body.map((p) => `<p>${esc(p)}</p>`).join("")}
        ${n.facts ? `<dl class="facts">${n.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
          <p class="note">Beispieldaten</p>` : ""}
        ${n.children ? `<h2>Weiter in diesem Bereich</h2><ul class="sub">${n.children.map((c) =>
          `<li${c.ph ? ' class="ph"' : ""}><a href="#${c.path}"><span>${esc(c.title)}</span>${CHEVRON}</a></li>`).join("")}</ul>` : ""}
      </div>`;
    window.scrollTo(0, 0);
  }

  // Links der Servicenavigation im Header schließen ein offenes Menü
  document.addEventListener("click", (e) => { if (e.target.closest(".meta a")) close(false); });

  window.addEventListener("hashchange", renderPage);
  renderPage();
})();
