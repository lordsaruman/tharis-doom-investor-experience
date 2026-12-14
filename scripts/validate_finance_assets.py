from pathlib import Path
import re, xml.etree.ElementTree as ET
root=Path("assets/financas")
css=(root/"financas.css").read_text()
assert css.count("{")==css.count("}")
for name in re.findall(r"url\(['\"]?([^)'\"]+)['\"]?\)",css):
    if not name.startswith(("data:","http:","https:","#")):
        assert (root/name).is_file(),name
for p in root.glob("*.svg"): ET.parse(p)
for p in root.glob("*.webp"):
    b=p.read_bytes(); assert b[:4]==b"RIFF" and b[8:12]==b"WEBP",p
print("Finance asset structure passed")
