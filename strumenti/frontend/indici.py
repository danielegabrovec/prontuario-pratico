from pathlib import Path
import json
import runpy
import subprocess

ROOT = Path(__file__).resolve().parents[2]


def estrai(scrivi):
    dati = subprocess.check_output(["node", str(ROOT / "strumenti/frontend/indici.mjs")])
    for pacchetto in json.loads(dati):
        scrivi(*pacchetto)


if __name__ == "__main__":
    f = runpy.run_path(str(ROOT / "strumenti/indici-api.py"))
    estrai(f["scrivi"])
    file = ROOT / "registro/api.json"
    nuovi = {x["id"] for x in f["indici"]}
    prima = json.loads(file.read_text(encoding="utf8"))
    dati = [x for x in prima if x["id"] not in nuovi] + f["indici"]
    file.write_text(json.dumps(dati, ensure_ascii=False, indent=2)+"\n", encoding="utf8")
