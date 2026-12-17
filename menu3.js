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

  // ---- Schriftfarbe auf den Verläufen: schwarz oder weiß, je nach Kontrast ----
  // Der Verlauf wird wie im CSS berechnet (linear-gradient … in oklch). Für jedes Element
  // (Nummer, senkrechter Titel, Plus) wird der Bereich des Verlaufs unter ihm abgetastet und
  // die Farbe gewählt, deren schlechtester WCAG-Kontrast in diesem Bereich höher ist.
  const hex = (h) => { h = h.trim().replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join("");
    return [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16) / 255); };
  const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const toOklch = (rgb) => {
    const [r, g, b] = rgb.map(toLin);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return [L, Math.hypot(A, B), Math.atan2(B, A)];
  };
  const luminanceOf = ([L, C, H]) => {
    const A = C * Math.cos(H), B = C * Math.sin(H);
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const clip = (v) => Math.min(1, Math.max(0, v));
    const r = clip(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
    const g = clip(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
    const b = clip(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const mix = (a, b, t) => {
    let dh = b[2] - a[2];
    if (dh > Math.PI) dh -= 2 * Math.PI; else if (dh < -Math.PI) dh += 2 * Math.PI; // kürzerer Farbton-Weg
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + dh * t];
  };
  // direkte Mischung (oklab) für Verläufe, die nur zwischen den zwei Farben liegen sollen
  const mixLab = (a, b, t) => {
    const ab = (c) => [c[0], c[1] * Math.cos(c[2]), c[1] * Math.sin(c[2])];
    const [x, y] = [ab(a), ab(b)];
    const L = x[0] + (y[0] - x[0]) * t, A = x[1] + (y[1] - x[1]) * t, B = x[2] + (y[2] - x[2]) * t;
    return [L, Math.hypot(A, B), Math.atan2(B, A)];
  };
  const contrast = (y1, y2) => (Math.max(y1, y2) + 0.05) / (Math.min(y1, y2) + 0.05);

  const pickColors = () => {
    panels.forEach((panel) => {
      const css = getComputedStyle(panel);
      const c1 = toOklch(hex(css.getPropertyValue("--c1"))), c2 = toOklch(hex(css.getPropertyValue("--c2")));
      const strip = panel.querySelector(".panel__strip").getBoundingClientRect();
      // Fallback-Bereiche (Anteil der Streifenhöhe), falls der Streifen gerade nicht gemessen werden kann
      const ranges = { num: [0.02, 0.09], fg: [0.5, 0.97], plus: [0.94, 0.97] };
      if (strip.height > 0) {
        const span = (sel) => { const r = panel.querySelector(sel).getBoundingClientRect();
          return [(r.top - strip.top) / strip.height, (r.bottom - strip.top) / strip.height]; };
        ranges.num = span(".panel__num"); ranges.fg = span(".panel__vert"); ranges.plus = span(".panel__plus");
      }
      for (const [name, [t0, t1]] of Object.entries(ranges)) {
        let minW = Infinity, minB = Infinity;
        for (let k = 0; k <= 24; k++) {
          const t = Math.min(1, Math.max(0, t0 + ((t1 - t0) * k) / 24));
          const y = luminanceOf((panel.classList.contains("panel--mix") ? mixLab : mix)(c1, c2, t));
          minW = Math.min(minW, contrast(1, y)); minB = Math.min(minB, contrast(0, y));
        }
        panel.style.setProperty("--" + name, minB > minW ? "#000" : "#fff");
        panel.dataset["contrast" + name[0].toUpperCase() + name.slice(1)] =
          `weiß ${minW.toFixed(2)} / schwarz ${minB.toFixed(2)}`;
      }
    });
  };
  pickColors();
  addEventListener("resize", pickColors);
})();
