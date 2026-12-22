// Dźwięk: nagrania zwierząt (GLOSY) oraz kalimba i bębny, które liczy przeglądarka.
const Dzwiek = (() => {
  let ctx, master, muzykaGain, bufory = {}, glosTeraz = null, zegar = null, krok = 0, nast = 0;
  const wl = { efekty: true, muzyka: false };

  function start() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const komp = ctx.createDynamicsCompressor();
      komp.connect(ctx.destination);
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(komp);
      muzykaGain = ctx.createGain(); muzykaGain.gain.value = 0.32; muzykaGain.connect(komp);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function bufor(nazwa) {
    if (!bufory[nazwa]) {
      const bin = atob(GLOSY[nazwa]), u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      bufory[nazwa] = new Promise((ok, zle) => ctx.decodeAudioData(u.buffer, ok, zle));
    }
    return bufory[nazwa];
  }

  // Głos zwierzęcia. o: { sila 0-1, pan -1..1, czas w sekundach }
  async function glos(nazwa, o = {}) {
    if (!wl.efekty || !GLOSY[nazwa] || !start()) return;
    const zeton = glosTeraz = { stop() {} };
    let b;
    try { b = await bufor(nazwa); } catch { return; }
    if (glosTeraz !== zeton) return; // w tym czasie zaczął się inny głos
    const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime;
    const sila = Math.max(0.0001, o.sila ?? 0.8), czas = Math.min(o.czas ?? b.duration, b.duration);
    src.buffer = b;
    g.gain.setValueAtTime(sila, t);
    g.gain.setValueAtTime(sila, t + Math.max(0, czas - 0.4));
    g.gain.linearRampToValueAtTime(0.0001, t + czas);
    src.connect(g);
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan || 0));
      g.connect(p); p.connect(master);
    } else g.connect(master);
    src.start(t); src.stop(t + czas + 0.02);
    zeton.stop = () => { try { g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); src.stop(ctx.currentTime + 0.3); } catch {} };
  }
  function cisza() { if (glosTeraz) glosTeraz.stop(); glosTeraz = null; }

  function kalimba(f, t, sila = 0.35, cel = master) {
    [[1, 1, 1.3], [2.0, 0.18, 0.5], [5.4, 0.12, 0.12]].forEach(([m, a, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f * m;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(sila * a, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(cel); o.start(t); o.stop(t + d + 0.02);
    });
  }
  function beben(t, f = 95, sila = 0.7, cel = master) {
    const o = ctx.createOscillator(), g = ctx.createGain(), d = f > 150 ? 0.14 : 0.32;
    o.frequency.setValueAtTime(f * 1.9, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
    g.gain.setValueAtTime(sila, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(cel); o.start(t); o.stop(t + d + 0.02);
  }
  let szum;
  function grzechotka(t, sila = 0.1, cel = master) {
    if (!szum) {
      szum = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
      const d = szum.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    }
    const s = ctx.createBufferSource(), h = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = szum; h.type = 'highpass'; h.frequency.value = 6000; g.gain.value = sila;
    s.connect(h); h.connect(g); g.connect(cel); s.start(t);
  }

  const SKALA = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];
  const jesli = (fn) => (...a) => { if (wl.efekty && start()) fn(...a); };
  // Im dłuższa seria dobrych odpowiedzi, tym wyżej gra kalimba.
  const dobrze = jesli((seria = 0) => {
    const b = Math.min(seria, 6), t = ctx.currentTime + 0.01;
    [0, 2, 4].forEach((k, i) => kalimba(SKALA[Math.min(10, b + k)], t + i * 0.085));
    beben(t, 180, 0.35);
  });
  const zle = jesli(() => { const t = ctx.currentTime; beben(t, 70, 0.8); beben(t + 0.14, 60, 0.6); });
  const klik = jesli(() => beben(ctx.currentTime, 210, 0.25));
  const puls = jesli((mocno) => { const t = ctx.currentTime; beben(t, mocno ? 85 : 72, mocno ? 0.75 : 0.5); beben(t + 0.13, 190, 0.18); });
  const fanfara = jesli(() => {
    const t = ctx.currentTime + 0.05;
    [0, 2, 4, 5, 7, 9, 10].forEach((k, i) => { kalimba(SKALA[k], t + i * 0.11, 0.4); beben(t + i * 0.11, i % 3 ? 190 : 90, 0.4); });
  });

  // Muzyka: rytm 12/8, dwa głosy kalimby, które przesuwają się względem siebie.
  const GORA = [7, -1, 5, 6, -1, 4, 5, -1, 3, 4, -1, 2, 7, -1, 8, 6, -1, 4, 5, -1, 6, 4, -1, 2];
  const DOL = [0, -1, -1, 2, -1, -1, 3, -1, -1, 1, -1, -1];
  const DZEMBE = [2, 0, 1, 0, 1, 1, 2, 0, 1, 1, 0, 1];
  function planuj() {
    while (nast < ctx.currentTime + 0.25) {
      const i = krok % 12, fraza = Math.floor(krok / 48) % 4;
      const g = GORA[(krok + fraza * 3) % 24];
      if (g >= 0 && fraza !== 3) kalimba(SKALA[g], nast, 0.32, muzykaGain);
      if (DOL[i] >= 0) kalimba(SKALA[DOL[i]] / 2, nast, 0.5, muzykaGain);
      if (DZEMBE[i] && fraza > 0) beben(nast, DZEMBE[i] === 2 ? 80 : 200, DZEMBE[i] === 2 ? 0.7 : 0.2, muzykaGain);
      grzechotka(nast, i % 3 === 0 ? 0.13 : 0.05, muzykaGain);
      nast += 0.158; krok++;
    }
  }
  function muzyka() {
    const gra = wl.muzyka && !document.hidden;
    if (gra && !zegar && start()) { nast = ctx.currentTime + 0.1; zegar = setInterval(planuj, 90); }
    if (!gra && zegar) { clearInterval(zegar); zegar = null; }
  }
  document.addEventListener('visibilitychange', () => { muzyka(); if (document.hidden) cisza(); });
  // Przeglądarka pozwala na dźwięk dopiero po pierwszym dotknięciu strony.
  addEventListener('pointerdown', () => { if (wl.efekty || wl.muzyka) start(); muzyka(); }, true);

  return {
    glos, cisza, dobrze, zle, klik, puls, fanfara,
    ustaw(k, v) { wl[k] = v; if (k === 'efekty' && !v) cisza(); if (k === 'muzyka') muzyka(); },
    stan: wl,
  };
})();
