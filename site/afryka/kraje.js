// Dane krajów: n = nazwa, r = region, f = ciekawostka.
// Podział na regiony jest umowny (ONZ zalicza np. Zambię do Afryki Wschodniej).
const REGIONY = {
  ALL: 'Cała Afryka',
  N: 'Północna',
  W: 'Zachodnia',
  C: 'Środkowa',
  E: 'Wschodnia',
  S: 'Południowa',
};

const KRAJE = {
  DZ: { r: 'N', n: 'Algieria', f: 'To największy kraj Afryki. Ponad cztery piąte jego powierzchni zajmuje Sahara.' },
  EG: { r: 'N', n: 'Egipt', f: 'Kanał Sueski łączy tu Morze Śródziemne z Morzem Czerwonym.' },
  LY: { r: 'N', n: 'Libia', f: 'Stoją tu ruiny Leptis Magna, jednego z najlepiej zachowanych miast rzymskich.' },
  MA: { r: 'N', n: 'Maroko', f: 'W Fezie działa Al-Karawijjin, jedna z najstarszych uczelni świata.' },
  SD: { r: 'N', n: 'Sudan', f: 'Jest tu więcej piramid niż w Egipcie, ale są one mniejsze.' },
  TN: { r: 'N', n: 'Tunezja', f: 'Leży tu najdalej na północ wysunięty punkt Afryki. Tu też stała starożytna Kartagina.' },

  BJ: { r: 'W', n: 'Benin', f: 'Wioska Ganvié stoi na palach na środku jeziora Nokoué.' },
  BF: { r: 'W', n: 'Burkina Faso', f: 'Nazwa kraju oznacza „ojczyzna prawych ludzi”.' },
  CI: { r: 'W', n: 'Wybrzeże Kości Słoniowej', f: 'Żaden kraj na świecie nie produkuje więcej kakao.' },
  CV: { r: 'W', n: 'Republika Zielonego Przylądka', f: 'To wyspy wulkaniczne. Najwyższy szczyt, Pico do Fogo, jest czynnym wulkanem.' },
  GM: { r: 'W', n: 'Gambia', f: 'To najmniejszy kraj na lądzie Afryki. Ciągnie się wąskim pasem wzdłuż rzeki Gambia.' },
  GH: { r: 'W', n: 'Ghana', f: 'Stąd pochodzi kente, wzorzysta tkanina zszywana z wąskich pasków.' },
  GN: { r: 'W', n: 'Gwinea', f: 'Ma tu źródła Niger, trzecia pod względem długości rzeka Afryki.' },
  GW: { r: 'W', n: 'Gwinea Bissau', f: 'Na wyspach Bijagós żyją hipopotamy, które wchodzą do słonej wody.' },
  LR: { r: 'W', n: 'Liberia', f: 'Kraj założyli w XIX wieku wyzwoleni niewolnicy z Ameryki. Nazwa pochodzi od słowa „wolność”.' },
  ML: { r: 'W', n: 'Mali', f: 'Wielki Meczet w Dżenne to największa na świecie budowla z suszonej gliny.' },
  MR: { r: 'W', n: 'Mauretania', f: 'Przez pustynię jeździ tu pociąg z rudą żelaza, który ma ponad 2 km długości.' },
  NE: { r: 'W', n: 'Niger', f: 'Żyją tu ostatnie na wolności żyrafy zachodnioafrykańskie.' },
  NG: { r: 'W', n: 'Nigeria', f: 'Mieszka tu najwięcej ludzi ze wszystkich krajów Afryki: ponad 200 milionów.' },
  SN: { r: 'W', n: 'Senegal', f: 'Przy Dakarze leży najdalej na zachód wysunięty punkt lądu Afryki.' },
  SL: { r: 'W', n: 'Sierra Leone', f: 'Nazwa pochodzi od portugalskich słów oznaczających „Lwie Góry”.' },
  TG: { r: 'W', n: 'Togo', f: 'Kraj jest bardzo wąski: jego wybrzeże ma tylko około 56 km.' },

  AO: { r: 'C', n: 'Angola', f: 'Prowincja Kabinda jest oddzielona od reszty kraju. Znajdź ją nad ujściem rzeki Kongo.' },
  TD: { r: 'C', n: 'Czad', f: 'Kraj ma nazwę od jeziora Czad, które od lat 60. XX wieku bardzo się zmniejszyło.' },
  CD: { r: 'C', n: 'Demokratyczna Republika Konga', f: 'Tylko tutaj żyje na wolności okapi, krewny żyrafy z pasami na nogach.' },
  GA: { r: 'C', n: 'Gabon', f: 'Lasy zajmują ponad cztery piąte kraju. Żyją w nich słonie leśne i goryle.' },
  GQ: { r: 'C', n: 'Gwinea Równikowa', f: 'To jedyny kraj Afryki, w którym język hiszpański jest językiem urzędowym.' },
  CM: { r: 'C', n: 'Kamerun', f: 'Nazywają go „Afryką w miniaturze”: ma plaże, góry, sawannę, pustynię i las równikowy.' },
  CG: { r: 'C', n: 'Kongo', f: 'Granica z Demokratyczną Republiką Konga biegnie rzeką Kongo, najgłębszą rzeką świata.' },
  CF: { r: 'C', n: 'Republika Środkowoafrykańska', f: 'Na polanę Dzanga Bai w lesie przychodzą codziennie dziesiątki słoni leśnych.' },
  ST: { r: 'C', n: 'Wyspy Świętego Tomasza i Książęca', f: 'Przez małą wyspę Rolas przechodzi równik.' },

  BI: { r: 'E', n: 'Burundi', f: 'Taniec z królewskimi bębnami jest na liście dziedzictwa UNESCO.' },
  DJ: { r: 'E', n: 'Dżibuti', f: 'Jezioro Assal to najniżej położone miejsce Afryki: około 155 m poniżej poziomu morza.' },
  ER: { r: 'E', n: 'Erytrea', f: 'Asmara jest na liście UNESCO dzięki nowoczesnej architekturze z lat 30. XX wieku.' },
  ET: { r: 'E', n: 'Etiopia', f: 'Etiopski kalendarz ma 13 miesięcy. Stąd pochodzi też kawa.' },
  KE: { r: 'E', n: 'Kenia', f: 'Co roku do Masai Mara przychodzą z Tanzanii ogromne stada antylop gnu i zebr.' },
  RW: { r: 'E', n: 'Rwanda', f: 'Nazywają ją „krajem tysiąca wzgórz”. W górach żyją goryle górskie.' },
  SC: { r: 'E', n: 'Seszele', f: 'To najmniejszy kraj Afryki. Na atolu Aldabra żyją żółwie olbrzymie.' },
  SO: { r: 'E', n: 'Somalia', f: 'Ma najdłuższe wybrzeże ze wszystkich krajów na lądzie Afryki.' },
  SS: { r: 'E', n: 'Sudan Południowy', f: 'To najmłodszy kraj Afryki. Powstał w 2011 roku.' },
  TZ: { r: 'E', n: 'Tanzania', f: 'Stoi tu Kilimandżaro (5895 m), najwyższa góra Afryki.' },
  UG: { r: 'E', n: 'Uganda', f: 'W mieście Jinja Nil Biały wypływa z Jeziora Wiktorii.' },

  BW: { r: 'S', n: 'Botswana', f: 'Rzeka Okawango nie wpada tu do morza. Kończy się wielką deltą na pustyni.' },
  SZ: { r: 'S', n: 'Eswatini', f: 'Do 2018 roku kraj nazywał się Suazi. Rządzi w nim król.' },
  KM: { r: 'S', n: 'Komory', f: 'W morzu przy wyspach żyje latimeria, ryba uważana kiedyś za wymarłą od milionów lat.' },
  LS: { r: 'S', n: 'Lesotho', f: 'Ze wszystkich stron otacza je Republika Południowej Afryki. Cały kraj leży powyżej 1000 m.' },
  MG: { r: 'S', n: 'Madagaskar', f: 'To ojczyzna lemurów. Prawie wszystkie zwierzęta tej wyspy nie żyją nigdzie indziej.' },
  MW: { r: 'S', n: 'Malawi', f: 'W jeziorze Malawi żyje więcej gatunków ryb niż w jakimkolwiek innym jeziorze.' },
  MU: { r: 'S', n: 'Mauritius', f: 'Żył tu dodo, duży ptak, który nie umiał latać. Wyginął w XVII wieku.' },
  MZ: { r: 'S', n: 'Mozambik', f: 'Na fladze tego kraju są karabin, motyka i książka.' },
  NA: { r: 'S', n: 'Namibia', f: 'Namib to jedna z najstarszych pustyń świata. Niektóre wydmy mają ponad 300 m.' },
  ZA: { r: 'S', n: 'Republika Południowej Afryki', f: 'W Parku Krugera żyje cała „wielka piątka”: lew, lampart, słoń, nosorożec i bawół.' },
  ZM: { r: 'S', n: 'Zambia', f: 'Wodospady Wiktorii nazywają się tu Mosi-oa-Tunya, czyli „dym, który grzmi”.' },
  ZW: { r: 'S', n: 'Zimbabwe', f: 'Kraj ma nazwę od Wielkiego Zimbabwe, ruin średniowiecznego miasta z kamienia.' },
};

