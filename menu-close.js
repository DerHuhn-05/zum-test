/* Schließen eines Menüs = Aufbau rückwärts (für alle drei Klickdummys)
   1. Jede Aufbau-Animation im Menü (Einträge, Kacheln, Streifen, Trennlinien) läuft
      rückwärts – umgekehrte Staffelung, gespiegelte Kurve, deutlich schneller als beim Öffnen.
   2. Erst wenn alle Inhalte weg sind, folgt nach einer kurzen Pause der Hintergrund
      (Slide bzw. Aufhellen) – er räumt also als Letztes ab.
   Ablauf: menuReverse.close(root, menuEl) · menuReverse.cancel() beim erneuten Öffnen */
window.menuReverse = (() => {
  const RATE = 3;    // Abbau der Inhalte 3× so schnell wie der Aufbau
  const GAP = 20;    // ms Pause zwischen „Inhalte weg“ und Start des Hintergrunds
  let copies = [], timers = [];

  function cancel() {
    timers.forEach(clearTimeout); timers = [];
    copies.forEach((a) => a.cancel()); copies = [];
  }

  function close(root, menuEl) {
    cancel();
    const anims = menuEl.getAnimations({ subtree: true }).filter((a) => a.animationName);
    const info = anims.map((a) => {
      const t = a.effect.getComputedTiming();
      return { a, delay: t.delay, dur: t.duration, end: t.delay + t.activeDuration };
    });
    const tMax = Math.max(0, ...info.map((x) => x.end));
    const firstStart = info.length ? Math.min(...info.map((x) => x.delay)) : 0;
    let from = 0;
    // Kopie jeder Animation als Skript-Animation (bleibt bestehen, auch wenn die Klasse wegfällt).
    // endDelay gleicht alle auf dasselbe Ende (tMax) an → rückwärts kehrt sich die Staffelung um.
    info.forEach(({ a, delay, dur, end }) => {
      const copy = a.effect.target.animate(a.effect.getKeyframes(), {
        duration: dur, delay, endDelay: tMax - end, fill: "both", pseudoElement: a.effect.pseudoElement || undefined,
      });
      const at = a.playState === "finished" ? tMax : Math.min(a.currentTime ?? 0, tMax);
      from = Math.max(from, at);
      copy.currentTime = at;
      copy.playbackRate = -RATE;
      copy.play();
      copies.push(copy);
    });
    // Hintergrund erst, wenn die Inhalte vollständig verschwunden sind
    const contentOut = Math.max(0, from - firstStart) / RATE;
    const start = info.length ? contentOut + GAP : 0;
    const slide = parseFloat(getComputedStyle(root).getPropertyValue("--close")) * 1000 || 0; // Dauer Hintergrund beim Schließen
    root.classList.add("is-closing");
    timers.push(setTimeout(() => root.classList.remove("is-open"), start));
    timers.push(setTimeout(() => {
      root.classList.remove("is-closing");
      copies.forEach((a) => a.cancel()); copies = [];
    }, start + slide + 50));
  }

  return { close, cancel, isClosing: () => document.documentElement.classList.contains("is-closing") };
})();
