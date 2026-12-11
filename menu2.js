(() => {
  /* ------------------------------------------------------------------
     Menü 2 – Spaltenmenü, schiebt sich von oben herein
     - Einträge aus dem Entwurf: normale Schrift
     - ausgedachte Platzhalter: ph: true → kursiv (letzte Ebene, ohne Pfeil)
     - Klick auf den Text → Seite des Eintrags
     - Klick auf Fläche/Pfeil → nächste Spalte
     ------------------------------------------------------------------ */
  const ph = (...labels) => labels.map((label) => ({ label, ph: true }));

  const MENU = [
    { label: "Besuch", img: 1,
      lead: "Alles, was Sie für Ihren Besuch im ZKM wissen müssen – von Öffnungszeiten über Anfahrt bis zu Eintrittspreisen.",
      body: [
        "Das ZKM lädt Sie ein, Kunst und Medien in all ihren Facetten zu erleben. Auf den folgenden Seiten finden Sie praktische Informationen, die Ihnen die Planung Ihres Aufenthalts erleichtern.",
        "Ob Sie zum ersten Mal kommen oder regelmäßig vorbeischauen: Wählen Sie unten einen Bereich, um mehr zu erfahren.",
      ],
      children: [
        { label: "Übersicht", children: ph("Highlights", "Aktuelle Ausstellungen", "Rundgang", "Tipps für Ihren Besuch"),
          lead: "Ein schneller Überblick über das, was Sie im ZKM erwartet.",
          body: ["Hier finden Sie die wichtigsten Informationen auf einen Blick: aktuelle Ausstellungen, Highlights im Haus und Empfehlungen für einen gelungenen Rundgang."] },
        { label: "Öffnungszeiten",
          lead: "Wann das ZKM für Sie geöffnet ist – regulär und zu besonderen Anlässen.",
          body: ["Das ZKM hat an den meisten Tagen der Woche geöffnet. An Feiertagen und zu besonderen Veranstaltungen gelten abweichende Zeiten. Bitte informieren Sie sich vor Ihrem Besuch."],
          facts: [["Mo – Di", "geschlossen"], ["Mi – Fr", "10 – 18 Uhr"], ["Sa – So", "11 – 18 Uhr"]],
          children: [
            { label: "Öffnungszeiten", slug: "regulaer",
              lead: "Die regulären Öffnungszeiten für Ausstellungen, Mediathek, Shop und Café.",
              body: ["Die regulären Öffnungszeiten gelten das ganze Jahr über, sofern keine Sonderöffnungszeiten angekündigt sind. Einlass ist bis 30 Minuten vor Schließung."],
              facts: [["Mo – Di", "geschlossen"], ["Mi – Fr", "10 – 18 Uhr"], ["Sa – So", "11 – 18 Uhr"]] },
            { label: "Sonderöffnungszeiten",
              lead: "Abweichende Öffnungszeiten an Feiertagen, bei Veranstaltungen und zu Schließtagen.",
              body: ["An gesetzlichen Feiertagen und zu besonderen Anlässen kann das ZKM länger, kürzer oder gar nicht geöffnet sein. Die aktuellen Termine finden Sie hier."],
              facts: [["24.12.", "geschlossen"], ["25. – 26.12.", "11 – 18 Uhr"], ["31.12.", "11 – 15 Uhr"], ["01.01.", "13 – 18 Uhr"]] },
          ] },
        { label: "Eintrittspreise", children: ph("Tickets", "Ermäßigungen", "Jahreskarte", "Gruppen"),
          lead: "Preise für Einzeltickets, Ermäßigungen, Gruppen und Jahreskarten.",
          body: ["Mit einem Ticket erhalten Sie Zugang zu allen aktuellen Ausstellungen des Tages. Ermäßigungen gelten unter anderem für Studierende und Schüler*innen."],
          facts: [["Regulär", "12 €"], ["Ermäßigt", "8 €"], ["Unter 18 Jahren", "frei"]] },
        { label: "Anfahrt und Parken", children: ph("Mit Bus und Bahn", "Mit dem Auto", "Mit dem Fahrrad", "Parkhaus"),
          lead: "So kommen Sie zum ZKM – mit öffentlichen Verkehrsmitteln, dem Rad oder dem Auto.",
          body: ["Das ZKM ist gut mit Bus und Bahn erreichbar. Für Besucher*innen mit dem Auto stehen Parkmöglichkeiten in der Nähe zur Verfügung."] },
        { label: "Vor Ort", children: ph("Café & Restaurant", "Shop", "Garderobe", "Hausordnung"),
          lead: "Service im Haus: Gastronomie, Shop, Garderobe und Hausordnung.",
          body: ["Nehmen Sie sich Zeit für eine Pause im Café, stöbern Sie im Shop oder lassen Sie Ihr Gepäck an der Garderobe."] },
        { label: "Barrierefreiheit", children: ph("Zugang & Wege", "Leichte Sprache", "Gebärdensprache", "Inklusive Führungen"),
          lead: "Informationen zu barrierefreien Zugängen, Angeboten und Hilfsmitteln.",
          body: ["Das ZKM möchte für alle Menschen zugänglich sein. Hier finden Sie Informationen zu Wegen, Aufzügen und Angeboten in Leichter Sprache und Gebärdensprache."] },
      ] },
    { label: "Programm", img: 3, children: ph("Ausstellungen", "Veranstaltungen", "Führungen", "Kalender"),
      lead: "Ausstellungen, Veranstaltungen und Führungen im ZKM.",
      body: ["Das Programm des ZKM umfasst Ausstellungen, Konzerte, Vorträge, Workshops und Festivals an der Schnittstelle von Kunst, Wissenschaft und Technologie."] },
    { label: "Research", img: 2, children: ph("Projekte", "Archive", "Publikationen"),
      lead: "Forschung, Archive und Publikationen des ZKM.",
      body: ["Das ZKM forscht zu Medienkunst, digitaler Kultur und ihrer Bewahrung. Hier finden Sie laufende Projekte, Archive und Veröffentlichungen."] },
    { label: "ZKM", img: 4, children: ph("Über uns", "Team", "Kontakt", "Jobs"),
      lead: "Das Zentrum für Kunst und Medien Karlsruhe.",
      body: ["Erfahren Sie mehr über die Geschichte, die Menschen und die Arbeit hinter dem ZKM."] },
  ];

  /* ---------- Baum vorbereiten ---------- */
  const slugify = (s) => s.toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/&/g, "und").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const byPath = new Map();
  (function prep(list, parent) {
    list.forEach((n) => {
      n.parent = parent;
      n.title = n.label;
      n.path = (parent ? parent.path : "") + "/" + (n.slug || slugify(n.label));
      n.img = n.img || (parent && parent.img) || 1;
      byPath.set(n.path, n);
      if (n.children) prep(n.children, n);
    });
  })(MENU, null);
  const ancestors = (n) => { const a = []; while (n) { a.unshift(n); n = n.parent; } return a; };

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

  function column(items, depth, animate) {
    const col = document.createElement("div");
    col.className = `col col--${depth}${animate ? " is-new" : ""}`;
    const active = sel[depth];
    col.innerHTML = "<ul>" + items.map((it, k) => {
      const cls = ["row"];
      if (it.ph) cls.push("ph");
      if (active && active !== it) cls.push("is-dim");
      if (active === it) cls.push("is-active");
      return `<li class="${cls.join(" ")}" style="--i:${k}">`
        + `<a class="row__link" href="#${it.path}"><span>${esc(it.label)}</span></a>`
        + (it.children ? `<button class="row__expand" type="button" data-k="${k}" aria-expanded="${active === it}" aria-label="${esc(it.label)} aufklappen">${ARROW}</button>` : "")
        + "</li>";
    }).join("") + "</ul>";

    col.querySelectorAll(".row__expand").forEach((b) => b.addEventListener("click", () => {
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
    sel.forEach((n, d) => { if (n && n.children) list.push(column(n.children, d + 1, d + 1 >= fromDepth)); });
    cols.replaceChildren(...list);
  }

  function open() {
    menuReverse.cancel(); root.classList.remove("is-closing");
    const cur = byPath.get(location.hash.slice(1));
    sel = cur ? ancestors(cur.children ? cur : cur.parent) : [];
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
        <img class="page__img" src="Bilder/collage-${n.img}.jpg" alt="">
        <p class="lead">${esc(t.lead)}</p>
        ${t.body.map((p) => `<p>${esc(p)}</p>`).join("")}
        ${n.facts ? `<dl class="facts">${n.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
          <p class="note">Beispieldaten</p>` : ""}
        ${n.children ? `<h2>Weiter in diesem Bereich</h2><ul class="sub">${n.children.map((c) =>
          `<li${c.ph ? ' class="ph"' : ""}><a href="#${c.path}"><span>${esc(c.title)}</span>${CHEVRON}</a></li>`).join("")}</ul>` : ""}
      </div>`;
    window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", renderPage);
  renderPage();
})();