const WYSPY = ['CV', 'KM', 'MU', 'ST', 'SC', 'MG'];

// Zwierzęta w stadzie: n = nazwa, jak = co trzeba zrobić, żeby zwierzę przyszło.
const STADO = {
  perlica: { n: 'Perlica', jak: 'Ukończ pierwsze ćwiczenie.' },
  hipopotam: { n: 'Hipopotam', jak: 'Wszyj w tkaninę 5 krajów.' },
  zebra: { n: 'Zebra', jak: 'Odpowiedz dobrze 10 razy z rzędu.' },
  hiena: { n: 'Hiena', jak: 'Pomyl się 10 razy. Każdy, kto się uczy, robi błędy.' },
  slon: { n: 'Słoń', jak: 'Znajdź najkrótszą trasę w Wielkiej wędrówce.' },
  pawian: { n: 'Pawian', jak: 'Ukończ Karawanę z najwyżej 3 pomyłkami.' },
  szympans: { n: 'Szympans', jak: 'Znajdź bez pomyłki sąsiadów 5 krajów w jednej grze.' },
  bielik: { n: 'Bielik', jak: 'Ukończ Tropiciela bez pomyłki.' },
  lew: { n: 'Lew', jak: 'Znajdź 12 krajów w Ucieczce przed lwem.' },
  dzioborozec: { n: 'Dzioborożec', jak: 'Zdobądź 14 punktów w Nocnym safari.' },
  pingwin: { n: 'Pingwin', jak: 'Wskaż poprawnie wszystkie 6 krajów wyspiarskich.' },
};
