import pathlib, zipfile, hashlib, re
root=pathlib.Path('_site')
# V2 uses its own intact matrix and iframe, not the legacy overlay.
if "portalFrame.src='arena-portal-v2.html'" in (root/'index.html').read_text():
    import shutil
    (root/'lobby').mkdir(exist_ok=True)
    for file in ('index.html','app.js','shared.js','service.js'):
        shutil.copyfile(pathlib.Path('lobby')/file,root/'lobby'/file)
    for name in ['arena-portal-v2.html','Tharis_Doom_PE_Arena_Portal_V2_Matriz_PvE_PvP_Homologada.webp']:
        shutil.copyfile(name,root/name)
        assert hashlib.sha256(pathlib.Path(name).read_bytes()).digest()==hashlib.sha256((root/name).read_bytes()).digest()
    print('Arena V2 static resources verified; legacy overlay not applied')
    raise SystemExit(0)
archive=pathlib.Path('assets/arena-entrada-homologada.zip')
dest=root/'assets/arena-approved'
dest.mkdir(parents=True,exist_ok=True)
names=['matrix.webp']+[f'{b}-{s}.png' for b in ['entrar','preparar'] for s in ['normal','hover','pressionado']]+['preview.html']
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert set(z.namelist())==set(names+['SHA256SUMS.txt'])
    sums=dict((n,h) for h,n in (l.split() for l in z.read('SHA256SUMS.txt').decode().splitlines()))
    assert set(sums)==set(names)
    for n in names:
        data=z.read(n)
        assert hashlib.sha256(data).hexdigest()==sums[n]
        if n!='preview.html': (dest/n).write_bytes(data)
    preview=z.read('preview.html').decode()
css=re.search(r'<style>(.*?)</style>',preview,re.S).group(1)
js=re.search(r'<script>(.*?)</script>',preview,re.S).group(1)
# Preserve the approved animation algorithm and artwork, not preview click handlers.
urls=re.findall(r'url\((data:image/[^)]+)\)',css)
assert len(urls)==7
for u,n in zip(urls,names[:7]):
    import base64
    assert base64.b64decode(u.split(',',1)[1])==(dest/n).read_bytes()
    css=css.replace(u,n)
