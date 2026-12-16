from pathlib import Path
import shutil, subprocess, sys
out = Path('_site')
out.mkdir(exist_ok=True)
shutil.copy2('index.html', out/'index.html')
shutil.copytree('assets', out/'assets', dirs_exist_ok=True)
subprocess.run([sys.executable, 'scripts/prepare-arena-approved.py'], check=True)
for name in ('index.html','arena-portal-v2.html','Tharis_Doom_PE_Arena_Portal_V2_Matriz_PvE_PvP_Homologada.webp'):
    assert (out/name).read_bytes() == Path(name).read_bytes(), name
