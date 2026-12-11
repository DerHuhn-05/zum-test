// Menü 3: Hover (oder Fokus) auf einen Streifen zieht ihn auf und zeigt das Bild.
// Der zuletzt bewusst gehoverte Streifen bleibt offen:
// - kurze Verweilzeit, damit beim Wegbewegen der Maus über andere Streifen nichts umspringt
// - Auswahl bleibt beim Schließen/Öffnen des Menüs und beim Seitenwechsel erhalten
// Ein Klick auf den Streifen führt zur Ausstellungsseite (Link liegt über dem ganzen Streifen).
(() => {
  const panels = [...document.querySelectorAll(".acc .panel")];
  const KEY = "menu3-active";
  const DWELL = 160; // ms

  const activate = (i) => {
    panels.forEach((p, k) => p.classList.toggle("is-active", k === i));
    try { sessionStorage.setItem(KEY, i); } catch (e) {}
  };

  const saved = +(sessionStorage.getItem(KEY) ?? 0);
  if (panels[saved]) activate(saved);

  let timer;
  panels.forEach((panel, i) => {
    panel.addEventListener("mouseenter", () => {
      clearTimeout(timer);
      timer = setTimeout(() => activate(i), DWELL);
    });
    panel.addEventListener("mouseleave", () => clearTimeout(timer));
    panel.addEventListener("focusin", () => activate(i)); // Tastatur: Link im Streifen bekommt Fokus
  });
})();
