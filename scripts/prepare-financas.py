from pathlib import Path, PurePosixPath
from zipfile import ZipFile
import hashlib
import json
out=Path('assets/financas')
out.mkdir(parents=True,exist_ok=True)
manifest={}
for name in ('/tmp/f1.zip','/tmp/f2.zip'):
    with ZipFile(name) as z:
        assert z.testzip() is None
        for item in z.infolist():
            p=PurePosixPath(item.filename)
            assert not p.is_absolute() and '..' not in p.parts
            if item.is_dir() or p.suffix.lower() not in ('.webp','.png','.jpg','.jpeg','.json','.txt'): continue
            if 'originais' in p.parts: continue
            rel=PurePosixPath(*p.parts[p.parts.index('financas')+1:]) if 'financas' in p.parts else p
            target=out.joinpath(*rel.parts)
            data=z.read(item)
            if target.exists(): assert target.read_bytes()==data, str(target)
            target.parent.mkdir(parents=True,exist_ok=True)
            target.write_bytes(data)
            manifest[str(target)]=hashlib.sha256(data).hexdigest()
assert len(manifest)>=18, manifest
(out/'extraction-manifest.json').write_text(json.dumps(manifest,indent=2))
