"""Superficie statica dei moduli installati nel progetto. Non esegue le applicazioni."""
from pathlib import Path
import ast
import json
import runpy
import subprocess
import os
import re
from importlib.metadata import distributions

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT/"strumenti/laboratori-backend"
QUI = Path(__file__).resolve().parent

def flask():
    cartella = BASE/".venv-stabile/Lib/site-packages"
    versione = next(p.version for p in distributions(path=[str(cartella)]) if p.name.lower()=="flask")
    righe = []
    for file in (cartella/"flask").rglob("*.py"):
        modulo = file.relative_to(cartella).with_suffix("").as_posix().replace("/",".").removesuffix(".__init__")
        if any(s.startswith("_") for s in modulo.split(".")):
            continue
        def visita(nodi,prefisso):
            for nodo in nodi:
                nome = getattr(nodo,"name","")
                if not nome or nome.startswith("_"):
                    continue
                simbolo = prefisso+"."+nome
                if isinstance(nodo,ast.ClassDef):
                    righe.append([simbolo,"classe",""])
                    visita(nodo.body,simbolo)
                elif isinstance(nodo,(ast.FunctionDef,ast.AsyncFunctionDef)):
                    righe.append([simbolo,"funzione","("+ast.unparse(nodo.args)+")"])
        visita(ast.parse(file.read_text(encoding="utf8")).body,modulo)
    return versione,righe

def estrai(scrivi):
    v,righe = flask()
    scrivi("flask","Flask · moduli Python",v,"Python","https://flask.palletsprojects.com/en/stable/api/",righe)
    v = next(p["version"].lstrip("v") for p in json.loads((BASE/"laravel/composer.lock").read_text(encoding="utf8"))["packages"]
             if p["name"]=="laravel/framework")
    righe = json.loads(subprocess.check_output([os.getenv("SCORTE_PHP","php"),QUI/"firme.php",BASE/"laravel"]))
    scrivi("laravel","Laravel · Illuminate",v,"PHP","https://api.laravel.com/docs/13.x/",righe)
    v = re.search(r"<version>([^<]+)",(BASE/"spring/pom.xml").read_text(encoding="utf8"))[1]
    righe = subprocess.check_output(["java","-Dfile.encoding=UTF-8","-Dstdout.encoding=UTF-8",QUI/"Firme.java",
                                     BASE/"spring/target/classpath.txt"]).decode("utf8").splitlines()
    scrivi("spring","Spring Boot · dipendenze Spring",v,"Java","https://docs.spring.io/spring-boot/api/java/",
           [r.split("\t") for r in righe if r.startswith("org.springframework.")])

if __name__=="__main__":
    f=runpy.run_path(str(ROOT/"strumenti/indici-api.py"))
    estrai(f["scrivi"])
    file=ROOT/"registro/api.json"
    nuovi={x["id"] for x in f["indici"]}
    prima=json.loads(file.read_text(encoding="utf8"))
    dati=[x for x in prima if x["id"] not in nuovi]+f["indici"]
    file.write_text(json.dumps(dati,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
