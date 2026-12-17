/* Header beim Scrollen
   - Eine helle Kopie des Headers (weiß, schwarze Schrift) liegt darüber und wird
     wie eine Maske von oben nach unten aufgezogen (--p: 0 → 1).
   - Der lange Logo-Schriftzug bleibt stehen und löst sich auf (--q: 1 → 0).
   - Beim Öffnen des Menüs zieht sich die Maske weich zurück (Farbwechsel). */
(() => {
  const root = document.documentElement;
  const dark = document.querySelector(".header");
  if (!dark) return;

  // Helle Kopie: nur Optik, Klicks gehen an den Header darunter
  const light = dark.cloneNode(true);
  light.classList.add("header--light");
  light.setAttribute("aria-hidden", "true");
  light.inert = true;
  light.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  dark.after(light);

  // Hover-Zustände auf die helle Kopie spiegeln (sonst wäre das Unterstreichen unter der Maske unsichtbar)
  const dEls = dark.querySelectorAll("a, button");
  const lEls = light.querySelectorAll("a, button");
  dEls.forEach((el, i) => {
    el.addEventListener("mouseenter", () => lEls[i]?.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => lEls[i]?.classList.remove("is-hover"));
  });

  // Scrollfortschritt
  const MASK = 140;   // px Scrollweg, bis der weiße Header ganz da ist
  const FADE = 30;    // px Scrollweg, bis der lange Schriftzug weg ist (direkt, ohne Nachlauf)
  const clamp = (v) => Math.min(1, Math.max(0, v));
  let ticking = false;
  function update() {
    ticking = false;
    const y = window.scrollY;
    const p = clamp(y / MASK);
    root.style.setProperty("--p", (1 - Math.pow(1 - p, 2)).toFixed(4)); // ease-out
    root.style.setProperty("--q", (1 - clamp(y / FADE)).toFixed(4));
    root.classList.toggle("is-scrolled", p >= 1);
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("hashchange", () => requestAnimationFrame(update));
  update();

  // Weicher Übergang nur beim Öffnen/Schließen des Menüs (nicht beim Scrollen)
  let wasOpen = root.classList.contains("is-open");
  let timer;
  new MutationObserver(() => {
    const open = root.classList.contains("is-open");
    if (open === wasOpen) return;
    wasOpen = open;
    root.classList.add("hdr-anim");
    clearTimeout(timer);
    timer = setTimeout(() => root.classList.remove("hdr-anim"), 800);
  }).observe(root, { attributes: true, attributeFilter: ["class"] });
})();

// Hero-Video: bei „Bewegung reduzieren“ (Systemeinstellung) angehalten auf dem ersten Bild
(() => {
  const v = document.querySelector("video.hero__img");
  if (v && matchMedia("(prefers-reduced-motion: reduce)").matches) { v.removeAttribute("autoplay"); v.pause(); }
})();
