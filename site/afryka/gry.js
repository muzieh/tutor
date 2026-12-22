// Ćwiczenia. Każde dostaje scenę S (patrz start.js: scena()) i samo prowadzi grę.
const SPORNA = 'Sahara Zachodnia to terytorium sporne. Nie ma jej wśród 54 państw z ćwiczeń.';
// Na wąskim guziku najdłuższe słowo może się przełamać (miękki łącznik).
const naGuzik = (k) => nazwa(k).replace('Środkowoa', 'Środkowo\u00ada');
const pochwala = () => ['Tak jest!', 'Brawo!', 'Świetnie!', 'Zgadza się!', 'Dobry trop!'][los(5)];
// Dobra odpowiedź i trzy kraje z okolicy, żeby nie było za łatwo.
const czteryNazwy = (c) => tasuj([c, ...tasuj(KODY.filter((k) => k !== c).sort((a, b) => odl(a, c) - odl(b, c)).slice(0, 7)).slice(0, 3)]);

const GRY = {
  /* 1. Znasz nazwę, wskazujesz kraj. */
  tropiciel: {
    n: 'Tropiciel', z: 'gazela', kolor: 'szafran', opis: 'Znasz nazwę. Wskaż kraj na mapie.',
    zasady: 'Czytasz nazwę i wskazujesz kraj. Po pomyłce dowiesz się, w którą stronę szukać. Po trzech pomyłkach kraj sam się pokaże.',
    ile: [10, 20, 0],
    graj(S) {
      const kol = S.kolejka(); let i = -1, prob = 0, wolne = false;
      const dalej = () => {
        S.mapa.klasa(kol[i], 'cel', false);
        if (++i >= kol.length) return S.koniec();
        prob = 0; wolne = true; S.postep(i, kol.length);
        S.pytanie('Gdzie leży', nazwa(kol[i]));
      };
      S.mapa.o.klik = (k) => {
        if (!wolne) return;
        const c = kol[i];
        if (k === 'EH') return S.info(SPORNA);
        if (k === c) {
          wolne = false; S.odpowiedz(c, prob === 0, prob > 0);
          S.mapa.wszyj(c, prob ? 0.45 : 1); S.mapa.podpis(c);
          if (!prob) S.info(pochwala(), 'ok'); else S.info('Teraz już wiesz, gdzie to jest.', 'ok');
          return S.po(prob ? 1500 : 900, dalej);
        }
        prob++; S.pomylka(k);
        if (prob < 3) S.info(`To jest ${nazwa(k)}. Szukaj dalej w tę stronę: ${kierunek(k, c)}.`, 'zle');
        else { S.mapa.klasa(c, 'cel'); S.info('Kraj miga na mapie. Dotknij go, żeby iść dalej.', 'zle'); }
      };
      dalej();
    },
  },

  /* 2. Przeciąganie nazw na mapę. */
  karawana: {
    n: 'Karawana', z: 'wielblad', kolor: 'turkus', opis: 'Przeciągnij nazwy z listy na właściwe kraje.',
    zasady: 'Przeciągnij nazwę na mapę. Możesz też dotknąć nazwy, a potem kraju. Karawana dojdzie do celu, gdy każda nazwa trafi na swoje miejsce.',
    graj(S) {
      const kraje = [...S.pula].sort((a, b) => poPolsku(nazwa(a), nazwa(b))), zle = {};
      let zostalo = kraje.length, wybrany = null;
      const p = S.panel(`<div class="lista" role="listbox" aria-label="Nazwy krajów">${kraje.map((k) => `<button type="button" class="nazwa" data-k="${k}">${nazwa(k)}</button>`).join('')}</div>`);
      S.pytanie('Zostało nazw', String(zostalo)); S.postep(0, kraje.length); S.info('Przeciągnij nazwę na mapę.');
      const wybierz = (k) => { wybrany = k; $$('.nazwa', p).forEach((b) => b.classList.toggle('wybrana', b.dataset.k === k)); };
      const dotkniecie = (k) => { wybierz(k); Dzwiek.klik(); S.info(`Teraz dotknij na mapie: ${nazwa(k)}.`); };
      const poloz = (k, cel) => {
        if (!cel) return;
        if (cel === 'EH') return S.info(SPORNA);
        if (cel === k) {
          S.odpowiedz(k, !zle[k], !!zle[k]); S.mapa.klasa(k, 'cel', false);
          S.mapa.wszyj(k, zle[k] ? 0.45 : 1); S.mapa.podpis(k, nazwa(k), 11);
          $(`[data-k=${k}]`, p).remove(); wybierz(null); zostalo--;
          S.pytanie('Zostało nazw', String(zostalo)); S.postep(kraje.length - zostalo, kraje.length);
          S.info(`${pochwala()} ${nazwa(k)} jest na swoim miejscu.`, 'ok');
          if (!zostalo) S.po(1200, () => S.koniec());
          return;
        }
        zle[k] = (zle[k] || 0) + 1; S.pomylka(cel, false);
        if (zle[k] < 3) S.info(`${nazwa(k)} leży gdzie indziej. Szukaj w tę stronę: ${kierunek(cel, k)}.`, 'zle');
        else { S.mapa.klasa(k, 'cel'); S.info(`${nazwa(k)}: kraj miga na mapie.`, 'zle'); }
      };
      S.mapa.o.klik = (k) => { if (wybrany) poloz(wybrany, k); else S.info('Najpierw wybierz nazwę z listy.'); };
      p.addEventListener('pointerdown', (e) => {
        const b = e.target.closest('.nazwa'); if (!b || e.button) return;
        const k = b.dataset.k, x0 = e.clientX, y0 = e.clientY; let duch = null;
        const obcy = (x) => x.pointerId !== undefined && x.pointerId !== e.pointerId; // drugi palec na ekranie
        const ruch = (e) => {
          if (obcy(e)) return;
          if (!duch && Math.hypot(e.clientX - x0, e.clientY - y0) > 7) {
            duch = document.createElement('div'); duch.className = 'duch'; duch.textContent = nazwa(k); document.body.append(duch);
            b.classList.add('niesiona'); wybierz(null);
          }
          if (duch) { duch.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; S.mapa.najedz(S.mapa.trafienie(e.clientX, e.clientY)); }
        };
        const stop = (e) => {
          if (obcy(e)) return;
          removeEventListener('pointermove', ruch); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop);
          b.classList.remove('niesiona'); S.mapa.najedz(null);
          if (duch) { duch.remove(); if (e.type === 'pointerup') { poloz(k, S.mapa.trafienie(e.clientX, e.clientY)); } }
          else if (e.type === 'pointerup') dotkniecie(k);
        };
        addEventListener('pointermove', ruch); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
        S.sprzataj(() => { stop({}); });
      });
      // Mysz i palec: wybór przy pointerup, bo tuż po przeciąganiu przeglądarka gubi click.
      // Klawiatura: click z detail = 0.
      p.addEventListener('click', (e) => { const b = e.target.closest('.nazwa'); if (b && !e.detail) dotkniecie(b.dataset.k); });
    },
  },

  /* 3. Gra na czas. */
  ucieczka: {
    n: 'Ucieczka przed lwem', z: 'lew', kolor: 'cynober', opis: 'Znajdź kraj, zanim lew dogoni gazelę.',
    zasady: 'Masz 13 sekund na pierwszy kraj, a na każdy następny trochę mniej. Pomyłka przybliża lwa. Lew może dogonić gazelę trzy razy.',
    graj(S) {
      const t = S.nadMapa(`<div class="wyscig"><div class="biegacz lewik">${sylwetka('lew')}</div><div class="biegacz gazelka">${sylwetka('gazela')}</div></div>`);
      const lew = $('.lewik', t); let zycia = 3, trafione = 0, c = null, start = 0, limit = 13, wolne = false, puls = 0, ostatnie = [], pauza = 0;
      const rysujZycia = () => S.licznik(`${trafione} ${odmiana(trafione, 'kraj', 'kraje', 'krajów')} · ${'♥'.repeat(zycia)}${'♡'.repeat(3 - zycia)}`);
      const dalej = () => {
        S.mapa.klasa(c, 'cel', false);
        if (!zycia) return S.koniec({ wynik: trafione, tekst: `${trafione} ${odmiana(trafione, 'kraj', 'kraje', 'krajów')}`, gwiazdki: trafione >= 20 ? 3 : trafione >= 12 ? 2 : trafione >= 5 ? 1 : 0 });
        const pula = S.pula.filter((k) => !ostatnie.includes(k)); c = wylosuj(pula, 1)[0];
        ostatnie.push(c); if (ostatnie.length > Math.min(20, S.pula.length - 2)) ostatnie.shift();
        limit = Math.max(4.5, 13 - trafione * 0.4); start = performance.now(); wolne = true;
        S.pytanie('Szybko! Znajdź kraj', nazwa(c)); rysujZycia();
      };
      // Gdy karta jest w tle, czas stoi.
      const widac = () => { if (document.hidden) pauza = performance.now(); else if (pauza) { start += performance.now() - pauza; pauza = 0; } };
      document.addEventListener('visibilitychange', widac); S.sprzataj(() => document.removeEventListener('visibilitychange', widac));
      let raf; const petla = (now) => {
        raf = requestAnimationFrame(petla);
        if (!wolne || pauza) return;
        const u = Math.max(0, Math.min(1, (now - start) / 1000 / limit));
        lew.style.left = `${u * 78}%`; t.style.setProperty('--grozba', u);
        if (now > puls) { Dzwiek.puls(u > 0.6); puls = now + 900 - 560 * u; }
        if (u >= 1) {
          wolne = false; zycia--; S.odpowiedz(c, false); Dzwiek.glos('lew', { czas: 2.8, sila: 0.9 });
          S.mapa.klasa(c, 'cel'); const p = S.mapa.podpis(c); rysujZycia();
          S.info(zycia ? 'Lew był szybszy. Zapamiętaj, gdzie leży ten kraj.' : 'Lew złapał gazelę.', 'zle');
          S.po(2600, () => { S.mapa.usunPodpis(p); dalej(); });
        }
      };
      raf = requestAnimationFrame(petla); S.sprzataj(() => cancelAnimationFrame(raf));
      S.mapa.o.klik = (k) => {
        if (!wolne) return;
        if (k === 'EH') return S.info(SPORNA);
        if (k !== c) { start -= limit * 150; S.pomylka(k, false); return S.info(`To jest ${nazwa(k)}. Lew jest bliżej!`, 'zle'); }
        wolne = false; trafione++; S.odpowiedz(c, true); S.mapa.wszyj(c); lew.style.left = '0%'; S.info(pochwala(), 'ok');
        const k2 = c; S.po(650, () => { for (const e of S.mapa.g[k2].children) e.removeAttribute('style'); dalej(); });
        if (trafione >= 12) S.stado('lew');
      };
      dalej();
    },
  },

  /* 4. Sąsiedzi: gracz wybiera nazwy z listy, bo same granice widać na mapie. */
  sasiedzi: {
    n: 'Kto mieszka obok?', z: 'pawian', kolor: 'roz', opis: 'Wybierz z listy nazwy krajów, które mają granicę z podanym.',
    zasady: 'Jeden kraj jest zaznaczony na mapie. Na liście jest co najmniej 10 nazw. Wybierz z niej wszystkich sąsiadów tego kraju. Po trzech pomyłkach zobaczysz odpowiedź.',
    ile: [5, 10],
    graj(S) {
      const kol = S.kolejka(S.pula.filter((k) => sasiedzi(k).length)), o = $('.opcje', S.pod('<div class="opcje wiele"></div>'));
      let i = -1, c, zostalo, bledy, wolne = false, wszystkie = 0, trafione = 0, czyste = 0;
      const guzik = (k) => $(`[data-k=${k}]`, o);
      // Błędne nazwy: najpierw sąsiedzi sąsiadów, potem inne kraje z okolicy.
      const zOkolicy = (bez, ile) => {
        const drudzy = new Set(sasiedzi(c).flatMap(sasiedzi)), waga = (k) => odl(k, c) - (drudzy.has(k) ? 150 : 0);
        return tasuj(KODY.filter((k) => !bez.includes(k)).sort((a, b) => waga(a) - waga(b)).slice(0, ile + 3)).slice(0, ile);
      };
      const dalej = () => {
        if (++i >= kol.length) { if (czyste >= 5) S.stado('szympans'); return S.koniec({ wynik: Math.round(100 * trafione / Math.max(1, wszystkie)) }); }
        c = kol[i]; const s = sasiedzi(c), n = s.length; zostalo = [...s]; bledy = 0; wolne = true;
        S.mapa.czysc(); S.przygas(); S.mapa.wszyj(c); S.mapa.podpis(c); S.postep(i, kol.length); S.mapa.pokaz([c, ...s], true, 1.5);
        S.pytanie('Z kim ma granicę', nazwa(c));
        S.info(`Wybierz z listy ${n} ${odmiana(n, 'sąsiada', 'sąsiadów', 'sąsiadów')}.${MAPA[c].n.includes('EH') ? ' Sahary Zachodniej nie liczymy.' : ''}`);
        o.innerHTML = [...s, ...zOkolicy([c, ...s], Math.max(10 - n, 4))].sort((a, b) => poPolsku(nazwa(a), nazwa(b))).map((k) => `<button type="button" data-k="${k}">${naGuzik(k)}</button>`).join('');
      };
      const koniecKraju = (tekst, r) => {
        wolne = false; if (!bledy) czyste++; $$('button', o).forEach((b) => (b.disabled = true));
        S.info(tekst, r); S.przycisk('Dalej', dalej); $('.akcja .guzik').focus({ preventScroll: true });
      };
      o.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b || !wolne || b.disabled) return;
        const k = b.dataset.k; b.disabled = true; wszystkie++;
        if (zostalo.includes(k)) {
          zostalo = zostalo.filter((x) => x !== k); trafione++; b.classList.add('dobra');
          S.mapa.wszyj(k, 0.6); S.mapa.podpis(k, nazwa(k), 12); S.odpowiedz(k, true, false, false);
          if (!zostalo.length) return koniecKraju(bledy ? 'To już wszyscy sąsiedzi.' : 'Wszyscy sąsiedzi, bez pomyłki!', 'ok');
          return S.info(`${nazwa(k)}: zgadza się. Zostało: ${zostalo.length}.`, 'ok');
        }
        // Zły kraj błyska na mapie z podpisem, żeby było widać, gdzie naprawdę leży.
        bledy++; b.classList.add('zla'); S.odpowiedz(k, false, false, false, c); S.pomylka(k);
        if (bledy < 3) return S.info(`${nazwa(k)} nie ma granicy z tym krajem. Zostało: ${zostalo.length}.`, 'zle');
        wszystkie += zostalo.length;
        zostalo.forEach((x) => { S.odpowiedz(x, false, false, false, c); guzik(x).classList.add('dobra'); S.mapa.klasa(x, 'cel'); S.mapa.podpis(x, nazwa(x), 12); });
        koniecKraju('Brakujący sąsiedzi migają na mapie.', 'zle');
      });
      dalej();
    },
  },

  /* 5. Kraj jest zaznaczony, wybierasz nazwę. */
  nazwij: {
    n: 'Jaki to kraj?', z: 'zyrafa', kolor: 'zielen', opis: 'Kraj jest zaznaczony. Wybierz jego nazwę.',
    zasady: 'Jeden kraj miga na mapie. Wybierz jego nazwę z czterech. Na klawiaturze działają klawisze 1, 2, 3 i 4.',
    ile: [10, 20, 0],
    graj(S) {
      const kol = S.kolejka(); let i = -1, wolne = false, opcje = [];
      const p = S.pod('<div class="opcje"></div>'), o = $('.opcje', p);
      const dalej = () => {
        S.mapa.klasa(kol[i], 'cel', false);
        if (++i >= kol.length) return S.koniec();
        const c = kol[i]; wolne = true; S.postep(i, kol.length); S.mapa.klasa(c, 'cel');
        S.mapa.pokaz(pulaRegionu(S.region));
        opcje = czteryNazwy(c);
        S.pytanie('Miga na mapie', 'Jaki to kraj?'); S.info('');
        o.innerHTML = opcje.map((k, j) => `<button type="button" data-k="${k}"><kbd>${j + 1}</kbd>${naGuzik(k)}</button>`).join('');
      };
      const wybierz = (k) => {
        if (!wolne) return; wolne = false; const c = kol[i], ok = k === c;
        $$('button', o).forEach((b) => { b.classList.toggle('dobra', b.dataset.k === c); b.classList.toggle('zla', b.dataset.k === k && !ok); });
        S.odpowiedz(c, ok); S.mapa.podpis(c); S.mapa.wszyj(c, ok ? 1 : 0.45);
        if (!ok) { S.pomylka(k); S.mapa.podpis(k, nazwa(k), 12); }
        S.pytanie('To jest', nazwa(c)); S.info(ok ? pochwala() : `${nazwa(k)} leży w innym miejscu. Oba kraje są podpisane.`, ok ? 'ok' : 'zle');
        S.po(ok ? 950 : 2600, dalej);
      };
      o.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) wybierz(b.dataset.k); });
      const kl = (e) => { const k = opcje[+e.key - 1]; if (k && !e.ctrlKey && !e.metaKey) wybierz(k); };
      addEventListener('keydown', kl); S.sprzataj(() => removeEventListener('keydown', kl));
      dalej();
    },
  },

  /* 6. Trasa przez granice. */
  wedrowka: {
    n: 'Wielka wędrówka', z: 'slon', kolor: 'indygo', opis: 'Przeprowadź słonia przez granice, kraj po kraju.',
    zasady: 'Słoń stoi w jednym kraju i chce dojść do drugiego. Prowadź go przez kraje, które mają wspólną granicę. Znajdź jak najkrótszą trasę. Są 4 trasy.',
    bezRegionu: true,
    graj(S) {
      const lad = KODY.filter((k) => sasiedzi(k).length), DL = [3, 4, 5, 6]; let i = -1, a, b, tu, droga, naj, bledy, podp, slon, wolne = false, pkt = 0;
      const dalej = () => {
        if (++i >= DL.length) return S.koniec({ wynik: Math.round(pkt / DL.length) });
        do { a = lad[los(lad.length)]; b = lad[los(lad.length)]; naj = trasa(a, b); } while (!naj || naj.length !== DL[i] + 1);
        tu = a; droga = [a]; bledy = 0; podp = false; wolne = true;
        S.mapa.czysc(); S.mapa.pokaz(KODY); S.postep(i, DL.length);
        slon = S.mapa.ikona('slon', a, 54); S.mapa.wszyj(a, 0.6); S.mapa.podpis(a, nazwa(a), 12);
        S.pytanie(`${nazwa(a)} →`, nazwa(b)); S.info('Dotknij kraju, do którego słoń ma wejść.');
        S.przycisk('Pokaż cel', () => { podp = true; S.mapa.klasa(b, 'cel'); S.mapa.podpis(b, nazwa(b), 12); S.info('Cel miga na mapie.'); });
      };
      S.mapa.o.klik = (k) => {
        if (!wolne || k === tu) return;
        if (k === 'EH') return S.info(SPORNA);
        if (!sasiedzi(tu).includes(k)) { bledy++; S.pomylka(k); return S.info(`${nazwa(k)} nie ma granicy z krajem, w którym stoi słoń.`, 'zle'); }
        S.mapa.linia([tu, k], 'szlak'); slon.idz(k); tu = k;
        if (!droga.includes(k)) { S.mapa.wszyj(k, 0.6); S.mapa.podpis(k, nazwa(k), 12); }
        droga.push(k); Dzwiek.dobrze(droga.length - 2);
        const krokow = droga.length - 1, min = naj.length - 1;
        if (k !== b) return S.info(`Słoń jest tu: ${nazwa(k)}. Kroków: ${krokow}.`);
        wolne = false; S.przycisk(null); S.mapa.klasa(b, 'cel', false);
        pkt += Math.max(0, Math.round(100 * min / krokow) - bledy * 10 - (podp ? 20 : 0));
        Dzwiek.glos('slon');
        if (krokow === min) { S.stado('slon'); S.info(`Na miejscu! To najkrótsza trasa: ${min} ${odmiana(min, 'krok', 'kroki', 'kroków')}.`, 'ok'); }
        else { S.mapa.linia(naj, 'szlak naj'); S.info(`Na miejscu w ${krokow} krokach. Najkrótsza trasa ma ${min}: ${naj.map(nazwa).join(' → ')}.`, 'ok'); }
        S.przycisk('Dalej', dalej);
      };
      dalej();
    },
  },

  /* 7. Zwierzę ukryte w nocy: słuchasz i czytasz tropy. */
  safari: {
    n: 'Nocne safari', z: 'hiena', kolor: 'noc', opis: 'Jest ciemno. Idź za głosem zwierzęcia.',
    zasady: 'Zwierzę ukryło się w jednym z krajów. Przesuwaj latarkę: im bliżej jesteś, tym głośniej je słychać. Czytaj też tropy. Im mniej tropów, tym więcej punktów. Jest 5 zwierząt.',
    graj(S) {
      const kol = S.kolejka(S.pula, 5), zw = tasuj(Object.keys(STADO)); let i = -1, c, z, trop, wolne = false, pkt = 0, L = [0, 0], glosno = 0, licz = 0;
      const noc = S.nadMapa('<div class="noc"></div>', true), p = S.pod('<div class="tropy"></div><div class="sluch"><span>Słychać</span><i></i><i></i><i></i><i></i><i></i></div>');
      const TROPY = () => {
        const s = sasiedzi(c);
        return [`Region: Afryka ${REGIONY[KRAJE[c].r]}.`,
          s.length ? `Kraj ma tylu sąsiadów: ${s.length}. Nazwa zaczyna się na literę ${nazwa(c)[0]}.` : `To wyspy. Nazwa zaczyna się na literę ${nazwa(c)[0]}.`,
          s.length ? `Obok leżą: ${tasuj(s).slice(0, 3).map(nazwa).join(', ')}.` : `Najbliżej leży: ${nazwa(KODY.filter((k) => k !== c).sort((a, b) => odl(a, c) - odl(b, c))[0])}.`,
          `To kraj: ${nazwa(c)}.`];
      };
      let teksty = [];
      const rysuj = () => { $('.tropy', p).innerHTML = teksty.slice(0, trop).map((t) => `<p>${t}</p>`).join(''); S.licznik(`${pkt} pkt`); S.przycisk(trop < 4 ? 'Następny trop' : null, nastepny); };
      const nastepny = () => { if (wolne && trop < 4) { trop++; Dzwiek.klik(); rysuj(); if (trop === 4) S.mapa.klasa(c, 'cel'); } };
      const sluchaj = () => {
        const d = Math.hypot(L[0] - MAPA[c].c[0], L[1] - MAPA[c].c[1]); glosno = Math.max(0, 1 - d / 620);
        const n = Math.max(1, Math.ceil(glosno * 5)); $$('.sluch i', p).forEach((e, j) => e.classList.toggle('jest', j < n));
      };
      const swiec = (x, y) => {
        const r = S.mapa.el.getBoundingClientRect(); noc.style.setProperty('--x', x - r.left + 'px'); noc.style.setProperty('--y', y - r.top + 'px');
        L = S.mapa.naMapie(x, y); if (wolne) sluchaj();
      };
      S.mapa.o.przesuwanie = false; S.mapa.o.ruch = swiec;
      const wolaj = () => { if (wolne && !document.hidden) Dzwiek.glos(z, { sila: 0.04 + 0.9 * glosno ** 2, pan: (MAPA[c].c[0] - L[0]) / 350, czas: 3.4 }); };
      const iv = setInterval(() => { if (++licz % 5 === 0) wolaj(); }, 1000); S.sprzataj(() => clearInterval(iv));
      const dalej = () => {
        if (++i >= kol.length) { if (pkt >= 14) S.stado('dzioborozec'); return S.koniec({ wynik: pkt * 5, tekst: `${pkt} z 20 punktów` }); }
        c = kol[i]; z = zw[i]; trop = 1; teksty = TROPY(); wolne = true; licz = 2;
        S.mapa.czysc(); S.przygas(); noc.classList.remove('dzien'); S.postep(i, kol.length); S.pytanie('Kto się tu ukrył?', STADO[z].n);
        S.info('Przesuwaj latarkę i słuchaj. Dotknij kraju, w którym jest zwierzę.'); rysuj(); sluchaj(); wolaj();
      };
      S.mapa.o.klik = (k) => {
        if (!wolne) return;
        if (k === 'EH') return S.info(SPORNA);
        if (k !== c) {
          S.pomylka(k, false);
          S.info(`${nazwa(k)}: tu nikogo nie ma. Głos dochodzi z tej strony: ${kierunek(k, c)}, około ${Math.max(1, Math.round(odl(k, c) * KM_NA_JEDNOSTKE / 100)) * 100} km stąd.`, 'zle');
          return nastepny();
        }
        wolne = false; pkt += 5 - trop; S.odpowiedz(c, true, true); S.mapa.klasa(c, 'cel', false);
        S.mapa.wszyj(c); S.mapa.podpis(c, nazwa(c), 14, 'jasny'); noc.classList.add('dzien'); S.mapa.ikona(z, c, 74); Dzwiek.glos(z, { sila: 0.9 });
        rysuj(); $('.tropy', p).innerHTML = `<p>${KRAJE[c].f}</p>`; S.pytanie(`${STADO[z].n} jest tutaj`, nazwa(c));
        S.info(`Masz ${5 - trop} ${odmiana(5 - trop, 'punkt', 'punkty', 'punktów')}.`, 'ok'); S.przycisk('Dalej', dalej);
      };
      dalej(); { const r = S.mapa.el.getBoundingClientRect(); swiec(r.left + r.width / 2, r.top + r.height / 2); }
    },
  },
};
