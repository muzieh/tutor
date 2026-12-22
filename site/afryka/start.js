// Ekrany: strona główna, atlas, przygotowanie do gry, gra, wynik.
const app = $('#app');
let sprzatanie = [];
const naWyjscie = (f) => sprzatanie.push(f);
const wyjdz = () => { sprzatanie.forEach((f) => f()); sprzatanie = []; Dzwiek.cisza(); };
Object.entries(Zapis.d.ustaw).forEach(([k, v]) => Dzwiek.ustaw(k, v));

const IKONY = {
  efekty: '<path d="M3 8v4h3l5 4V4L6 8z"/><path d="M14 7a4 4 0 0 1 0 6M16 4a8 8 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2"/>',
  muzyka: '<path d="M4 3h12v14H4z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 5v8M10 5v6M13 5v8" stroke="currentColor" stroke-width="1.8"/>',
};
const przelaczniki = () => ['efekty', 'muzyka'].map((k) => `<button type="button" class="przel" data-ustaw="${k}" aria-pressed="${Zapis.d.ustaw[k]}"><svg viewBox="0 0 20 20" width="20" fill="currentColor" aria-hidden="true">${IKONY[k]}</svg><span>${k === 'efekty' ? 'Głosy' : 'Muzyka'}</span></button>`).join('');
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-ustaw]'); if (!b) return;
  const k = b.dataset.ustaw, v = Zapis.d.ustaw[k] = !Zapis.d.ustaw[k];
  Zapis.zapisz(); Dzwiek.ustaw(k, v); $$(`[data-ustaw=${k}]`).forEach((x) => x.setAttribute('aria-pressed', v));
  if (v && k === 'efekty') Dzwiek.dobrze(1);
});
const gwiazdy = (n) => `<span class="gwiazdy" role="img" aria-label="${n} z 3 gwiazdek">${[0, 1, 2].map((i) => `<svg viewBox="0 0 24 24" class="${i < n ? 'jest' : ''}"><path d="M12 1l3 7.500 8 .7-6.100 5.300 1.900 7.900L12 18l-6.800 4.400 1.900-7.900L1 9.200l8-.7z"/></svg>`).join('')}</span>`;

const AKACJA = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0C-1-22-3-36-16-52l3-2C-4-45 0-38 1-30 4-42 12-50 24-57l2 3C13-44 5-28 5 0z"/><path d="M-58-52c6-13 22-11 28-18 9-9 30-9 39-2 12-6 30-3 36 5 10 0 20 6 21 14-30 7-94 9-124 1z"/></g>`;

