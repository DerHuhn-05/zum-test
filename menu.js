(() => {
  // Menüstruktur. Einträge ohne "children" sind normale Links.
  // Unterpunkte von Programm, Research und ZKM sind Platzhalter.
  const MENU = [
    { label: "Besuch", children: [
      { label: "Übersicht" },
      { label: "Öffnungszeiten", children: [
        { label: "Regelzeiten" },
        { label: "Sonderöffnungs­zeiten" },
      ]},
      { label: "Anfahrt und Parken" },
      { label: "Eintrittspreise" },
      { label: "Vor Ort" },
      { label: "Barrierefrei" },
    ]},
    { label: "Programm", children: [
      { label: "Ausstellungen" },
      { label: "Veranstaltungen" },
      { label: "Kalender" },
    ]},
    { label: "Research", children: [
      { label: "Projekte" },
      { label: "Archive" },
      { label: "Publikationen" },
    ]},
    { label: "ZKM", children: [
      { label: "Über uns" },
      { label: "Team" },
      { label: "Kontakt" },
    ]},
  ];

  const root = document.documentElement;
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("menu");
  const levels = document.getElementById("levels");

  const CHEVRON = '<svg viewBox="0 0 18 32" aria-hidden="true"><path d="M3 3l12 13L3 29"/></svg>';
  const ARROW = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M20 11H3M10 3.5 2.5 11l7.5 7.5"/></svg>';

  let stack = []; // Pfad der geöffneten Knoten

  function render(direction) {
    const depth = stack.length + 1;
    const node = stack[stack.length - 1];
    const items = node ? node.children : MENU;

    const level = document.createElement("div");
    level.className = `level level--${Math.min(depth, 3)}`;

    let html = "";
    if (node) {
      html += `<button class="back" type="button">${ARROW}<span>zurück</span></button>`;
      html += `<h2>${node.label}</h2>`;
    }
    html += "<ul>";
    items.forEach((it, i) => {
      html += it.children
        ? `<li><button class="item" type="button" data-i="${i}"><span class="item__label">${it.label}</span>${CHEVRON}</button></li>`
        : `<li><a class="item" href="#"><span class="item__label">${it.label}</span>${CHEVRON}</a></li>`;
    });
    html += "</ul>";
    level.innerHTML = html;

    level.querySelector(".back")?.addEventListener("click", () => {
      stack.pop();
      render("back");
    });
    level.querySelectorAll("button.item").forEach((btn) =>
      btn.addEventListener("click", () => {
        stack.push(items[+btn.dataset.i]);
        render("forward");
      })
    );

    const old = levels.firstElementChild;
    if (direction) level.classList.add(direction === "back" ? "enter-from-left" : "enter-from-right");
    levels.appendChild(level);
    if (old) old.remove();
    if (direction) requestAnimationFrame(() => requestAnimationFrame(() =>
      level.classList.remove("enter-from-left", "enter-from-right")));

    (level.querySelector(".back") || level.querySelector(".item"))?.focus({ preventScroll: true });
  }

  function open() {
    stack = [];
    render();
    menu.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("is-open")));
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Menü schließen");
  }

  function close() {
    root.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Menü öffnen");
    setTimeout(() => { if (!root.classList.contains("is-open")) menu.hidden = true; }, 300);
    toggle.focus();
  }

  toggle.addEventListener("click", () => (root.classList.contains("is-open") ? close() : open()));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !root.classList.contains("is-open")) return;
    if (stack.length) { stack.pop(); render("back"); } else close();
  });
})();
