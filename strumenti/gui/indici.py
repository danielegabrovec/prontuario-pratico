"""Firme locali, separate per pacchetto, versione e modulo effettivamente collaudato."""
from pathlib import Path
import json
import runpy
import subprocess
import tomllib

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT/"strumenti/laboratori-gui"


def estrai(scrivi):
    raccogli = runpy.run_path(str(ROOT/"strumenti/rustdoc-atlante.py"))["raccogli"]
    for crate in ("egui","eframe","iced","iced_widget","iced_core","tauri"):
        nome = crate.replace("-", "_")
        lock = BASE/"rust"/"Cargo.lock"
        ver = next(p["version"] for p in tomllib.loads(lock.read_text(encoding="utf8"))["package"] if p["name"]==crate)
        righe = raccogli(nome,ROOT/"tmp/rust-target/doc"/nome)
        scrivi("egui" if nome=="eframe" else nome.split("_")[0],crate+" · rustdoc",ver,"Rust",
               f"https://docs.rs/{crate}/{ver}/{nome}/",righe,prefisso=crate+"-")


if __name__=="__main__":
    f=runpy.run_path(str(ROOT/"strumenti/indici-api.py"))
    estrai(f["scrivi"])
    file=ROOT/"registro/api.json"
    nuovi={x["id"] for x in f["indici"]}
    prima=json.loads(file.read_text(encoding="utf8"))
    dati=[x for x in prima if x["id"] not in nuovi]+f["indici"]
    file.write_text(json.dumps(dati,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
