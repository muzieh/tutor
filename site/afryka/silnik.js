// Wspólne części: zapis wyników w przeglądarce, wzory tkanin, mapa z przybliżaniem.
const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const KODY = Object.keys(KRAJE);
const nazwa = (k) => (k === 'EH' ? 'Sahara Zachodnia' : KRAJE[k].n);
// Sahara Zachodnia (EH) to terytorium sporne: jest na mapie, ale nie w ćwiczeniach.
const sasiedzi = (k) => MAPA[k].n.filter((x) => x !== 'EH');
const los = (n) => Math.floor(Math.random() * n);
const tasuj = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = los(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const poPolsku = (a, b) => a.localeCompare(b, 'pl');
const odmiana = (n, jeden, dwa, piec) => (n === 1 ? jeden : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? dwa : piec);
const MALO_RUCHU = matchMedia('(prefers-reduced-motion: reduce)').matches;

function sylwetka(z, wPrawo = true, klasa = '') {
  const s = SYLWETKI[z];
  return `<svg class="syl ${klasa}" viewBox="${s.v}" aria-hidden="true"${!!s.f === wPrawo ? ' style="transform:scaleX(-1)"' : ''}>${s.s}</svg>`;
}

/* ---------- Zapis ---------- */
const Zapis = (() => {
  const KLUCZ = 'afryka.v1';
  const pusty = () => ({ kraje: {}, rekordy: {}, stado: [], gier: 0, bledy: 0, wyspy: [], ustaw: { efekty: true, muzyka: false }, region: 'ALL', ile: 10 });
  let d = pusty();
  try { d = Object.assign(pusty(), JSON.parse(localStorage.getItem(KLUCZ) || '{}')); } catch {}
  // Druga karta mogła zapisać nowsze wyniki. Bierzemy je, żeby ich nie nadpisać. Ustawienia dźwięku każda karta ma swoje.
  const odswiez = () => { try { const n = JSON.parse(localStorage.getItem(KLUCZ) || '{}'); Object.assign(d, pusty(), n, { ustaw: d.ustaw }); } catch {} };
  addEventListener('storage', (e) => { if (e.key === KLUCZ || e.key === null) odswiez(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) odswiez(); });
  const zapisz = () => { try { localStorage.setItem(KLUCZ, JSON.stringify(d)); } catch {} };
  const poziom = (k) => d.kraje[k]?.p || 0;
  return {
    d, zapisz, poziom,
    // p: 0-4. Od 1 kraj ma jasny wzór na tkaninie, od 3 pełny.
    odpowiedz(k, dobrze) {
      const x = d.kraje[k] || (d.kraje[k] = { p: 0, ok: 0, zle: 0 });
      if (dobrze) { x.ok++; x.p = Math.min(4, x.p + 1); } else { x.zle++; x.p = Math.max(0, x.p - 1); }
      zapisz();
    },
    wszyte: () => KODY.filter((k) => poziom(k) >= 1).length,
    opanowane: () => KODY.filter((k) => poziom(k) >= 3).length,
    // Zwraca true, gdy wynik jest nowym rekordem.
    rekord(gra, region, wynik, tekst) {
      const k = gra + '|' + region, stary = d.rekordy[k];
      const nowy = wynik > 0 && (!stary || wynik > stary.w);
      if (nowy) { d.rekordy[k] = { w: wynik, t: tekst, d: new Date().toLocaleDateString('pl-PL') }; zapisz(); }
      return nowy;
    },
    wyczysc() { const u = d.ustaw; for (const k in d) delete d[k]; Object.assign(d, pusty(), { ustaw: u }); zapisz(); },
  };
})();

// Losuje kraje bez powtórzeń. Słabo znane kraje trafiają się częściej.
function wylosuj(pula, ile) {
  return pula
    .map((k) => [k, Math.pow(Math.random(), 1 / (5 - Zapis.poziom(k) + Math.min(3, Zapis.d.kraje[k]?.zle || 0) * 0.5))])
    .sort((a, b) => b[1] - a[1]).slice(0, ile).map((x) => x[0]);
}
const pulaRegionu = (r) => KODY.filter((k) => r === 'ALL' || KRAJE[k].r === r);

/* ---------- Geografia ---------- */
const odl = (a, b) => Math.hypot(MAPA[a].c[0] - MAPA[b].c[0], MAPA[a].c[1] - MAPA[b].c[1]);
const KM_NA_JEDNOSTKE = 6371 / 780;
function kierunek(z, d) {
  const dx = MAPA[d].c[0] - MAPA[z].c[0], dy = MAPA[d].c[1] - MAPA[z].c[1];
  const i = Math.round(Math.atan2(dx, -dy) / (Math.PI / 4) + 8) % 8;
  return ['północ', 'północny wschód', 'wschód', 'południowy wschód', 'południe', 'południowy zachód', 'zachód', 'północny zachód'][i];
}
// Najkrótsza trasa przez granice (przeszukiwanie wszerz).
function trasa(a, b) {
  const skad = { [a]: null }, kol = [a];
  while (kol.length) {
    const k = kol.shift();
    if (k === b) { const t = []; for (let x = b; x; x = skad[x]) t.unshift(x); return t; }
    for (const n of sasiedzi(k)) if (!(n in skad)) { skad[n] = k; kol.push(n); }
  }
  return null;
}

/* ---------- Wzory tkanin ---------- */
// Każdy wzór: kafelek 24x24. Inspiracje: kente, bogolan, adire, malowidła Ndebele.
const WZORY = [
  ['#f7b21b', '<path d="M0 6h24M0 18h24" stroke="#c4321f" stroke-width="5"/><path d="M0 12h24" stroke="#0c6b49" stroke-width="3" stroke-dasharray="6 6"/>'],
  ['#e2432a', '<path d="M0 12L12 0L24 12L12 24z" fill="#f7b21b"/><path d="M8 12L12 8L16 12L12 16z" fill="#1d1430"/>'],
  ['#0f8a5f', '<path d="M0 8l6-6 6 6 6-6 6 6M0 20l6-6 6 6 6-6 6 6" fill="none" stroke="#f4ead2" stroke-width="3"/>'],
  ['#d9357c', '<circle cx="12" cy="12" r="8" fill="#f7b21b"/><circle cx="12" cy="12" r="4.5" fill="#d9357c"/><circle r="3" fill="#f4ead2"/><circle cx="24" r="3" fill="#f4ead2"/><circle cy="24" r="3" fill="#f4ead2"/><circle cx="24" cy="24" r="3" fill="#f4ead2"/>'],
  ['#5a2f1a', '<path d="M4 4l7 7M11 4l-7 7M16 14v8M20 14v8M2 18h8" stroke="#f4ead2" stroke-width="2.2"/><circle cx="18" cy="6" r="2.4" fill="#f4ead2"/>'],
  ['#19a7a8', '<path d="M0 0h12v12H0zM12 12h12v12H12z" fill="#0d6f86"/><circle cx="6" cy="6" r="2.6" fill="#f7b21b"/><circle cx="18" cy="18" r="2.6" fill="#f7b21b"/>'],
  ['#f4822a', '<path d="M0 24L12 4L24 24z" fill="#f4ead2"/><path d="M6 24l6-10 6 10z" fill="#c4321f"/>'],
  ['#4a57c9', '<path d="M12 0a12 12 0 0 1 0 24M0 12a12 12 0 0 0 24 0" fill="none" stroke="#dfe5ff" stroke-width="2.4"/><circle cx="12" cy="12" r="2.4" fill="#f7b21b"/>'],
  ['#8ab833', '<path d="M12 2v20M2 12h20" stroke="#f4ead2" stroke-width="4"/><path d="M0 0h5v5H0zM19 0h5v5h-5zM0 19h5v5H0zM19 19h5v5h-5z" fill="#e2432a"/>'],
];
// Sąsiednie kraje dostają różne wzory.
const WZOR = (() => {
  const w = {}; let i = 0;
  for (const k of [...KODY].sort((a, b) => MAPA[b].n.length - MAPA[a].n.length)) {
    const zajete = new Set(MAPA[k].n.map((n) => w[n]));
    for (let j = 0; j < WZORY.length; j++) { const p = (i + j) % WZORY.length; if (!zajete.has(p)) { w[k] = p; break; } }
    i += 4;
  }
  return w;
})();
const kolorKraju = (k) => WZORY[WZOR[k]][0];

/* ---------- Mapa ---------- */
const NS = 'http://www.w3.org/2000/svg';
const MALE = Object.keys(MAPA).filter((k) => MAPA[k].c[2] < 12 || WYSPY.includes(k) && k !== 'MG');
const PROMIEN = { CV: 27, KM: 17, MU: 13, ST: 17, SC: 13 };

/* ---------- Kreska ---------- */
// Granice rysujemy jak piórkiem: kreska raz jest grubsza, raz cieńsza, lekko drży i ma zwężone końce.
// Każda granica jest narysowana raz, dlatego sąsiednie kraje mają wspólną kreskę.
const szum = (t, z) => {
  const i = Math.floor(t), u = t - i, h = (n) => { n = Math.imul(n ^ Math.imul(z, 668265263), 374761393); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1; };
  return h(i) + (h(i + 1) - h(i)) * u * u * (3 - 2 * u);
};
// Linie między miejscami, w których spotykają się granice: { p: punkty, nr: ziarno szumu, b: prostokąt,
// r: promień najmniejszego z krajów, lad: 0 = granica dwóch krajów, 1 albo -1 = wybrzeże i strona, po której jest ląd }.
const LINIE = (() => {
  const boki = new Map(), wezly = new Map(), linie = [], klucz = (p) => Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10);
  for (const k in MAPA) {
    if (PROMIEN[k]) continue; // małe wyspy mają zwykły cienki kontur
    for (const czesc of MAPA[k].d.split('z')) {
      const n = czesc.match(/-?\d*\.?\d+/g), r = []; let x = 0, y = 0;
      for (let i = 0; n && i < n.length; i += 2) r.push([x += +n[i], y += +n[i + 1]]);
      r.forEach((a, i) => {
        const b = r[(i + 1) % r.length], A = klucz(a), B = klucz(b), id = A < B ? A + '|' + B : B + '|' + A, s = boki.get(id);
        if (A === B) return;
        if (s) { s.kraje += k; return; }
        const bok = { A, B, a, b, kraje: k }; boki.set(id, bok);
        for (const w of [A, B]) wezly.has(w) ? wezly.get(w).push(bok) : wezly.set(w, [bok]);
      });
    }
  }
  const dalej = (w, bok) => { const s = wezly.get(w); return s.length === 2 && s[0].kraje === s[1].kraje ? s.find((x) => x !== bok) : null; };
  for (const pierwszy of boki.values()) {
    if (pierwszy.byl) continue;
    let bok = pierwszy, w = bok.A; // cofamy się do początku linii (albo dookoła wyspy)
    for (let n; (n = dalej(w, bok)) && n !== pierwszy;) { bok = n; w = n.A === w ? n.B : n.A; }
    const p = [w === bok.A ? bok.a : bok.b], kierunek = w === bok.A ? 1 : -1; // kontury krajów biegną zawsze w tę samą stronę
    for (; bok && !bok.byl; bok = dalej(w, bok)) { bok.byl = true; const doB = w === bok.A; p.push(doB ? bok.b : bok.a); w = doB ? bok.B : bok.A; }
    // Granice Sahary Zachodniej zostają przerywane (styl.css), bez kreski piórkiem.
    if (!pierwszy.kraje.includes('EH')) linie.push({ p, nr: 60 * linie.length, b: [Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1]))], r: Math.min(...pierwszy.kraje.match(/../g).map((k) => MAPA[k].c[2])), lad: pierwszy.kraje.length === 2 ? kierunek : 0 });
  }
  return linie;
})();
// Na małej mapie całe pióro jest cieńsze.
const grubosc = (k) => Math.max(0.6, Math.min(1, k / 0.65));
// Rysuje podane linie dla skali k (piksele na jednostkę mapy): akwarelę, cienkie poprawki i kreski.
function kreski(linie, k) {
  const f = (v) => +v.toFixed(k > 2.5 ? 2 : 1); let tusz = '', poprawki = '';
  const lawy = ['', ''], wstega = (l, p) => 'M' + l.concat(p.reverse()).map((q) => f(q[0]) + ' ' + f(q[1])).join('L') + 'z';
  for (const { p, r, lad, nr: ziarno } of linie) {
    let nr = ziarno;
    // Na małej mapie i przy małych krajach pióro jest cieńsze, żeby kraj nie zniknął pod kreską.
    const maly = r * k < 9, pioro = (maly ? 0.72 : 1) * grubosc(k), woda = (maly ? 0.4 : 1) * grubosc(k);
    // Gęste punkty: [x, y, droga w pikselach od początku linii].
    const g = [[...p[0], 0]];
    for (let i = 1; i < p.length; i++) {
      const a = g[g.length - 1], dx = p[i][0] - a[0], dy = p[i][1] - a[1], l = Math.hypot(dx, dy) * k, n = Math.ceil(l / 9);
      if (l < 1.2 && i < p.length - 1) continue;
      for (let j = 1; j <= n; j++) g.push([a[0] + dx * j / n, a[1] + dy * j / n, a[2] + l * j / n]);
    }
    const suma = g[g.length - 1][2];
    // Rozmyta akwarela pod kreską: dwie nierówne wstęgi, każda faluje inaczej.
    lawy.forEach((_, w) => {
      const lewa = [], prawa = []; nr++;
      g.forEach((c, i) => {
        const a = g[Math.max(i - 1, 0)], b = g[Math.min(i + 1, g.length - 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (a[1] - b[1]) / m / k, ny = (b[0] - a[0]) / m / k;
        // Od strony morza nie ma akwareli.
        const [L, P] = [1, -1].map((str) => (lad === -str ? 0 : woda * ((w ? 6 : 3.2) + (w ? 3.8 : 2) * szum(c[2] / 44, nr + 700 * str))));
        lewa.push([c[0] + nx * L, c[1] + ny * L]); prawa.push([c[0] - nx * P, c[1] - ny * P]);
      });
      lawy[w] += wstega(lewa, prawa);
    });
    for (let od = 0, i0 = 0; i0 < g.length - 1;) {
      nr++;
      let dl = 170 + 90 * szum(nr, 5); if (suma - od < dl * 1.5) dl = suma - od;
      let i1 = i0 + 1; while (i1 < g.length - 1 && g[i1][2] < od + dl) i1++;
      const s0 = g[i0][2], s1 = g[i1][2], L = s1 - s0, lewa = [], prawa = [], druga = [], popraw = L > 60 && szum(nr, 9) > -0.1;
      for (let i = i0; i <= i1; i++) {
        const a = g[Math.max(i - 1, 0)], b = g[Math.min(i + 1, g.length - 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (a[1] - b[1]) / m, ny = (b[0] - a[0]) / m;
        const s = g[i][2], koniec = Math.min(1, 0.25 + Math.min(s - s0, s1 - s) / 14);
        const gr = pioro * koniec * ((lad ? 1.15 : 0.95) + 0.38 * szum(s / 48, nr) + 0.25 * szum(s / 15, nr + 300)) / k, od2 = 0.55 * szum(s / 46, nr + 500) / k;
        lewa.push([g[i][0] + nx * (od2 + gr), g[i][1] + ny * (od2 + gr)]); prawa.push([g[i][0] + nx * (od2 - gr), g[i][1] + ny * (od2 - gr)]);
        if (popraw) { const o = 2.6 * szum(s / 60, nr + 900) / k; druga.push([g[i][0] + nx * o, g[i][1] + ny * o]); }
      }
      tusz += wstega(lewa, prawa);
      if (popraw) poprawki += 'M' + druga.map((q) => f(q[0]) + ' ' + f(q[1])).join('L');
      // Następna kreska zaczyna się trochę wcześniej, jak wtedy, gdy ręka odrywa pióro.
      od = s1; i0 = i1; if (i1 < g.length - 1) while (i0 > 0 && g[i0][2] > od - 5) i0--;
    }
  }
  return [...lawy, poprawki, tusz];
}
// Ślady kredki na lądzie: ukośne, lekko wygięte pociągnięcia. Kafelek 160x160, pociągnięcia przechodzą przez jego brzegi.
const PAPIER = (() => {
  const d = ['', ''];
  for (let i = 0; i < 46; i++) {
    const x = 80 + 80 * szum(i, 41), y = i * 160 / 46, l = 34 + 20 * szum(i, 42), w = 3 * szum(i, 43);
    for (const dx of [-160, 0, 160]) for (const dy of [-160, 0, 160]) if (x + dx < 165 && x + dx + l > -5 && y + dy > -5 && y + dy - l < 165) d[i % 2] += `M${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}q${(l / 2 + w).toFixed(1)} ${(-l / 2 + w).toFixed(1)} ${l.toFixed(1)} ${(-l * 0.9).toFixed(1)}`;
  }
  return `<path d="${d[0]}" stroke="#fffdf4" stroke-opacity=".28"/><path d="${d[1]}" stroke="#7a4a20" stroke-opacity=".12"/>`;
})();

class Mapa {
  // o: { klik(kod, punkt), ruch(x, y, kod), przesuwanie: false gdy palec ma nie przesuwać mapy }
  constructor(el, o = {}) {
    this.el = el; this.o = o; this.podpisy = []; this.ikony = []; this.rysunki = new Map();
    el.classList.add('mapa');
    el.innerHTML = `<svg xmlns="${NS}" role="img" aria-label="Mapa konturowa Afryki">
      <defs>${WZORY.map(([t, s], i) => `<pattern id="w${i}" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="scale(1.15)"><path fill="${t}" d="M0 0h24v24H0z"/>${s}</pattern>`).join('')}<pattern id="papier" width="160" height="160" patternUnits="userSpaceOnUse">${PAPIER}</pattern></defs>
      <g class="fale">${FALE.map((d) => `<path d="${d}"/>`).join('')}</g>
      <g class="spod">${Object.entries(MAPA).map(([, m]) => `<path d="${m.d}"/>`).join('')}</g>
      <g class="kraje">${Object.entries(MAPA).map(([k, m]) => `<g class="kraj" data-k="${k}"><path d="${m.d}"/>${PROMIEN[k] ? `<circle cx="${m.c[0]}" cy="${m.c[1]}" r="${PROMIEN[k]}"/>` : ''}</g>`).join('')}</g>
      <path class="papier" fill="url(#papier)" d="${Object.values(MAPA).map((m) => m.d).join('')}"/>
      <g class="kreski"></g><g class="slady"></g><g class="podpisy"></g></svg>
      <div class="zoom"><button type="button" data-z="1.6" aria-label="Przybliż">+</button><button type="button" data-z=".625" aria-label="Oddal">−</button><button type="button" data-z="0" aria-label="Pokaż całą mapę"><svg viewBox="0 0 20 20" width="18"><path d="M2 7V2h5M13 2h5v5M18 13v5h-5M7 18H2v-5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button></div>`;
    this.svg = $('svg', el);
    this.g = {}; $$('.kraj', this.svg).forEach((g) => (this.g[g.dataset.k] = g));
    this.slady = $('.slady', el); this.warstwaPodpisow = $('.podpisy', el);
    this.cel = Object.keys(MAPA); this.cx = -24; this.cy = 9; this.k = 1;
    this.ro = new ResizeObserver(() => { this.rozmiar(); this.reczny ? this.widok(this.cx, this.cy, this.k) : this.pokaz(this.cel, false); });
    this.rozmiar(); this.pokaz(this.cel, false); this.ro.observe(el);
    this.zdarzenia();
    $('.zoom', el).addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      this.reczny = true; // gracz sam ustawił widok: zmiana rozmiaru mapy go nie cofa
      +b.dataset.z ? this.animuj(this.cx, this.cy, this.k * +b.dataset.z) : this.pokaz(this.cel);
    });
  }
  rozmiar() { const r = this.el.getBoundingClientRect(); this.W = Math.max(50, r.width); this.H = Math.max(50, r.height);
    // Na małym ekranie dolny albo lewy pas jest dla przycisków przybliżania, żeby nie zasłaniały krajów (styl.css).
    const st = getComputedStyle(this.el); this.dol = parseFloat(st.getPropertyValue('--pas-dol')) || 0; this.lew = parseFloat(st.getPropertyValue('--pas-lew')) || 0;
    this.k0 = Math.min((this.W - this.lew) / 1110, (this.H - this.dol) / 1000); }
  widok(cx, cy, k) {
    this.k = Math.max(this.k0, Math.min(this.k0 * 14, k));
    const w = this.W / this.k, h = this.H / this.k;
    const og = (v, a, b, s) => (s >= b - a ? (a + b) / 2 : Math.max(a + s / 2, Math.min(b - s / 2, v)));
    this.cx = og(cx, -580 - this.lew / this.k, 532, w); this.cy = og(cy, -492, 508 + this.dol / this.k, h);
    this.svg.setAttribute('viewBox', `${this.cx - w / 2} ${this.cy - h / 2} ${w} ${h}`);
    this.rysujKreski();
    for (const p of this.podpisy) { p.t.setAttribute('font-size', p.px / this.k); if (p.dy) p.t.setAttribute('y', p.y + p.dy / this.k); }
    for (const i of this.ikony) i.ustaw();
  }
  // Kreska ma stałą grubość na ekranie, więc co 1,4 raza rysujemy ją od nowa, ale tylko linie, które widać.
  // Gotowe rysunki zostają w pamięci mapy.
  rysujKreski() {
    const n = Math.round(Math.log2(this.k) * 2) / 2, w = this.W / this.k, h = this.H / this.k;
    let r = this.rysunki.get(n);
    if (!r) {
      const g = document.createElementNS(NS, 'g'); g.innerHTML = '<g class="lawa"></g><g class="lawa"></g><g class="poprawki"></g><g class="tusz"></g>';
      $('.kreski', this.svg).append(g); this.rysunki.set(n, r = { g, czeka: LINIE });
    }
    if (this.rysunek !== r) {
      if (this.rysunek) this.rysunek.g.style.display = 'none';
      r.g.style.display = ''; this.rysunek = r;
      $('#papier', this.svg).setAttribute('patternTransform', `scale(${grubosc(2 ** n) / 2 ** n})`);
    }
    const widac = ({ b }) => b[0] < this.cx + w * 0.6 && b[2] > this.cx - w * 0.6 && b[1] < this.cy + h * 0.6 && b[3] > this.cy - h * 0.6;
    const nowe = r.czeka.filter(widac); if (!nowe.length) return;
    r.czeka = r.czeka.filter((l) => !nowe.includes(l));
    kreski(nowe, 2 ** n).forEach((d, i) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); r.g.children[i].append(p); });
  }
  animuj(cx, cy, k, ms = 420) {
    cancelAnimationFrame(this.raf);
    if (MALO_RUCHU || !ms) return this.widok(cx, cy, k);
    const a = [this.cx, this.cy, this.k], t0 = performance.now();
    k = Math.max(this.k0, Math.min(this.k0 * 14, k));
    const f = (t) => {
      const u = Math.min(1, (t - t0) / ms), e = 1 - (1 - u) ** 3;
      this.widok(a[0] + (cx - a[0]) * e, a[1] + (cy - a[1]) * e, a[2] * (k / a[2]) ** e);
      if (u < 1) this.raf = requestAnimationFrame(f);
    };
    this.raf = requestAnimationFrame(f);
  }
  // Ustawia widok tak, żeby było widać podane kraje.
  pokaz(kody, anim = true, margines = 1.08) {
    this.cel = kody; this.reczny = false;
    if (kody.length >= 54) return this.animuj(-24 - this.lew / 2 / this.k0, 9 + this.dol / 2 / this.k0, this.k0, anim ? 420 : 0);
    let [a, b, c, d] = [1e9, 1e9, -1e9, -1e9];
    for (const k of kody) { const m = MAPA[k], r = PROMIEN[k] || 0; a = Math.min(a, m.b[0], m.c[0] - r); b = Math.min(b, m.b[1], m.c[1] - r); c = Math.max(c, m.b[2], m.c[0] + r); d = Math.max(d, m.b[3], m.c[1] + r); }
    const s = Math.max(this.k0, Math.min((this.W - this.lew) / (c - a), (this.H - this.dol) / (d - b)) / margines);
    this.animuj((a + c) / 2 - this.lew / 2 / s, (b + d) / 2 + this.dol / 2 / s, s, anim ? 420 : 0);
  }
  naMapie(x, y) { const r = this.el.getBoundingClientRect(); return [this.cx + (x - r.left - this.W / 2) / this.k, this.cy + (y - r.top - this.H / 2) / this.k]; }
  naEkran(X, Y) { const r = this.el.getBoundingClientRect(); return [(X - this.cx) * this.k + this.W / 2 + r.left, (Y - this.cy) * this.k + this.H / 2 + r.top]; }
  // Kraj pod punktem ekranu. Małe kraje mają większy obszar trafienia (14 px).
  trafienie(x, y) {
    const pod = document.elementsFromPoint(x, y).map((e) => e.closest?.('.kraj')).find((g) => g && this.svg.contains(g));
    const kod = pod?.dataset.k;
    if (kod && MALE.includes(kod)) return kod;
    const [X, Y] = this.naMapie(x, y);
    // Mały kraj wygrywa tylko wtedy, gdy jego środek jest bliżej niż środek kraju pod palcem.
    let naj = null, min = kod ? Math.min(14, Math.hypot(X - MAPA[kod].c[0], Y - MAPA[kod].c[1]) * this.k) : 14;
    for (const k of MALE) {
      const m = MAPA[k]; if (m.c[2] * this.k > 14) continue;
      const o = Math.hypot(X - m.c[0], Y - m.c[1]) * this.k;
      if (o < min) { min = o; naj = k; }
    }
    if (naj) return naj;
    if (kod) return kod;
    // Tuż obok wybrzeża: weź najbliższy ląd.
    for (const [dx, dy] of [[0, -9], [9, 0], [0, 9], [-9, 0]]) {
      const g = document.elementFromPoint(x + dx, y + dy)?.closest?.('.kraj');
      if (g && this.svg.contains(g)) return g.dataset.k;
    }
    return null;
  }
  zdarzenia() {
    const P = new Map(); let ruszono = false, start = null, szczypta = null;
    const s = this.svg;
    s.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      cancelAnimationFrame(this.raf);
      P.set(e.pointerId, [e.clientX, e.clientY]); s.setPointerCapture(e.pointerId);
      if (P.size === 1) { ruszono = false; start = [e.clientX, e.clientY, this.cx, this.cy]; }
      else if (P.size === 2) { ruszono = this.reczny = true; const [a, b] = [...P.values()]; szczypta = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), k: this.k, m: this.naMapie((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; }
      this.o.ruch?.(e.clientX, e.clientY, null);
    });
    s.addEventListener('pointermove', (e) => {
      if (P.has(e.pointerId)) P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size === 2 && szczypta) {
        const [a, b] = [...P.values()], k = szczypta.k * Math.hypot(a[0] - b[0], a[1] - b[1]) / szczypta.d;
        const kk = Math.max(this.k0, Math.min(this.k0 * 14, k)), r = this.el.getBoundingClientRect();
        this.widok(szczypta.m[0] - ((a[0] + b[0]) / 2 - r.left - this.W / 2) / kk, szczypta.m[1] - ((a[1] + b[1]) / 2 - r.top - this.H / 2) / kk, kk);
        return;
      }
      if (P.size === 1 && start) {
        const dx = e.clientX - start[0], dy = e.clientY - start[1];
        if (!ruszono && Math.hypot(dx, dy) > 8) ruszono = true;
        if (ruszono && !(this.o.przesuwanie === false && e.pointerType !== 'mouse')) { this.reczny = true; this.widok(start[2] - dx / this.k, start[3] - dy / this.k, this.k); }
      }
      const k = e.pointerType === 'mouse' && !P.size ? this.trafienie(e.clientX, e.clientY) : null;
      this.najedz(k); this.o.ruch?.(e.clientX, e.clientY, k);
    });
    const koniec = (e) => {
      const byl = P.delete(e.pointerId);
      if (P.size < 2) szczypta = null;
      if (P.size === 1) { const [a] = P.values(); start = [a[0], a[1], this.cx, this.cy]; }
      if (byl && !P.size && !ruszono && e.type === 'pointerup') { const k = this.trafienie(e.clientX, e.clientY); if (k) this.o.klik?.(k, [e.clientX, e.clientY]); }
      if (!P.size) start = null;
    };
    s.addEventListener('pointerup', koniec); s.addEventListener('pointercancel', koniec);
    s.addEventListener('pointerleave', () => this.najedz(null));
    this.el.addEventListener('wheel', (e) => {
      e.preventDefault(); cancelAnimationFrame(this.raf); this.reczny = true;
      const [X, Y] = this.naMapie(e.clientX, e.clientY), r = this.el.getBoundingClientRect();
      const k = Math.max(this.k0, Math.min(this.k0 * 14, this.k * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0018))));
      this.widok(X - (e.clientX - r.left - this.W / 2) / k, Y - (e.clientY - r.top - this.H / 2) / k, k);
    }, { passive: false });
  }
  najedz(k) { if (this.nad === k) return; this.g[this.nad]?.classList.remove('nad'); this.g[k]?.classList.add('nad'); this.nad = k; }
  klasa(k, c, wl = true) { this.g[k]?.classList.toggle(c, wl); }
  blysk(k, c, ms = 700) { this.klasa(k, c); setTimeout(() => this.klasa(k, c, false), ms); }
  // Wypełnia kraj wzorem tkaniny.
  wszyj(k, moc = 1) { const f = `url(#w${WZOR[k]})`; for (const e of this.g[k].children) { e.style.fill = f; e.style.fillOpacity = e.tagName === 'circle' ? moc * 0.85 : moc; } if (moc === 1) this.blysk(k, 'nowy', 600); }
  koloruj(k, kolor) { for (const e of this.g[k].children) e.style.fill = kolor; }
  podpis(k, tekst = nazwa(k), px = 13, klasa = '') {
    const m = MAPA[k], t = document.createElementNS(NS, 'text');
    const dy = PROMIEN[k] ? px : px * 0.35, y = m.c[1] + (PROMIEN[k] || 0);
    t.setAttribute('x', m.c[0]); t.setAttribute('y', y + dy / this.k); t.setAttribute('font-size', px / this.k);
    t.textContent = tekst; if (klasa) t.setAttribute('class', klasa);
    this.warstwaPodpisow.append(t);
    const p = { t, px, y, dy, k }; this.podpisy.push(p); return p;
  }
  usunPodpis(p) { p.t.remove(); this.podpisy = this.podpisy.filter((x) => x !== p); }
  // Zwierzę stojące na mapie, w kraju k albo w punkcie [x, y]. Zwraca obiekt z funkcjami idz(kod) i idzPo(punkty).
  ikona(z, k, px = 46) {
    const c = Array.isArray(k) ? k : MAPA[k].c;
    const e = document.createElement('div'); e.className = 'ikona'; e.innerHTML = sylwetka(z); this.el.append(e);
    const i = { e, X: c[0], Y: c[1] };
    e.style.width = px + 'px';
    i.ustaw = () => { e.style.transform = `translate(${(i.X - this.cx) * this.k + this.W / 2 - px / 2}px,${Math.max(4, (i.Y - this.cy) * this.k + this.H / 2 - px * 0.75)}px)`; };
    i.idz = (cel) => {
      const a = [i.X, i.Y], b = MAPA[cel].c, t0 = performance.now(), ms = MALO_RUCHU ? 1 : 550;
      e.classList.toggle('lewo', b[0] < a[0]);
      const f = (t) => { const u = Math.min(1, (t - t0) / ms); i.X = a[0] + (b[0] - a[0]) * u; i.Y = a[1] + (b[1] - a[1]) * u - Math.abs(Math.sin(u * Math.PI * 3)) * 5 / this.k; i.ustaw(); if (u < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    };
    // Idzie po łamanej. krok(punkt) dostaje każde nowe położenie, gotowe() jest na końcu.
    i.idzPo = (pkt, krok, gotowe) => {
      const p = [[i.X, i.Y], ...pkt], d = p.slice(1).map((b, j) => Math.hypot(b[0] - p[j][0], b[1] - p[j][1])), suma = d.reduce((a, b) => a + b, 0) || 1;
      const ms = MALO_RUCHU ? 1 : Math.min(2600, 700 + suma * 5), t0 = performance.now(); let odc = 0;
      const f = (t) => {
        if (!e.isConnected) return;
        const u = Math.min(1, Math.max(0, (t - t0) / ms)); let s = u * suma, j = 0;
        while (j < d.length - 1 && s > d[j]) s -= d[j++];
        while (odc < j) krok(p[++odc], true); // mijany punkt trasy zostaje w śladzie
        const a = p[j], b = p[j + 1], v = d[j] ? Math.min(1, s / d[j]) : 1;
        i.X = a[0] + (b[0] - a[0]) * v; i.Y = a[1] + (b[1] - a[1]) * v; i.ustaw();
        if (Math.abs(b[0] - a[0]) > 1) e.classList.toggle('lewo', b[0] < a[0]);
        krok([i.X, i.Y], u === 1); if (u < 1) requestAnimationFrame(f); else gotowe();
      };
      requestAnimationFrame(f);
    };
    i.usun = () => { e.remove(); this.ikony = this.ikony.filter((x) => x !== i); };
    this.ikony.push(i); i.ustaw(); return i;
  }
  linia(kody, klasa) {
    const p = document.createElementNS(NS, 'polyline');
    p.setAttribute('points', kody.map((k) => MAPA[k].c.slice(0, 2).join()).join(' ')); p.setAttribute('class', klasa);
    this.slady.append(p); return p;
  }
  czysc() {
    this.podpisy.forEach((p) => p.t.remove()); this.podpisy = []; [...this.ikony].forEach((i) => i.usun()); this.slady.innerHTML = '';
    for (const k in this.g) { this.g[k].setAttribute('class', 'kraj'); for (const e of this.g[k].children) e.removeAttribute('style'); }
  }
  usun() { this.ro.disconnect(); cancelAnimationFrame(this.raf); }
}
