import subprocess, sys, pathlib, re
def classify(paths):
    if paths and all(p.startswith("assets/financas/") and p.endswith((".css",".webp",".png",".svg")) for p in paths):
        return "N1"
    if paths and all(p.startswith("assets/financas/") and p.endswith((".css",".webp",".png",".svg",".js")) for p in paths):
        return "N2"
    return "N3"
if __name__ == "__main__":
    before=sys.argv[1]
    if not re.fullmatch(r"[0-9a-f]{40}",before) or before=="0"*40:
        print("N3"); sys.exit(0)
    try:
        paths=subprocess.check_output(["git","diff","--name-only","--no-renames","-z",before,"HEAD"]).decode().split("\0")
        print(classify([p for p in paths if p]))
    except subprocess.CalledProcessError:
        print("N3")
