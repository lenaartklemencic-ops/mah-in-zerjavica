# Mah in žerjavica

![Kresnik v Jelševi vasi, posnetek med igro](docs/dolina-3d.jpg)

Slovenska fantazijska igra vlog v brskalniku. Druga izdaja 3D doline v WebGL 2 prinaša gostejše rastje, prenovljene hiše, gibanje plašča, sončne žarke in odseve na vodi. Stari 2D prikaz je v `legacy.html`. Razišči veliko dolino z gozdovi, reko, polji, gorami, vilinskim gajem,
škratovskimi dvoranami, jamami, ruševinami in goblinskima taboroma.

Igra vsebuje pet povezanih nalog: **Tri barve prepira**, **Srebrni glas
Zlatoroga**, **Velesova senca**, **Perunov ukradeni grom** in **Nevesta iz
globine**. Vključuje napredovanje orožja, notranjosti, tri reže za shranjevanje,
dinamično vreme in [sedem regionalnih skladb](assets/audio/CREDITS.md).

## Zagon

V korenu repozitorija zaženi `python3 -m http.server 8123 --bind 127.0.0.1` in odpri [igro](http://127.0.0.1:8123/index.html). Odvisnosti za igranje so že lokalno vključene. Izklopljen WebGL samodejno preklopi na 2D.

Za prenosljivo izdajo uporabi `python3 scripts/offline.py`. Razširi ZIP in odpri `index.html`. Izdaja v ZIP-u ima vgrajene teksture za odpiranje neposredno z diska.

[Primerjava grafike z drsnikom](docs/primerjava.html) · [Izvedbeni prompt](docs/PROMPT-3D.md) · [Grafika, meritve, testi in licence](docs/3D.md) · [Uvodni prizor](docs/ognjisce.jpg)

## Kontrole

- `WASD` ali puščice — premikanje
- Vlečenje z miško ali prstom — obračanje kamere. Kolešček spremeni razdaljo.
- `Q` in `R` — zasuk. `C` vrne pogled na sever.
- `I` — nahrbtnik, veščine, dnevnik in izdelava
- `E` — pogovor in interakcija
- `Space` — napad
- `M` — zemljevid in trenutni cilj
- `Esc` — meni, shranjevanje in nalaganje
- `1` — uporabi zdravilno gobo

V meniju **Nastavitve** lahko izbereš samodejno, varčno, uravnoteženo ali visoko kakovost. V labirintu kamera samodejno sledi igralcu od zgoraj.

## Shranjevanje in zasebnost

- Igra nima uporabniških računov, baze, analitike ali obrazcev.
- Samodejni napredek je shranjen samo v `sessionStorage` trenutnega zavihka.
- Ročne shranjene reže so samo v `localStorage` igralčevega brskalnika.
- Save podatki se ne pošiljajo na strežnik in niso dostopni drugim igralcem.
- Nov zavihek začne novo, ločeno sejo; vsak obiskovalec igra svojo kopijo igre.