/* ---------- Strona główna ---------- */
function domek() {
  const w = Zapis.wszyte(), o = Zapis.opanowane(), st = Zapis.d.stado;
  app.innerHTML = `
  <header class="plakat">
    <div class="pas"></div>
    <div class="ustawienia">${przelaczniki()}</div>
    <div class="tytul">
      <h1>Safari po mapie Afryki</h1>
      <p>Naucz się, gdzie leżą 54 kraje. Każdy kraj, który dobrze rozpoznasz, wszywa się w tkaninę kolorowym wzorem.</p>
      <p class="licz"><b>${w}</b> z 54 krajów w tkaninie${o ? `, <b>${o}</b> w pełnych kolorach` : ''}</p>
      <a class="guzik" href="#${w ? 'tropiciel' : 'atlas'}">${w ? 'Trenuj dalej' : 'Najpierw obejrzyj mapę'}</a>
    </div>
    <a class="kilim" href="#atlas" aria-label="Otwórz mapę polityczną"><div id="kilim"></div></a>
  </header>
  <section class="sawanna" aria-label="Twoje stado">
    <svg class="tlo" viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle cx="860" cy="170" r="105" fill="#fff0b8"/><path d="M0 205q180-40 380-14t420-8 400 6v80H0z" fill="#b8371d"/>
      <g fill="#1d1430">${AKACJA(150, 236, 1.9)}${AKACJA(1080, 232, 1.5)}${AKACJA(610, 226, 0.8)}<path d="M0 232q300-14 600-6t600-2v40H0z"/></g></svg>
    <div class="stado">${Object.entries(STADO).map(([z, s]) => st.includes(z)
      ? `<button type="button" class="zwierz" data-z="${z}" title="${s.n}">${sylwetka(z)}<span>${s.n}</span></button>`
      : `<button type="button" class="zwierz brak" data-z="${z}" title="${s.n}: ${s.jak}">${sylwetka(z)}<span>${s.n}</span></button>`).join('')}</div>
  </section>
  <p class="stado-info" id="stado-info" aria-live="polite">${st.length ? `W stadzie: ${st.length} z 11 zwierząt. Dotknij zwierzęcia, żeby je usłyszeć.` : 'Zwierzęta przyjdą, gdy będziesz ćwiczyć. Dotknij cienia, żeby sprawdzić, na co czeka.'}</p>
  <main>
    <section class="gry" aria-label="Ćwiczenia">${Object.entries(GRY).map(([id, g]) => {
      const r = Object.entries(Zapis.d.rekordy).filter(([k]) => k.startsWith(id + '|')).map((x) => x[1]).sort((a, b) => b.w - a.w)[0];
      return `<a class="szyldzik ${g.kolor}" href="#${id}">${sylwetka(g.z)}<h2>${g.n}</h2><p>${g.opis}</p><small>${r ? `Rekord: ${r.t}` : 'Jeszcze bez wyniku'}</small></a>`;
    }).join('')}</section>
    ${wyniki()}
  </main>
  <footer><div class="pas"></div>
    <p>Wyniki są zapisane tylko w tej przeglądarce. <button type="button" class="link" id="wyczysc">Usuń wszystkie wyniki</button></p>
    <details><summary>Skąd są mapa, głosy i sylwetki</summary>
      <p>Granice: Natural Earth (domena publiczna). Granice na mapie są uproszczone i nie wyrażają stanowiska w sporach. Somaliland jest pokazany jako część Somalii, a Sahara Zachodnia jako terytorium sporne.</p>
      <p>Głosy (skrócone i odszumione). iNaturalist: lew i szympans (CC0), słoń i hipopotam – Tuoichen, hiena – i_c_riddell, bielik – Ben Costamagna, perlica – suncana, pawian – Valentin Moser, dzioborożec – Ian Webb, pingwin – Ryan van Huyssteen (wszystkie <a href="https://creativecommons.org/licenses/by/4.0/deed.pl">CC BY 4.0</a>). Wikimedia Commons: zebra (Grevy’ego) – DiegoC472 (<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.pl">CC BY-SA 4.0</a>), chichot hieny – Mathevon N. i in. (<a href="https://creativecommons.org/licenses/by/2.0/deed.pl">CC BY 2.0</a>).</p>
      <p>Sylwetki: <a href="https://www.phylopic.org">PhyloPic</a>, m.in. Margot Michaud, Steven Traver, Andy Wilson, Matthew Speight, Jonathan Lawley, Matías Muñoz, Ferran Sayol, Katy Lawler, Marie Attard (CC0 lub domena publiczna). Żyrafa: Bernard Dupont i T. Michael Keesey (<a href="https://creativecommons.org/licenses/by-sa/3.0/deed.pl">CC BY-SA 3.0</a>). Czcionki: Protest Strike i Lexend (SIL OFL).</p>
      <p>Wyprawy: trasa Stasia i Nel według powieści Henryka Sienkiewicza (<a href="https://wolnelektury.pl/katalog/lektura/w-pustyni-i-w-puszczy/">Wolne Lektury</a>). Trasa Kazimierza Nowaka według <a href="https://pl.wikipedia.org/wiki/Kazimierz_Nowak_(podr%C3%B3%C5%BCnik)">Wikipedii</a>, <a href="https://www.national-geographic.pl/traveler/kierunki/pierwszy-backpacker-ii-rzeczypospolitej/">National Geographic</a> i <a href="https://dzieje.pl/wystawa/afryka-nowaka">dzieje.pl</a>. Linie na mapie są przybliżone. Przejazd Nowaka przez Zambię i Niger wynika z opisu trasy, ale źródła nie podają tam miejscowości.</p>
    </details></footer>`;
  const m = new Mapa($('#kilim')); naWyjscie(() => m.usun());
  KODY.forEach((k) => { const p = Zapis.poziom(k); if (p) m.wszyj(k, p >= 3 ? 1.001 : 0.5); });
  $('.stado').addEventListener('click', (e) => {
    const b = e.target.closest('.zwierz'); if (!b) return; const z = b.dataset.z, s = STADO[z];
    if (st.includes(z)) { Dzwiek.glos(z); b.classList.remove('skok'); void b.offsetWidth; b.classList.add('skok'); $('#stado-info').textContent = `${s.n}: posłuchaj głosu.`; }
    else { Dzwiek.klik(); $('#stado-info').textContent = `${s.n} jeszcze czeka. ${s.jak}`; }
  });
  $('#wyczysc').addEventListener('click', () => { if (confirm('Usunąć wszystkie wyniki, tkaninę i stado? Tego nie da się cofnąć.')) { Zapis.wyczysc(); wyjdz(); domek(); scrollTo(0, 0); } });
}
function wyniki() {
  const r = Object.entries(Zapis.d.rekordy); if (!r.length) return '';
  const trudne = KODY.filter((k) => (Zapis.d.kraje[k]?.zle || 0) && Zapis.poziom(k) < 3).sort((a, b) => Zapis.d.kraje[b].zle - Zapis.d.kraje[a].zle).slice(0, 8);
  return `<section class="wyniki"><div><h2>Twoje rekordy</h2><table><tbody>${r.map(([k, v]) => { const [g, reg] = k.split('|'); return GRY[g] ? `<tr><th scope="row">${GRY[g].n}<small>${GRY[g].bezRegionu ? 'Cała Afryka' : REGIONY[reg]}</small></th><td>${v.t}</td><td class="data">${v.d}</td></tr>` : ''; }).join('')}</tbody></table></div>
  ${trudne.length ? `<div><h2>Warto powtórzyć</h2><ul class="trudne">${trudne.map((k) => `<li><a href="#atlas/${k}">${nazwa(k)}</a></li>`).join('')}</ul></div>` : ''}</section>`;
}