css=css[css.index('main{'):]
css=css.replace('main{','.td-cinematic-actions{',1)
css=re.sub(r'(?<![\w.-])button(?=[:{,])','.td-cinematic-actions button',css)
css=css.replace('.entrar','#tdCinematicEnter').replace('.preparar','#tdCinematicPrepare')
css=css.replace('canvas{','.td-cinematic-actions canvas{').replace('output{','#tdCinematicStatus{').replace(',output',',#tdCinematicStatus')
css += '\n#tdCinematicEntrance .td-cinematic-actions button{left:50%;height:auto;color:transparent;background-color:transparent;box-shadow:none}#tdCinematicEntrance #tdCinematicEnter{width:51%;top:37%;aspect-ratio:735/374}#tdCinematicEntrance #tdCinematicPrepare{width:30%;top:78%;aspect-ratio:621/235}#tdCinematicEntrance .td-cinematic-actions{background-image:url(matrix.webp)}'
js=js.replace("document.querySelector('#c')","document.querySelector('#tdApprovedCanvas')")
js=re.sub(r"im.src='data:image/[^']+';", "im.src='assets/arena-approved/matrix.webp';",js)
js=js.replace('if(!paused)time+=','if(!paused&&c.closest(\'dialog\').open)time+=').replace('let k=paused?0:1;','if(!c.closest(\'dialog\').open){requestAnimationFrame(draw);return}let k=paused?0:1;')
assert 'data:image/' not in js
(dest/'portal.css').write_text(css)
(dest/'portal.js').write_text(js)
html=(root/'index.html').read_text()
old='<span aria-hidden="true" class="td-motion-fire"></span><span aria-hidden="true" class="td-motion-cloth"></span>'
link='<link rel="stylesheet" href="assets/arena-portal-ambient.css?v=motion2">'
assert html.count(old)==html.count(link)==1
html=html.replace(old,'<canvas id="tdApprovedCanvas" width="1648" height="928" aria-hidden="true"></canvas>',1).replace(link,'<link rel="stylesheet" href="assets/arena-approved/portal.css?v=4">',1)
# Inline legacy style is appended dynamically; approved CSS must override it.
(dest/'portal.css').write_text(css+'\n#tdCinematicEntrance .td-cinematic-actions button:hover{background-color:transparent}#tdCinematicEntrance .td-cinematic-actions button{background-size:contain;background-repeat:no-repeat;background-position:center}#tdCinematicEntrance .td-cinematic-actions{container-type:inline-size}#tdCinematicEntrance #tdCinematicEnter{background-image:url(entrar-normal.png)}#tdCinematicEntrance #tdCinematicEnter:hover{background-image:url(entrar-hover.png)}#tdCinematicEntrance #tdCinematicEnter:active{background-image:url(entrar-pressionado.png)}#tdCinematicEntrance #tdCinematicPrepare{background-image:url(preparar-normal.png)}#tdCinematicEntrance #tdCinematicPrepare:hover{background-image:url(preparar-hover.png)}#tdCinematicEntrance #tdCinematicPrepare:active{background-image:url(preparar-pressionado.png)}')
with (dest/'portal.css').open('a') as f: f.write("\n/* Fixed registration; original PNGs remain untouched. */\n#tdCinematicEntrance .td-cinematic-actions button,\n#tdCinematicEntrance .td-cinematic-actions button:hover,\n#tdCinematicEntrance .td-cinematic-actions button:active {\n color:transparent!important;text-shadow:none!important;font-size:0!important;\n transform:translateX(-50%)!important;transition:none!important;\n filter:none!important;box-shadow:none!important;opacity:1!important;\n background-size:100% 100%!important;background-position:center!important;\n}\n#tdCinematicEntrance #tdCinematicEnter {\n clip-path:polygon(0 0,100% 0,100% 100%,0 100%,0 65%,1.6% 65%,1.6% 51%,0 51%);\n}\n#tdCinematicEntrance #tdCinematicEnter:hover {\n mask-image:url(entrar-normal.png);mask-size:100% 100%;mask-repeat:no-repeat;mask-position:center;\n}\n#tdCinematicEntrance #tdCinematicPrepare:hover {\n mask-image:none;\n background-position:center!important;\n}\n#tdCinematicEntrance #tdCinematicEnter:active {background-position:center .42cqw!important}\n#tdCinematicEntrance #tdCinematicPrepare:active {background-position:center .15cqw!important}\n")
with (dest/'portal.css').open('a') as f: f.write("\n#tdCinematicEntrance .td-cinematic-actions .td-arena-wordmark{position:absolute;left:50%;top:7%;width:43%;height:auto;transform:translateX(-50%);display:block;pointer-events:none;z-index:1;object-fit:contain}\n")
logo=root/'assets/arena-wordmark.png'
import struct
raw=logo.read_bytes()
assert raw[:8]==bytes.fromhex('89504e470d0a1a0a') and raw[12:16]==b'IHDR'
w,h,depth,kind=struct.unpack('>IIBB',raw[16:26])
assert (w,h)==(2048,768) and kind==6
canvas='<canvas id="tdApprovedCanvas" width="1648" height="928" aria-hidden="true"></canvas>'
assert html.count(canvas)==1
html=html.replace(canvas,canvas+'<img class="td-arena-wordmark" src="assets/arena-wordmark.png" alt="Tharis Doom TCG" width="2048" height="768">',1)
assert '</body>' in html
html=html.replace('</body>','<script src="assets/arena-approved/portal.js" defer></script></body>',1)
(root/'index.html').write_text(html)
(root/'assets/arena-entrada-homologada.zip').unlink()
oldzip=root/'assets/arena_integracao_v3 (1).zip'
if oldzip.exists(): oldzip.unlink()
print('Approved package: eight SHA256 checks passed; existing navigation retained')
