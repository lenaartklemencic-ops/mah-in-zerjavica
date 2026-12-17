# Mah in žerjavica

![Kresnik v Jelševi vasi, posnetek med igro](docs/dolina-3d.jpg)

[Igraj v brskalniku](https://mah-in-zerjavica-3d.vercel.app/)

Slovenska fantazijska igra vlog v brskalniku. Izdaja 3D doline v WebGL 2 prinaša gostejše rastje, prenovljene hiše, gibanje plašča, sončne žarke in odseve na vodi. Stari 2D prikaz je v `legacy.html`. Razišči veliko dolino z gozdovi, reko, polji, gorami, vilinskim gajem,
škratovskimi dvoranami, jamami, ruševinami in goblinskima taboroma.

Glavno pot sestavljajo **Tri barve prepira**, **Srebrni glas
Zlatoroga**, **Velesova senca**, **Perunov ukradeni grom** in **Nevesta iz
globine**. Vključuje napredovanje orožja, notranjosti, tri reže za shranjevanje,
dinamično vreme in [sedem regionalnih skladb](assets/audio/CREDITS.md).

V dnevniku je še [dvanajst pripovedk in navodila za raziskovanje](docs/3D.md). Prva se začne pri Zelenem Juriju v Jelševi vasi. Pri pevki Zdeslavi se pozanimaj o Kralju Matjažu. Srebrni petelin v Kresnikovem ponuja hrano in hišni remi s tremi računalniškimi soigralci.

Za »Orlovo gnezdo« poišči planšarico Zalo v Matjaževem na severu. Pot do gnezda se odcepi pred kraljevo jamo. V dnevniku pod »Pokrajine« izberi Tihi marost. Čolnarka Breda ti pove, kje sta v plitvinah skrita zaklada.

## Zagon

V korenu repozitorija zaženi `python3 -m http.server 8123 --bind 127.0.0.1` in odpri [igro](http://127.0.0.1:8123/index.html). Odvisnosti za igranje so že lokalno vključene. Izklopljen WebGL samodejno preklopi na 2D.

Za prenosljivo izdajo uporabi `python3 scripts/offline.py`. Razširi ZIP in odpri `index.html`. Izdaja v ZIP-u ima vgrajene teksture za odpiranje neposredno z diska.

[Primerjava grafike z drsnikom](docs/primerjava.html) · [Izvedbeni prompt](docs/PROMPT-3D.md) · [Grafika, meritve, testi in licence](docs/3D.md) · [Uvodni prizor](docs/ognjisce.jpg)

## Kontrole

Kresnik se obrača v smer hoje. Pogled ostane usmerjen po tvoji izbiri. Med zaklepom tarče se Kresnik obrača proti njej.

V glavnem meniju izberi slovenščino ali angleščino. Isti napredek lahko nadaljuješ v obeh jezikih. S tipko J odpri dnevnik in sledi zlatemu rombu do Miroslave.

- `W / S` — naprej in nazaj
- `← / →` in `↑ / ↓` ali vlečenje z desnim gumbom miške — vrtenje kamere za 360° in naklon
- `A / D` — hoja levo in desno glede na pogled kamere
- `R` — pogled za Kresnikom, sprostitev tarče za tri sekunde
- `C` — počep ali vzravnava
- Preslednica — skok
- `1`, `H` ali klik na kruh — pojej primerno hrano iz nahrbtnika
- `2` — Kresnica, svetlobni urok s trisekundnim premorom
- `J` — dnevnik in izbira cilja, tudi trgovine Pri Bogdani v Kresnikovem
- `F` ali levi klik — napad. Drži za zaporedne zamahe.
- `E` — pogovor, nadaljevanje dialoga, pobiranje, vrata in razgledi. S tipko `4` izberi kramp ali s `5` sekiro in za delo drži `E`. Bližnji sovražnik prekine delo. Po boju za nadaljevanje znova pritisni E.
- `I` — nahrbtnik s filtri za opremo, hrano in surovine, veščine, dnevnik in izdelava
- `E` pri osvetljenih stopnicah v hiši — spust v enega od 30 kletnih labirintov
- `M` ali klik na mali zemljevid — veliki zemljevid na pergamentu. V labirintu vidiš prehojeno pot in cilj.
- `Esc` — zapri odprto okno ali odpri meni z nastavitvami in shranjevanjem
- `Tab` — preklopi med bližnjimi cilji za interakcijo
- `Q` pokliče Lintverna ali sproži pristanek. `W` pospešuje, `S` zavira, `A / D` zavijata. Preslednica za vzpon, kratek `C` za preval, drži `C` za spust do tal.
- Po nalogi Dar žalik žene tipka `3` prikliče Vilinsko roso. Z `E` potrdiš tudi napredovanje ali prevzem zaklada.

Pod **Nastavitve** lahko prerazporediš tipke. Izberi naklon kamere, razdaljo, kakovost slike in zvok. Razdaljo lahko spreminjaš tudi s koleščkom. V tesnih prostorih se pogled dvigne. Na dotik odpreš meni z gumbom ☰ in v njem najdeš tudi nahrbtnik.

Izvirna različica v `legacy.html` ohranja prejšnje tipke, vključno z `E` za interakcijo.

## Plen, oprema in dom

Pri plenu s tipko `E` najprej pobereš bližnje bakrence. Preostale predmete in kosti izberi s klikom ali s tipkama `Tab` in `E`. Nahrbtnik ima 20 mest za različne kupe. Denar, osnovno orodje in zaloge za pot imajo svoj prostor. Z `I` izberi ali shrani opravo za bojevnika, lokostrelca ali čarovnika. V nastavitvah lahko kadar koli spremeniš težavnost.

V dnevniku `J` izberi **Po sledeh v blatu**. Živana v Jelševi vasi išče hrta Lumija. Po končani nalogi ti bo pomagal v boju. Pod **Lasten dom** najdeš tri gozdne jase. Na eni lahko iz 12 kosov lesa in 4 kosov rude zgradiš kočo. Po gradnji parcele ne moreš več zamenjati.

## Shranjevanje in zasebnost

- Igra nima uporabniških računov, baze, analitike ali obrazcev.
- V različici 3D se igra med igranjem samodejno shrani vsakih devet sekund, ob pomembnih dejanjih in ob odhodu. Isti brskalnik na istem naslovu obnovi zadnji zapis iz `localStorage`.
- Ročne shranjene reže so samo v `localStorage` igralčevega brskalnika.
- Save podatki se ne pošiljajo na strežnik in niso dostopni drugim igralcem.
- Zavihek ima tudi svojo kopijo v `sessionStorage`. Napredek ostane v tem profilu brskalnika do izbrisa podatkov strani. Če igraš na več zavihkih, zadnji zapis nadomesti prejšnjega.