/* ---------- Atlas: mapa polityczna ---------- */
const NAZWY_MAPA = { CF: 'Rep. Środkowoafr.', CD: 'Dem. Rep. Konga', ZA: 'Rep. Połud. Afryki', CI: 'Wybrz. Kości Sł.', CV: 'Rep. Ziel. Przylądka', ST: 'Św. Tomasza i Książęca', GQ: 'Gwinea Równ.', SS: 'Sudan Połud.' };
function atlas(wybrany) {
  app.innerHTML = `<div class="gra atlas"><header class="belka"><a class="wroc" href="#">Wróć</a><h1>Mapa polityczna</h1><div class="ustawienia">${przelaczniki()}</div></header>
    <div class="srodek"><div class="pole"><div id="mapa"></div></div><aside class="karta" id="karta" aria-live="polite"><p>Dotknij kraju na mapie albo wybierz go z listy.</p></aside></div></div>`;
  const m = new Mapa($('#mapa')); naWyjscie(() => m.usun());
  const KOL = ['#f7b21b', '#ee6a4c', '#5fb98a', '#ef87b0', '#d8b48a', '#6cc5c6', '#f49a4e', '#98a2ee', '#b3d063'];
  KODY.forEach((k) => m.koloruj(k, KOL[WZOR[k]]));
  const pod = {};
  Object.keys(MAPA).forEach((k) => { pod[k] = m.podpis(k, k === 'EH' ? 'Sahara Zach.' : NAZWY_MAPA[k] || nazwa(k), 12, 'nazwa-mapy'); });
  // Podpis widać tylko wtedy, gdy mieści się w kraju. Po przybliżeniu pojawiają się następne.
  const st = m.widok.bind(m);
  const mieszcza = () => { const zaj = []; Object.keys(pod).sort((a, b) => (b === akt) - (a === akt) || MAPA[b].c[2] - MAPA[a].c[2]).forEach((k) => { const p = pod[k], c = MAPA[k], s = p.t.textContent.length * 6.2, x = c.c[0] * m.k, y = p.y * m.k + (PROMIEN[k] ? p.dy : 0); const r = [x - s / 2, y - 7, x + s / 2, y + 7]; const ok = (k === akt || PROMIEN[k] || c.c[2] * m.k * 2.5 > s * 0.75) && !zaj.some((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]); p.t.style.display = ok ? '' : 'none'; if (ok) zaj.push(r); }); };
  let akt = null;
  m.widok = (...a) => { st(...a); mieszcza(); };
  const karta = $('#karta');
  const lista = () => { karta.innerHTML = `<p>Dotknij kraju na mapie albo wybierz go z listy.</p>${Object.entries(REGIONY).slice(1).map(([r, n]) => `<h3>Afryka ${n}</h3><div class="chipy">${pulaRegionu(r).sort((a, b) => poPolsku(nazwa(a), nazwa(b))).map((k) => `<button type="button" data-k="${k}">${nazwa(k)}</button>`).join('')}</div>`).join('')}`; };
  const wybierz = (k, zoom) => {
    if (akt) m.klasa(akt, 'wybrany', false); akt = k; m.klasa(k, 'wybrany');
    const s = k === 'EH' ? [] : sasiedzi(k), p = k === 'EH' ? 0 : Zapis.poziom(k);
    karta.innerHTML = k === 'EH' ? `<button type="button" class="link" data-lista>Lista krajów</button><h2>Sahara Zachodnia</h2><p>${SPORNA} Większością terenu zarządza Maroko.</p>`
      : `<button type="button" class="link" data-lista>Lista krajów</button><h2>${nazwa(k)}</h2><p class="reg">Afryka ${REGIONY[KRAJE[k].r]}</p><p>${KRAJE[k].f}</p>
      ${s.length ? `<h3>Sąsiedzi</h3><div class="chipy">${s.map((x) => `<button type="button" data-k="${x}">${nazwa(x)}</button>`).join('')}</div>` : WYSPY.includes(k) ? '<p>To kraj na wyspach. Nie ma granicy lądowej.</p>' : ''}
      <p class="poz">${['Jeszcze nie jest w Twojej tkaninie.', 'Wszyty, w jasnych kolorach.', 'Wszyty, w jasnych kolorach.', 'Wszyty, w pełnych kolorach.', 'Wszyty, w pełnych kolorach.'][p]}</p>`;
    karta.scrollTop = 0; Dzwiek.klik();
    if (zoom) m.pokaz([k, ...s], true, 1.7); else mieszcza();
  };
  m.o.klik = (k) => wybierz(k);
  karta.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if ('lista' in b.dataset) { m.klasa(akt, 'wybrany', false); akt = null; lista(); m.pokaz(KODY); } else wybierz(b.dataset.k, true); });
  lista(); mieszcza(); if (KRAJE[wybrany]) wybierz(wybrany, true);
}

