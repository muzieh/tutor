// Wyprawy: bohater idzie po mapie, a gracz nazywa dzisiejszy kraj na każdym etapie.
// Etap: k = kraj, p = droga do tego miejsca (punkty mapy), z = na czym jedzie,
// t = opowieść przed odpowiedzią (bez nazwy kraju), d = co było dalej, pyt = inne pytanie niż zwykle.

// Postacie na zwierzętach i pojazdy, narysowane do tych dwóch wypraw. Wszystkie patrzą w prawo.
const DZIECI = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-62 60L-50-95Q0-140 50-95L62 60z"/><circle cy="-160" r="46"/><path d="M-88-178Q-52-190-50-205Q-40-250 0-250T50-205Q52-190 88-178z"/>
  <path d="M130 60L158-70Q190-105 222-70L250 60z"/><circle cx="190" cy="-125" r="40"/><path d="M118-138Q150-150 160-168Q190-190 220-168Q230-150 262-138z"/><path d="M152-120Q135-70 150-45L172-80z"/></g>`;
SYLWETKI.dzieciNaWielbladzie = { v: '0 -330 1536 1512', f: 0, s: SYLWETKI.wielblad.s + DZIECI(560, 40, 1.15) };
SYLWETKI.dzieciNaSloniu = { v: '0 -290 1536 1280', f: 1, s: SYLWETKI.slon.s + DZIECI(800, 0, 1) };
SYLWETKI.rower = { v: '0 0 220 190', f: 0, s: `<g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><circle cx="46" cy="144" r="38"/><circle cx="172" cy="144" r="38"/><path d="M46 144L78 92L148 88L108 144zM78 92L108 144M172 144L146 76L162 70M70 84H88"/></g><path d="M66 84L84 82Q92 62 112 48L128 60L150 72L156 64L136 48L122 26Q104 24 92 40Q74 60 66 84z"/><path d="M70 78L92 80L116 104L112 142L124 146L122 152L102 150L102 112z"/><circle cx="126" cy="16" r="12"/><path d="M106 12Q112 10 114 4Q126-6 138 4Q140 10 148 13z"/><path d="M14 74h42v26H14z"/>` };
SYLWETKI.lodz = { v: '0 0 220 150', f: 0, s: '<path d="M6 96Q110 116 214 88Q200 134 160 136H60Q22 134 6 96z"/><path d="M84 104L92 58Q104 44 118 56L126 104z"/><circle cx="108" cy="34" r="14"/><path d="M84 30Q92 28 94 20Q108 8 122 20Q124 28 132 31z"/><path d="M112 62L150 78" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M138 50L172 128" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M24 78h36v22H24z"/>' };

const TRASY = {
  stasinel: {
    start: [171, -397], z: 'dzieciNaWielbladzie', widok: ['EG', 'SD', 'SS', 'ET', 'UG', 'KE'],
    etapy: [
      { k: 'EG', p: [[164, -385], [156.5, -371]], t: 'Koniec XIX wieku. Staś Tarkowski i Nel Rawlison przyjeżdżają z Port Saidu do oazy Fajum, blisko Nilu. Tutaj zostają porwani.', d: 'Porywacze wiozą dzieci na wielbłądach przez pustynię, daleko na południe.' },
      { k: 'SD', p: [[138, -330], [155, -280], [172, -240], [178, -210], [190.6, -187.7]], t: 'Po bardzo długiej drodze dzieci trafiają do Omdurmanu, do Mahdiego. Staś odmawia przyjęcia jego wiary.', d: 'Omdurman leży naprzeciw Chartumu, tam gdzie Nil Biały łączy się z Nilem Błękitnym.' },
      { k: 'SS', p: [[189, -160], [196, -130], [189.3, -109]], t: 'Dzieci jadą dalej, w górę Nilu Białego, do Faszody. Miasto jest spalone.', d: 'Faszoda nazywa się dziś Kodok. Potem Staś uwalnia siebie, Nel, Kalego i Meę.' },
      { k: 'UG', z: 'dzieciNaSloniu', p: [[198, -80], [205, -46], [217, -14]], pyt: 'Gdzie leży Karamoja?', t: 'Dzieci mieszkają w wielkim baobabie, który nazwały „Kraków”. Potem idą dalej ze słoniem Kingiem. Z Góry Lindego widzą góry Karamojo.', d: 'Karamoja to dziś region na północnym wschodzie Ugandy. Książka nie podaje dokładnej trasy, więc ta część linii jest przybliżona.' },
      { k: 'ET', p: [[232, -24], [243, -16]], pyt: 'Jak dziś nazywa się Abisynia?', t: 'Karawana idzie do kraju Kalego nad wielkim jeziorem. Jezioro leży na południe od Abisynii. Tak dawniej nazywano kraj, który miga na mapie.', d: 'Kali zostaje królem swojego ludu. Do samej Abisynii dzieci nie weszły.' },
      { k: 'KE', p: [[256, -11], [276, 22], [284, 55], [290.5, 80.5]], t: 'Dzieci chcą dojść do oceanu. Na suchej ziemi kończy się woda. Ratują je kapitan Glen i doktor Clary, a podróż kończy się w Mombasie.', d: 'W Mombasie dzieci spotykają swoich ojców.' },
    ],
  },
  nowak: {
    start: [-57, -412], z: 'rower', widok: null,
    etapy: [
      { k: 'LY', p: [[-40, -396], [0, -380], [24, -400], [60, -396]], t: 'Jest listopad 1931 roku. W Trypolisie Kazimierz Nowak wsiada na rower. Chce przejechać Afrykę aż do jej południowego końca.', d: 'Kraj był wtedy włoską kolonią. Nowak robił w drodze zdjęcia i pisał o podróży do gazet.' },
      { k: 'EG', p: [[110, -392], [160.4, -380.9], [158, -340]], t: 'Dojeżdża nad Nil, mija Kair i skręca na południe.', d: 'Od tej chwili długo jedzie w stronę źródeł Nilu.' },
      { k: 'SD', p: [[170, -290], [171, -268], [208.6, -216.1], [191.3, -187]], t: 'Na pustyni musi wsiąść do pociągu, chociaż tego nie chce. Potem znowu jedzie rowerem, przez Chartum.', d: 'Pociągiem przejechał 620 km, z Wadi Halfa do Atbary.' },
      { k: 'SS', p: [[196, -140], [183.3, -103.9]], t: 'Jedzie wzdłuż Nilu Białego przez Malakal. Mieszka tu lud Szylluków.', d: 'Wtedy ta ziemia należała do Sudanu. Osobny kraj powstał dopiero w 2011 roku.' },
      { k: 'CD', p: [[180, -60], [170, -20], [152, 18]], t: 'Dalej droga prowadzi przez lasy, w pobliżu wysokich gór Ruwenzori.', d: 'Nazywał się wtedy Kongo Belgijskie. Nowak jeszcze tu wróci.' },
      { k: 'RW', p: [[150, 40], [159, 54]], t: 'Odwiedza mały, górzysty kraj i jest na dworze jego króla.', d: 'O wizycie na dworze napisał osobny reportaż.' },
      { k: 'ZM', p: [[148, 80], [140, 130], [127, 185.8], [115, 222]], t: 'Mija miasto Elisabethville, które dziś nazywa się Lubumbashi, i jedzie dalej na południe.', d: 'Nazywał się wtedy Rodezja Północna.' },
      { k: 'ZW', p: [[106, 262], [137.6, 298]], t: 'Przekracza wielką rzekę Zambezi.', d: 'Nazywał się wtedy Rodezja Południowa. Część drogi Nowak pokonał po nasypie kolejowym.' },
      { k: 'ZA', p: [[149, 325], [128.5, 375], [80, 430], [26, 488]], t: 'Pod koniec kwietnia 1934 roku dociera do Przylądka Igielnego. To najdalej na południe wysunięty punkt Afryki. Cel osiągnięty!', d: 'Nowak nie wraca statkiem. Postanawia przejechać Afrykę jeszcze raz, w drugą stronę.' },
      { k: 'NA', z: 'kon', p: [[8, 478], [2, 430], [-2, 380], [-11.8, 331.8]], t: 'Rower się psuje. Polak Mieczysław Wiśniewski daje Nowakowi konia, który nazywa się Ryś.', d: 'Kraj nazywał się wtedy Afryka Południowo-Zachodnia.' },
      { k: 'AO', p: [[-10, 270], [-6.7, 196.9]], t: 'Jedzie konno na północ. Potem oddaje konie i dalej płynie czółnem po rzece Kasai.', d: 'Była to wtedy portugalska kolonia.' },
      { k: 'CD', z: 'lodz', p: [[30, 170], [43, 130], [10, 100], [-14, 78], [-29, 82]], t: 'W 1935 roku płynie około 1100 km własną łodzią. Łódź nazywa się „Maryś”, od imienia jego żony.', d: 'Popłynął rzekami Lulua, Kasai i Kongo, aż do Leopoldville. To dzisiejsza Kinszasa.' },
      { k: 'CG', z: 'rower', p: [[-38, 80], [-36, 58]], t: 'Na drugim brzegu rzeki leży Brazzaville.', d: 'Była to część Francuskiej Afryki Równikowej. Stąd Nowak jedzie na północ.' },
      { k: 'TD', p: [[-8, 10], [4, -34], [-14, -90], [-36, -136]], t: 'Dociera do miasta Fort Lamy i nad wielkie jezioro na skraju Sahary.', d: 'Fort Lamy to dzisiejsza Ndżamena.' },
      { k: 'NE', z: 'wielblad', p: [[-46, -160], [-66, -172], [-119.6, -166], [-131.3, -204.4]], t: 'Zaczyna się Sahara. Nowak podróżuje teraz z wielbłądem, który niesie też jego rower.', d: 'Podróż z karawaną przez pustynię trwała pięć miesięcy.' },
      { k: 'DZ', z: 'rower', p: [[-160, -270], [-165, -340], [-151.2, -405.9], [-168, -462]], t: 'W oazie Wargla znowu wsiada na rower. Zostało około 1000 km do Morza Śródziemnego.', d: 'W listopadzie 1936 roku był w Algierze. W pięć lat przebył około 40 tysięcy kilometrów.' },
    ],
  },
};

function wyprawa(id) {
  return (S) => {
    const { start, z, widok, etapy } = TRASY[id]; let i = -1, e, opcje = [], wolne = false, slad = [start], ikona, srodek, podpis;
    const linie = ['slad tlo', 'slad'].map((k) => { const l = S.mapa.linia([], k); return l; });
    const rysuj = (p) => linie.forEach((l) => l.setAttribute('points', [...slad, ...(p ? [p] : [])].map((q) => q.join()).join(' ')));
    const box = S.pod('<p class="opowiesc" aria-live="polite"></p><div class="opcje"></div>'), o = $('.opcje', box), op = $('.opowiesc', box);
    if (widok) S.mapa.pokaz(widok, false);
    const nowaIkona = (nz) => { if (srodek === nz) return; srodek = nz; const p = ikona ? [ikona.X, ikona.Y] : start; ikona?.usun(); ikona = S.mapa.ikona(nz, p, 72); };
    nowaIkona(z);
    const dalej = () => {
      if (++i >= etapy.length) return S.koniec();
      e = etapy[i]; S.postep(i, etapy.length); if (e.z) nowaIkona(e.z);
      S.pytanie(`Etap ${i + 1}`, e.pyt || 'Jaki to kraj?'); S.info(''); op.textContent = e.t;
      opcje = czteryNazwy(e.k); o.innerHTML = opcje.map((k, j) => `<button type="button" data-k="${k}" disabled><kbd>${j + 1}</kbd>${naGuzik(k)}</button>`).join('');
      ikona.idzPo(e.p, (p, zostaje) => { if (zostaje) slad.push(p); rysuj(p); }, () => {
        wolne = true; S.mapa.klasa(e.k, 'cel'); $$('button', o).forEach((b) => (b.disabled = false));
      });
    };
    const wybierz = (k) => {
      if (!wolne) return; wolne = false; const c = e.k, ok = k === c, juz = etapy.slice(0, i).some((x) => x.k === c);
      S.mapa.klasa(c, 'cel', false);
      $$('button', o).forEach((b) => { b.disabled = true; b.classList.toggle('dobra', b.dataset.k === c); b.classList.toggle('zla', b.dataset.k === k && !ok); });
      S.odpowiedz(c, ok); if (!ok) S.pomylka(k);
      S.mapa.wszyj(c, ok ? 0.6 : 0.35); 
      // Na małym ekranie zostaje tylko podpis ostatniego kraju, bo nazwy by się nakładały.
      if (podpis && S.mapa.W < 700) S.mapa.usunPodpis(podpis);
      if (!juz || S.mapa.W < 700) podpis = S.mapa.podpis(c, NAZWY_MAPA[c] || nazwa(c), 12);
      S.pytanie('To jest', nazwa(c)); S.info(ok ? pochwala() : `Nie, ${nazwa(k)} leży w innym miejscu.`, ok ? 'ok' : 'zle'); op.textContent = e.d;
      const ostatni = i === etapy.length - 1; if (ostatni) S.postep(etapy.length, etapy.length);
      S.przycisk(ostatni ? 'Zobacz wynik' : 'Dalej', dalej); $('.akcja .guzik').focus({ preventScroll: true });
    };
    o.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b) wybierz(b.dataset.k); });
    const kl = (ev) => { const k = opcje[+ev.key - 1]; if (k && !ev.ctrlKey && !ev.metaKey) wybierz(k); };
    addEventListener('keydown', kl); S.sprzataj(() => removeEventListener('keydown', kl));
    dalej();
  };
}

Object.assign(GRY, {
  stasinel: {
    n: 'Staś i Nel', z: 'dzieciNaSloniu', kolor: 'braz', opis: '„W pustyni i w puszczy”: idź śladem bohaterów i nazywaj kraje.',
    zasady: 'Idziesz przez Afrykę razem ze Stasiem i Nel z powieści Henryka Sienkiewicza. Na każdym etapie jeden kraj miga na mapie, a Ty wybierasz jego dzisiejszą nazwę. Jest 6 etapów.',
    bezRegionu: true, graj: wyprawa('stasinel'),
  },
  nowak: {
    n: 'Rowerem z Nowakiem', z: 'rower', kolor: 'niebo', opis: 'Prawdziwa podróż Kazimierza Nowaka przez całą Afrykę i z powrotem.',
    zasady: 'Kazimierz Nowak w latach 1931–1936 przebył samotnie około 40 tysięcy kilometrów: rowerem, pieszo, konno, łodzią i na wielbłądzie. Jedź jego śladem i nazywaj dzisiejsze kraje. Jest 16 etapów.',
    bezRegionu: true, graj: wyprawa('nowak'),
  },
});
