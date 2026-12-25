"""Solo identificatori e firme pubbliche documentate, senza descrizioni o esempi."""
from pathlib import Path
import json
import runpy
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
DOC = Path("C:/Qt/Docs/Qt-6.12.0")
TIPI = dict(namespace="namespace", **{"class": "classe"}, struct="struttura",
            function="funzione", property="proprietà", enum="enumerazione", typedef="tipo",
            variable="variabile", qmlclass="tipo", qmlproperty="proprietà", qmlvaluetype="tipo")


def estrai(scrivi):
    voci = {"qml": set(), "qt": set()}
    basi = {"qml": {}, "qt": {}}

    def leggi(nodo, cat="qt", ambito=""):
        if nodo.get("access") != "public" or nodo.get("status") != "active":
            return
        if nodo.tag not in TIPI:
            return
        if nodo.tag.startswith("qml"):
            cat = "qml"
        nome = nodo.get("fullname") or ".".join(filter(None, (ambito, nodo.get("name"))))
        nome = nome.replace("::", ".")
        if nome and nodo.get("documented") == "true" and nodo.get("href"):
            tipo = TIPI[nodo.tag]
            meta = nodo.get("meta")
            if meta in ("signal", "slot", "constructor", "qmlmethod", "qmlsignal"):
                tipo = dict(signal="segnale", slot="slot", constructor="costruttore",
                            qmlsignal="segnale", qmlmethod="metodo")[meta]
            firma = nodo.get("signature") or nodo.get("type") or ""
            voci[cat].add((nome, tipo, firma))
            genitori = nodo.get("bases") or nodo.get("qml-base-type")
            if genitori:
                basi[cat][nome] = [s.strip().replace("::", ".") for s in genitori.split(",")]
        for figlio in nodo:
            leggi(figlio, cat, nome)

    for file in sorted(DOC.glob("*/*.index")):
        doc = ET.parse(file).getroot()
        if doc.get("version") != "6.12.0":
            continue
        for elemento in doc:
            leggi(elemento)
    for cat, linguaggio, url in [("qt","C++","classes.html"),("qml","QML","qmltypes.html")]:
        scrivi(cat, "Qt 6 · "+linguaggio+" · QDoc", "6.12.0", linguaggio,
               "https://doc.qt.io/qt-6/"+url, voci[cat], basi[cat], prefisso="qdoc-")


if __name__ == "__main__":
    f = runpy.run_path(str(ROOT/"strumenti/indici-api.py"))
    estrai(f["scrivi"])
    file = ROOT/"registro/api.json"
    nuovi = {x["id"] for x in f["indici"]}
    prima = json.loads(file.read_text(encoding="utf8"))
    dati = [x for x in prima if x["id"] not in nuovi] + f["indici"]
    file.write_text(json.dumps(dati, ensure_ascii=False, indent=2)+"\n", encoding="utf8")
