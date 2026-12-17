(() => {
  /* ------------------------------------------------------------------
     Menüstruktur
     - Einträge aus dem Entwurf: normale Schrift
     - ausgedachte Platzhalter: ph: true  → kursiv
     - Menü 3: Klick auf den Text → Seite des Eintrags, Klick auf Fläche/Pfeil → Untermenü
     - Menü 1: Text und Pfeil zusammen → Untermenü; jede Unterebene hat eine „Übersicht“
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
            { label: "Regelzeiten", children: ph("Museum", "Mediathek", "Shop", "Café"),
              lead: "Die regulären Öffnungszeiten für Ausstellungen, Mediathek, Shop und Café.",
              body: ["Die Regelzeiten gelten das ganze Jahr über, sofern keine Sonderöffnungszeiten angekündigt sind. Einlass ist bis 30 Minuten vor Schließung."],
              facts: [["Mo – Di", "geschlossen"], ["Mi – Fr", "10 – 18 Uhr"], ["Sa – So", "11 – 18 Uhr"]] },
            { label: "Sonderöffnungs­zeiten", title: "Sonderöffnungszeiten",
              children: ph("Feiertage", "Lange Nacht der Museen", "Schließtage"),
              lead: "Abweichende Öffnungszeiten an Feiertagen, bei Veranstaltungen und zu Schließtagen.",
              body: ["An gesetzlichen Feiertagen und zu besonderen Anlässen kann das ZKM länger, kürzer oder gar nicht geöffnet sein. Die aktuellen Termine finden Sie hier."],
              facts: [["24.12.", "geschlossen"], ["25. – 26.12.", "11 – 18 Uhr"], ["31.12.", "11 – 15 Uhr"], ["01.01.", "13 – 18 Uhr"]] },
          ] },
        { label: "Anfahrt und Parken", children: ph("Mit Bus und Bahn", "Mit dem Auto", "Mit dem Fahrrad", "Parkhaus"),
          lead: "So kommen Sie zum ZKM – mit öffentlichen Verkehrsmitteln, dem Rad oder dem Auto.",
          body: ["Das ZKM ist gut mit Bus und Bahn erreichbar. Für Besucher*innen mit dem Auto stehen Parkmöglichkeiten in der Nähe zur Verfügung."] },
        { label: "Eintrittspreise", children: ph("Tickets", "Ermäßigungen", "Jahreskarte", "Gruppen"),
          lead: "Preise für Einzeltickets, Ermäßigungen, Gruppen und Jahreskarten.",
          body: ["Mit einem Ticket erhalten Sie Zugang zu allen aktuellen Ausstellungen des Tages. Ermäßigungen gelten unter anderem für Studierende und Schüler*innen."],
          facts: [["Regulär", "12 €"], ["Ermäßigt", "8 €"], ["Unter 18 Jahren", "frei"]] },
        { label: "Vor Ort", children: ph("Café & Restaurant", "Shop", "Garderobe", "Hausordnung"),
          lead: "Service im Haus: Gastronomie, Shop, Garderobe und Hausordnung.",
          body: ["Nehmen Sie sich Zeit für eine Pause im Café, stöbern Sie im Shop oder lassen Sie Ihr Gepäck an der Garderobe."] },
        { label: "Barrierefrei", children: ph("Zugang & Wege", "Leichte Sprache", "Gebärdensprache", "Inklusive Führungen"),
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

  /* Menü 1: Text und Pfeil sind ein gemeinsames Klickziel (öffnet die Unterpunkte),
     die Überschrift einer Unterebene ist nur Text, und jede Unterebene beginnt mit
     „Übersicht“ (Link zur Seite des Oberpunkts, ohne Pfeil). Menü 3 bleibt wie bisher. */
  const JOINED = document.documentElement.dataset.menu === "1";
  if (JOINED) MENU[0].children = MENU[0].children.filter((n) => n.label !== "Übersicht"); // ersetzt durch die automatische Übersicht

  /* ---------- Baum vorbereiten: Slugs, Pfade, Eltern ---------- */
  const slugify = (s) => s.toLowerCase().replace(/­/g, "")
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/&/g, "und").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const byPath = new Map();
  (function prep(list, parent, depth) {
    list.forEach((n) => {
      if (depth >= 3) delete n.children; // Ebene 3 ist die letzte: keine Pfeile, keine weiteren Unterpunkte
      n.parent = parent;
      n.title = n.title || n.label;
      n.path = (parent ? parent.path : "") + "/" + slugify(n.title);
      n.img = n.img || (parent && parent.img) || 1;
      byPath.set(n.path, n);
      if (n.children) prep(n.children, n, depth + 1);
    });
  })(MENU, null, 1);
  const ancestors = (n) => { const a = []; while (n) { a.unshift(n); n = n.parent; } return a; };

  /* ---------- Ausstellungsseiten (Ziel der Bildkacheln/Streifen) ---------- */
  const EXHIBITIONS = [
    { slug: "hidden-on-tape", title: "Hidden on Tape", sub: "Frühe Videokunst in Europa", date: "bis 30. Mai 2027", img: "hidden-on-tape.jpg" },
    { slug: "the-story-that-never-ends", title: "The Story That Never Ends", sub: "Kinetische Kleider in Bewegung", date: "bis 21. Mai 2027", img: "story-that-never-ends.jpg" },
    { slug: "der-fernseher-als-galerie", title: "Der Fernseher als Galerie", sub: "Fernsehen als Ausstellungsraum", date: "bis 10. Januar 2027", img: "fernseher-als-galerie.jpg" },
    { slug: "silver-egg", title: "Silver Egg", sub: "Die Sinnlichkeit der Medienkunst", date: "bis 21. Feb. 2027", img: "silver-egg.jpg" },
    { slug: "chain-reaction", title: "Chain Reaction", sub: "Ein Parcours über Ursache und Wirkung", date: "bis 18. Apr. 2027", img: "chain-reaction.jpg" },
  ];
  const exParent = byPath.get("/programm/ausstellungen");
  EXHIBITIONS.forEach((e) => {
    const n = {
      label: e.title, title: e.title, parent: exParent,
      path: "/programm/ausstellungen/" + e.slug,
      imgSrc: "Bilder/" + e.img,
      lead: `${e.sub}. Die Ausstellung läuft ${e.date}.`,
      body: [
        `„${e.title}“ ist eine Platzhalterseite für die Ausstellung. Hier stehen später eine Einführung, Hintergründe zu den Werken und den beteiligten Künstler*innen sowie Hinweise zum Begleitprogramm.`,
        "Der Text wird von der Redaktion ergänzt. Bilder, Termine für Führungen und Veranstaltungen zur Ausstellung können je nach Bedarf hinzukommen.",
      ],
      facts: [["Laufzeit", e.date.replace(/^bis /, "bis ")], ["Eintritt", "im Museumsticket enthalten"], ["Führungen", "Sa – So, 15 Uhr"]],
    };
    byPath.set(n.path, n);
  });

  /* ---------- DOM ---------- */
  const root = document.documentElement;
  const toggle = document.querySelector(".menu-toggle");
  const levels = document.getElementById("levels");
  const page = document.getElementById("page");

  const CHEVRON = '<svg viewBox="0 0 18 32" aria-hidden="true"><path d="M3 3l12 13L3 29"/></svg>';
  const ARROW = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M20 11H3M10 3.5 2.5 11l7.5 7.5"/></svg>';
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const label = (n) => esc(n.label).replace(/­/g, "&shy;");

  /* ---------- Menü ---------- */
  let stack = [];

  function renderLevel(mode) { // mode: "open" | "forward" | "back"
    const node = stack[stack.length - 1];
    const items = node ? node.children : MENU;
    const level = document.createElement("div");
    level.className = `level level--${Math.min(stack.length + 1, 3)} is-${mode}`;

    let i = 0;
    let html = "";
    if (node) {
      html += `<button class="back anim" style="--i:${i++}" type="button">${ARROW}<span>zurück</span></button>`;
      html += JOINED
        ? `<h2 class="anim${node.ph ? " ph" : ""}" style="--i:${i++}">${label(node)}</h2>`
        : `<h2 class="anim${node.ph ? " ph" : ""}" style="--i:${i++}"><a href="#${node.path}">${label(node)}</a></h2>`;
    }
    html += "<ul>";
    if (JOINED && node) {
      html += `<li class="row anim" style="--i:${i++}"><a class="row__link" href="#${node.path}"><span>Übersicht</span></a></li>`;
    }
    items.forEach((it, k) => {
      if (JOINED && it.children) {
        html += `<li class="row anim${it.ph ? " ph" : ""}" style="--i:${i++}">`
          + `<button class="row__open" type="button" data-k="${k}" aria-label="Untermenü ${esc(it.title)} öffnen"><span>${label(it)}</span>${CHEVRON}</button>`
          + "</li>";
        return;
      }
      html += `<li class="row anim${it.ph ? " ph" : ""}" style="--i:${i++}">`
        + `<a class="row__link" href="#${it.path}"><span>${label(it)}</span></a>`
        + (it.children
          ? `<button class="row__expand" type="button" data-k="${k}" aria-label="Untermenü ${esc(it.title)} öffnen">${CHEVRON}</button>`
          : "")
        + "</li>";
    });
    html += "</ul>";
    level.innerHTML = html;

    level.querySelector(".back")?.addEventListener("click", () => { stack.pop(); renderLevel("back"); });
    level.querySelectorAll(".row__expand, .row__open").forEach((b) => b.addEventListener("click", () => {
      stack.push(items[+b.dataset.k]);
      renderLevel("forward");
    }));
    level.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => close(false)));

    levels.replaceChildren(level);
    if (mode !== "open") (level.querySelector(".back") || level.querySelector("a"))?.focus({ preventScroll: true });
  }

  function open() {
    menuReverse.cancel(); root.classList.remove("is-closing");
    stack = []; // immer im Startzustand öffnen (oberste Ebene), kein zuvor geöffneter Pfad
    renderLevel("open");
    root.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Menü schließen");
    setTimeout(() => levels.querySelector("a, button")?.focus({ preventScroll: true }), 350);
  }

  function close(focusToggle = true) {
    if (!root.classList.contains("is-open") || menuReverse.isClosing()) return;
    menuReverse.close(root, document.getElementById("menu")); // Abbau = Aufbau rückwärts
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Menü öffnen");
    if (focusToggle) toggle.focus();
  }

  toggle.addEventListener("click", () => (root.classList.contains("is-open") && !menuReverse.isClosing() ? close() : open()));

  // Klick auf eine Ausstellung (Kachel/Streifen) im Menü: Menü schließen, Seite öffnen
  document.getElementById("menu").addEventListener("click", (e) => {
    if (e.target.closest(".tile__link, .panel__link")) close(false);
  });

  // Logo → Startseite des Klickdummys (Heldenbild), nicht die Auswahlseite
  document.querySelector(".logo").addEventListener("click", (e) => {
    e.preventDefault();
    if (root.classList.contains("is-open")) close(false);
    if (location.hash) history.pushState(null, "", location.pathname);
    renderPage();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !root.classList.contains("is-open")) return;
    if (stack.length) { stack.pop(); renderLevel("back"); } else close();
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
        <img class="page__img" src="${n.imgSrc || `Bilder/collage-${n.img}.jpg`}" alt="">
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
