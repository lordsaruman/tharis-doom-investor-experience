import pathlib, zipfile, re, shutil
root=pathlib.Path('_site')
archive=pathlib.Path('assets/arena_integracao_v3 (1).zip')
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    files=[n for n in z.namelist() if not n.endswith('/')]
    for n in files:
        p=pathlib.PurePosixPath(n)
        assert not p.is_absolute() and '..' not in p.parts
        if 'arena-v3' in p.parts and p.suffix.lower()=='.png':
            dest=root/'assets/arena-v3'/p.name
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_bytes(z.read(n))
            assert dest.read_bytes().startswith(b'\x89PNG\r\n\x1a\n')
    css=[n for n in files if pathlib.PurePosixPath(n).name=='arena-v3.css']
    layers=[n for n in files if pathlib.PurePosixPath(n).name=='layers.html']
    assert len(css)==len(layers)==1
    s=z.read(css[0]).decode()
    markup=z.read(layers[0]).decode().strip()
    assert len(list((root/'assets/arena-v3').glob('*.png')))==14
    assert '<script' not in markup.lower() and 'onclick' not in markup.lower()
    assert s.count('{')==s.count('}')
    (root/'assets/arena-v3.css').write_text(s)
    html=(root/'index.html').read_text()
    old='<span aria-hidden="true" class="td-motion-fire"></span><span aria-hidden="true" class="td-motion-cloth"></span>'
    assert html.count(old)==1
    assert "'" not in markup
    markup=markup.replace('\n',' ').replace('\r',' ')
    html=html.replace(old,markup,1)
    html=html.replace('</head>','<link rel="stylesheet" href="assets/arena-v3.css?v=3"></head>',1)
    (root/'index.html').write_text(html)
    (root/'assets/arena_integracao_v3 (1).zip').unlink()
