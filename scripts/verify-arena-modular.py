import hashlib,json,pathlib
p=pathlib.Path('assets/arena/portal-v2/')
m=json.loads((p/'manifesto.json').read_text())
for name,expected in m['files'].items():
    assert hashlib.sha256((p/name).read_bytes()).hexdigest()==expected,name
print('Verified',len(m['files']),'original SHA-256 hashes')
