/* Schließen eines Menüs = Aufbau rückwärts (für alle drei Klickdummys)
   - Jede Aufbau-Animation im Menü (Einträge, Kacheln, Streifen, Trennlinien) läuft
     exakt rückwärts – mit umgekehrter Staffelung und gespiegelter Kurve.
   - Der Hintergrund (Slide bzw. Abdunkeln) startet so, dass er genau dann fertig ist,
     wann er beim Öffnen begonnen hat – also gespiegelt auf derselben Zeitachse.
   Ablauf: menuReverse.close(root, menuEl, done) · menuReverse.cancel() beim erneuten Öffnen */
window.menuReverse = (() => {
  let copies = [], timers = [];

  function cancel() {
    timers.forEach(clearTimeout); timers = [];
    copies.forEach((a) => a.cancel()); copies = [];
  }

  function close(root, menuEl, done) {
    cancel();
    const anims = menuEl.getAnimations({ subtree: true }).filter((a) => a.animationName);
    const info = anims.map((a) => {
      const t = a.effect.getComputedTiming();
      return { a, delay: t.delay, dur: t.duration, end: t.delay + t.activeDuration, now: a.currentTime ?? 0 };
    });
    const tMax = Math.max(0, ...info.map((x) => x.end));
    // Kopie jeder Animation als Skript-Animation (bleibt bestehen, auch wenn die Klasse wegfällt)
    // endDelay gleicht alle auf dasselbe Ende (tMax) an → beim Rückwärtslaufen kehrt sich die Staffelung um
    info.forEach(({ a, delay, dur, end, now }) => {
      const copy = a.effect.target.animate(a.effect.getKeyframes(), {
        duration: dur, delay, endDelay: tMax - end, fill: "both", pseudoElement: a.effect.pseudoElement || undefined,
      });
      copy.currentTime = a.playState === "finished" ? tMax : Math.min(now, tMax);
      copy.reverse();
      copies.push(copy);
    });
    // Hintergrund: Dauer der Einblendung lesen, rückwärts so starten, dass er bei tMax endet
    const slide = parseFloat(getComputedStyle(menuEl).transitionDuration) * 1000 || 0;
    const start = Math.max(0, tMax - slide);
    const total = Math.max(tMax, slide);
    root.classList.add("is-closing");
    timers.push(setTimeout(() => { root.classList.remove("is-open"); done && done(); }, start));
    timers.push(setTimeout(() => { root.classList.remove("is-closing"); copies.forEach((a) => a.cancel()); copies = []; }, total + 50));
  }

  return { close, cancel, isClosing: () => document.documentElement.classList.contains("is-closing") };
})();
