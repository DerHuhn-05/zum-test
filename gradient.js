/* Farbverläufe aus Bildern (Menü 3)
   1. Bild verkleinert abtasten, Farbtöne nach Sättigung gewichtet zählen
      (Grau, Schwarz und Weiß zählen kaum → keine Matschfarben).
   2. Stärkster Farbton = Hauptfarbe.
   3. Zweite Farbe: der stärkste weitere Farbton in harmonischem Abstand (25–75°).
      Gibt das Bild keinen her, wird die Hauptfarbe um 40° Richtung des
      stärkeren Nachbarn gedreht → immer stimmige, benachbarte Töne.
   4. Beide Töne mit sehr hoher Sättigung ausgeben.
   Läuft die Seite als Datei (file://), verbietet der Browser das Auslesen der Pixel;
   dann bleiben die vorab mit derselben Methode berechneten Farben aus dem HTML stehen. */
window.gradientFromImage = (img) => {
  const W = 64, H = 40;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, W, H);
  const data = ctx.getImageData(0, 0, W, H).data; // wirft bei file:// einen SecurityError

  const BINS = 36; // 10° pro Fach
  const hist = new Float64Array(BINS);
  const hx = new Float64Array(BINS), hy = new Float64Array(BINS);
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    if (max < 0.2 || d < 0.04) continue; // fast schwarz oder grau
    const s = d / max;
    let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    const w = s * max * max; // helle, farbige Pixel zählen viel mehr als dunkle oder graue
    const k = Math.floor(h / 10) % BINS;
    hist[k] += w;
    hx[k] += Math.cos(h * Math.PI / 180) * w;
    hy[k] += Math.sin(h * Math.PI / 180) * w;
  }
  // kreisförmig glätten
  const sm = hist.map((_, k) => hist[(k + BINS - 1) % BINS] * 0.5 + hist[k] + hist[(k + 1) % BINS] * 0.5);
  const hueOf = (k) => { // gewichteter Mittelwert im Fach und den Nachbarn
    let x = 0, y = 0;
    for (const j of [k - 1, k, k + 1]) { const m = (j + BINS) % BINS; x += hx[m]; y += hy[m]; }
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  };
  const dist = (a, b) => { const x = Math.abs(a - b) % 360; return x > 180 ? 360 - x : x; };

  let p = 0;
  sm.forEach((v, k) => { if (v > sm[p]) p = k; });
  const h1 = hueOf(p);

  let s = -1;
  sm.forEach((v, k) => {
    const dd = dist(k * 10 + 5, h1);
    if (dd >= 25 && dd <= 75 && v >= sm[p] * 0.12 && (s < 0 || v > sm[s])) s = k;
  });
  let h2;
  if (s >= 0) h2 = hueOf(s);
  else {
    const left = sm[(p + BINS - 2) % BINS] + sm[(p + BINS - 3) % BINS];
    const right = sm[(p + 2) % BINS] + sm[(p + 3) % BINS];
    h2 = (h1 + (right >= left ? 40 : -40) + 360) % 360;
  }

  // sehr hohe Sättigung; Gelb/Grün etwas dunkler, damit weiße Schrift lesbar bleibt
  const light = (h) => (h > 40 && h < 170 ? 42 : 52);
  const hsl = (h) => `hsl(${Math.round(h)} 100% ${light(h)}%)`;
  return { c1: hsl(h2), c2: hsl(h1) }; // oben Nebenfarbe, unten Hauptfarbe
};

document.querySelectorAll(".acc .panel").forEach((panel) => {
  const img = panel.querySelector(".panel__media img");
  const apply = () => {
    try {
      const { c1, c2 } = window.gradientFromImage(img);
      panel.style.setProperty("--c1", c1);
      panel.style.setProperty("--c2", c2);
    } catch (e) { /* file:// → vorab berechnete Farben bleiben */ }
  };
  if (img.complete && img.naturalWidth) apply(); else img.addEventListener("load", apply, { once: true });
});