/* ---------- Przygotowanie ---------- */
function przygotuj(id) {
  const g = GRY[id], d = Zapis.d;
  app.innerHTML = `<div class="wstep ${g.kolor}"><header class="belka"><a class="wroc" href="#">Wróć</a><div class="ustawienia">${przelaczniki()}</div></header>
    <div class="wstep-srodek">${sylwetka(g.z)}<form><h1>${g.n}</h1><p>${g.zasady}</p>
    ${g.bezRegionu ? '' : `<fieldset><legend>Która część Afryki?</legend>${Object.entries(REGIONY).map(([k, n]) => `<label><input type="radio" name="region" value="${k}" ${k === d.region ? 'checked' : ''}><span>${n} <small>${pulaRegionu(k).length}</small></span></label>`).join('')}</fieldset>`}
    ${g.ile ? `<fieldset><legend>Ile pytań?</legend>${g.ile.map((n, i) => `<label><input type="radio" name="ile" value="${n}" ${n === d.ile || (!g.ile.includes(d.ile) && !i) ? 'checked' : ''}><span>${n || 'Wszystkie kraje'}</span></label>`).join('')}</fieldset>` : ''}
    <button class="guzik">Zaczynamy</button></form></div></div>`;
  $('form').addEventListener('submit', (e) => {
    e.preventDefault(); const f = new FormData(e.target);
    if (f.has('region')) d.region = f.get('region'); if (f.has('ile')) d.ile = +f.get('ile'); Zapis.zapisz();
    wyjdz(); scena(id, { region: g.bezRegionu ? 'ALL' : d.region, ile: g.ile ? d.ile : 0 });
  });
}

