// Menü 3: Hover (oder Fokus) auf einen Streifen zieht ihn auf und zeigt das Bild.
// Die Ausstellungen sind bewusst nicht klickbar.
document.querySelectorAll(".acc .panel").forEach((panel, _, all) => {
  const activate = () => all.forEach((p) => p.classList.toggle("is-active", p === panel));
  panel.addEventListener("mouseenter", activate);
  panel.addEventListener("focus", activate);
});
