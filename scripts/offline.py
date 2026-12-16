"""Create a self-contained, file:// compatible build without changing the source tree."""
import base64
import json
import sys
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
output = Path(sys.argv[1] if len(sys.argv) > 1 else 'Mah-in-zerjavica-3D.zip')
main = (root / 'index.html').read_text(encoding='utf-8')
vendor = '<script src="assets/vendor/three-r180.min.js"></script>'
assert main.count(vendor) == 1
# file:// origins can be opaque to WebGL. Use same-document texture data instead.
main = main.replace(vendor, '<script src="js/embedded.js"></script>\n' + vendor)
textures = {
    p.stem: 'data:image/webp;base64,' + base64.b64encode(p.read_bytes()).decode('ascii')
    for p in sorted((root / 'assets/materials').glob('*.webp'))
}
assert len(textures) == 18
include = [
    'docs/primerjava.html', 'docs/primerjava.js', 'docs/*.jpg',
    'legacy.html', 'css/*.css', 'js/game.js', 'js/audio.js', 'js/dolina/*.js',
    'assets/vendor/three*', 'assets/fonts/*', 'assets/audio/*', 'assets/world-v3/*',
    'assets/visual-target/kozolec-crossroads-v2.png', 'docs/3D.md', 'docs/PROMPT-3D.md',
]
with zipfile.ZipFile(output, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    z.writestr('index.html', main)
    z.writestr('js/embedded.js', 'window.mahEmbedded=' + json.dumps(textures) + ';\n')
    z.writestr('PREBERI.txt', """Mah in žerjavica

Razširi celoten ZIP v eno mapo in odpri index.html v Chrome, Edge ali Firefox.
Za 3D vklopi strojno pospeševanje. Za 2D odpri legacy.html.
Za vse učinke v nastavitvah izberi Kakovost 3D → Visoko.
Če je igra počasna, izberi Samodejno ali Varčno.
Za primerjavo s prvo 3D izdajo odpri docs/primerjava.html.

W in S za hojo naprej in nazaj. A in D za obrat. C preklopi počep.
Kamera sledi Kresniku. Puščici gor in dol spreminjata naklon.
E za pogovor, vhod in razgled. Drži E za sekanje in kopanje rude.
Tab za preklop med bližnjimi cilji.
F ali levi klik za napad. Preslednica za skok. 1 ali H za hrano.
Drži za zaporedne zamahe. V legacy.html ostaja E za pogovor.
J odpre dnevnik, I nahrbtnik, M zemljevid.
Q za klic zmaja in pristanek. Med letom drži preslednico za dvig in C za spust.
Esc odpre meni. V razdelku Naloži igro izbereš režo in Shrani.

Napredek ostane v brskalniku. Zasebno okno, drug naslov ali premik
mape lahko onemogočijo dostop do shranjenih iger. Za najbolj zanesljivo
shranjevanje vedno odpri isti naslov prek lokalnega spletnega strežnika.

Glasbene zasluge so v assets/audio/CREDITS.md, ostale v docs/3D.md.
""")
    for pattern in include:
        matches = sorted(root.glob(pattern))
        if not matches:
            raise FileNotFoundError(pattern)
        for p in matches:
            if p.is_file():
                z.write(p, p.relative_to(root).as_posix())
print(output, output.stat().st_size, 'bytes')
