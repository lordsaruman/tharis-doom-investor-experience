import subprocess, sys, re
VISUAL=(".css",".webp",".png",".svg")
ARENA_VISUAL={"assets/arena-logo-metalico.css","assets/arena-portal-ambient.css","assets/arena-proporcoes.css","assets/css/arena-results.css"}
ARENA_UI={"assets/js/arena-history-view.js","assets/js/arena-results.js","assets/js/arena-statistics.js"}
def classify(paths):
    if not paths: return ("N3","all")
    if all(p.startswith("assets/financas/") and p.endswith(VISUAL) for p in paths): return ("N1","finance")
    if all(p.startswith("assets/financas/") and p.endswith(VISUAL+(".js",)) for p in paths): return ("N2","finance")
    if all(p in ARENA_VISUAL for p in paths): return ("N2","arena")
    if all(p in ARENA_VISUAL|ARENA_UI for p in paths): return ("N2","arena")
    return ("N3","all")
def scope(base):
    if not re.fullmatch(r"[0-9a-f]{40}",base): return ("N3","all")
    try:
        subprocess.check_call(["git","merge-base","--is-ancestor",base,"HEAD"])
        raw=subprocess.check_output(["git","diff","--name-status","--no-renames","-z",base,"HEAD"]).decode().split("\0")
        entries=raw[:-1]
        if len(entries)%2 or any(entries[i] not in ("A","M") for i in range(0,len(entries),2)): return ("N3","all")
        return classify(entries[1::2])
    except subprocess.CalledProcessError: return ("N3","all")
if __name__=="__main__": print(*scope(sys.argv[1]))