/* ---------- Scena gry ---------- */
function scena(id, cfg) {
  const g = GRY[id];
  app.innerHTML = `<div class="gra gra-${id}"><header class="belka"><a class="wroc" href="#">Zakończ</a><div class="postep"><i></i></div><b class="licznik"></b><div class="ustawienia">${przelaczniki()}</div></header>
    <section class="szyld"><div aria-live="polite"><p class="male"></p><h1></h1></div><p class="info" aria-live="polite"></p><div class="akcja"></div></section><div class="pod"></div><div class="nad"></div>
    <div class="srodek"><div class="pole"><div id="mapa"></div></div></div></div>`;
  scrollTo(0, 0);
  const mapa = new Mapa($('#mapa')); naWyjscie(() => mapa.usun());
  const pula = cfg.kraje || pulaRegionu(cfg.region), trudne = new Set(), noweZw = [];
  let pytan = 0, dobrych = 0, bledow = 0, seria = 0, skonczone = false;
  const S = {
    mapa, pula, region: cfg.region,
    kolejka(p = pula, n = cfg.kraje ? 0 : cfg.ile) { return wylosuj(p, n || p.length); },
    // Cały region zostaje jasny także w „Ćwicz tylko trudne”. Inaczej jasne kraje zdradzałyby odpowiedź.
    przygas() { const r = pulaRegionu(cfg.region); if (r.length < 54) KODY.forEach((k) => mapa.klasa(k, 'poza', !r.includes(k))); },
    pytanie(m, t) { $('.szyld .male').textContent = m; $('.szyld h1').textContent = t; $('.szyld h1').classList.toggle('dlugie', t.length > 18); this.przycisk(null); $('.pod').scrollTop = 0; },
    info(t, r = '') { const i = $('.info'); i.textContent = t; i.className = 'info ' + r; },
    postep(a, b) { $('.postep i').style.width = `${100 * a / b}%`; $('.licznik').textContent = `${Math.min(a + (id === 'karawana' ? 0 : 1), b)} / ${b}`; },
    licznik(t) { $('.licznik').textContent = t; },
    panel(h) { $('.srodek').insertAdjacentHTML('beforeend', `<aside class="bok">${h}</aside>`); return $('.bok'); },
    pod(h) { $('.pod').innerHTML = h; return $('.pod'); },
    nadMapa(h, wPolu) { const c = wPolu ? $('.pole') : $('.nad'); c.insertAdjacentHTML('beforeend', h); return c.lastElementChild; },
    przycisk(t, f) { const a = $('.akcja'); a.innerHTML = ''; if (t) { const b = document.createElement('button'); b.type = 'button'; b.className = 'guzik maly'; b.textContent = t; b.onclick = () => { b.remove(); f(); }; a.append(b); } },
    po(ms, f) { const t = setTimeout(f, ms); naWyjscie(() => clearTimeout(t)); },
    sprzataj: naWyjscie,
    // cicho = dobra odpowiedź po podpowiedzi: poziom kraju nie rośnie
    // zPoziomem = false: ćwiczenie nie sprawdza, czy gracz zna nazwę, więc kraj nie trafia na tkaninę
    // trudny: kraj do powtórki. W „Kto mieszka obok?” to kraj z pytania, a nie wybrana nazwa.
    odpowiedz(k, ok, cicho = false, zPoziomem = true, trudny = k) {
      pytan++;
      if (ok) { dobrych++; seria++; if (!cicho && zPoziomem) Zapis.odpowiedz(k, true); Dzwiek.dobrze(seria); }
      else { seria = 0; trudne.add(trudny); if (zPoziomem) Zapis.odpowiedz(k, false); if (cicho) Dzwiek.dobrze(0); }
      if (ok && seria % 5 === 0) Dzwiek.glos(tasuj(Object.keys(STADO).filter((z) => z !== 'lew'))[0], { czas: 2.6, sila: 0.6 });
      if (seria >= 10) S.stado('zebra');
      if (Zapis.wszyte() >= 5) S.stado('hipopotam');
      if (ok && !cicho && zPoziomem && WYSPY.includes(k) && !Zapis.d.wyspy.includes(k)) { Zapis.d.wyspy.push(k); Zapis.zapisz(); if (Zapis.d.wyspy.length === WYSPY.length) S.stado('pingwin'); }
    },
    pomylka(k, zPodpisem = true) {
      bledow++; seria = 0; Zapis.d.bledy++; Zapis.zapisz(); Dzwiek.zle(); if (bledow % 3 === 1) Dzwiek.glos('chichot', { sila: 0.5 });
      mapa.blysk(k, 'zly'); if (zPodpisem) { const p = mapa.podpis(k); S.po(1800, () => mapa.usunPodpis(p)); }
      if (Zapis.d.bledy >= 10) S.stado('hiena');
    },
    stado(z) { if (Zapis.d.stado.includes(z)) return; Zapis.d.stado.push(z); Zapis.zapisz(); noweZw.push(z); },
    koniec(o = {}) {
      if (skonczone) return; skonczone = true; S.przycisk(null);
      const proc = o.wynik ?? Math.round(100 * dobrych / Math.max(1, pytan)), tekst = o.tekst || `${proc}%`;
      const gw = o.gwiazdki ?? (proc >= 95 ? 3 : proc >= 75 ? 2 : proc >= 50 ? 1 : 0);
      Zapis.d.gier++; Zapis.zapisz(); S.stado('perlica');
      if (id === 'karawana' && bledow <= 3 && !cfg.kraje) S.stado('pawian');
      if (id === 'tropiciel' && !bledow && !cfg.kraje) S.stado('bielik');
      const rek = !cfg.kraje && Zapis.rekord(id, cfg.region, proc, tekst), t = [...trudne];
      Dzwiek.fanfara(); if (noweZw.length) S.po(1300, () => Dzwiek.glos(noweZw[0]));
      const mozna = t.length && !g.bezRegionu && id !== 'safari' && id !== 'ucieczka';
      app.insertAdjacentHTML('beforeend', `<div class="koniec"><div class="tabl" role="dialog" aria-modal="true" aria-labelledby="kon"><div class="pas"></div>
        ${gwiazdy(gw)}<h1 id="kon" tabindex="-1">${tekst}</h1><p>${rek ? 'To Twój nowy rekord! ' : ''}${['Każda próba uczy. Spróbuj jeszcze raz.', 'Dobry początek. Połowa drogi za Tobą.', 'Bardzo dobrze! Zostało kilka trudnych miejsc.', 'Znakomicie! Znasz ten teren.'][gw]}</p>
        ${noweZw.length ? `<div class="nowe">${noweZw.map((z) => `<button type="button" data-z="${z}">${sylwetka(z)}<span>${STADO[z].n} ${z === 'perlica' && Zapis.d.gier === 1 ? 'to pierwsze zwierzę w Twoim stadzie' : 'dołącza do stada'}</span></button>`).join('')}</div>` : ''}
        <div class="guziki"><button type="button" class="guzik" id="raz">Jeszcze raz</button>${mozna ? '<button type="button" class="guzik drugi" id="trudne">Ćwicz tylko trudne</button>' : ''}<a class="guzik drugi" href="#">Inne ćwiczenia</a></div>
        ${t.length ? `<h2>Do powtórki</h2><ul class="powt">${t.slice(0, 8).map((k) => `<li><b>${nazwa(k)}</b> ${KRAJE[k].f}</li>`).join('')}</ul>${t.length > 8 ? `<p>…oraz: ${t.slice(8).map(nazwa).join(', ')}.</p>` : ''}` : ''}</div></div>`);
      $('#kon').focus();
      $$('.nowe button').forEach((b) => (b.onclick = () => Dzwiek.glos(b.dataset.z)));
      $('#raz').onclick = () => { wyjdz(); scena(id, cfg); };
      if (mozna) $('#trudne').onclick = () => { wyjdz(); scena(id, { ...cfg, kraje: t }); };
    },
  };
  if (cfg.region !== 'ALL') { S.przygas(); mapa.pokaz(pulaRegionu(cfg.region), false); }
  g.graj(S);
}

/* ---------- Adresy (#gra) ---------- */
function idz() {
  wyjdz(); const [a, b] = location.hash.slice(1).split('/');
  if (GRY[a]) przygotuj(a); else if (a === 'atlas') atlas(b); else domek();
  document.title = (GRY[a]?.n || (a === 'atlas' ? 'Mapa polityczna' : '')) ? `${GRY[a]?.n || 'Mapa polityczna'} – Safari po mapie Afryki` : 'Safari po mapie Afryki';
  scrollTo(0, 0);
}
addEventListener('hashchange', idz);
idz();
