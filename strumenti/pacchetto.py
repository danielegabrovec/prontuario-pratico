"""Crea lo ZIP del lettore senza ambienti di sviluppo. Verifica moduli e copie."""
import base64
import gzip
import json
import re
import hashlib
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root=Path(__file__).resolve().parents[1]
dist=root/'tmp'/'distribuzione'
dist.mkdir(exist_ok=True,parents=True)
indici=json.loads((root/'registro/api.json').read_text(encoding='utf8'))
file=['manuale.html','moduli/laboratori-desktop.zip','moduli/laboratori-maui-blazor.zip','moduli/laboratori-python.zip','moduli/laboratori-servizi.zip','moduli/laboratori-rust.zip','moduli/laboratori-qt.zip','moduli/laboratori-net.zip','moduli/laboratori-web.zip','moduli/laboratori-dati.zip','moduli/dati-avanzati.zip','moduli/laboratori-gui.zip','moduli/laboratori-backend.zip','moduli/laboratori-frontend.zip','LICENSE','LICENZE-TERZE-PARTI.md','LEGGIMI-OFFLINE.md']
for pack in indici:
    assert re.fullmatch(r'[\w.-]+',pack['id'])
    nome='moduli/'+pack['id']+'.js'
    file.append(nome)
    s=(root/nome).read_text(encoding='utf8')
    match=re.fullmatch(r'globalThis.registraAtlante\("([\w.-]+)","([A-Za-z0-9+/=]+)"\)\s*',s)
    assert match and match[1]==pack['id'],nome
    dati=gzip.decompress(base64.b64decode(match[2],validate=True))
    assert b'C:\\\\Users' not in dati and b'/Users/' not in dati,nome
    righe,basi=json.loads(dati)
    assert len(righe)==pack['n'] and all(len(r) in (3,4) and all(isinstance(k,str) for k in r) for r in righe),nome
    assert isinstance(basi,dict)
    assert pack['indice'].encode() in (root/'manuale.html').read_bytes(),nome
assert len(file)==len(set(file))
percorso=dist/'Prontuario-Pratico-offline.zip'
with ZipFile(percorso,'w',ZIP_DEFLATED,compresslevel=9) as z:
    for nome in file:
        z.write(root/nome,nome)
with ZipFile(percorso) as z:
    assert z.testzip() is None
    for nome in file:
        assert z.read(nome)==(root/nome).read_bytes()
    # I nomi sono già fissati sopra. La prova usa una cartella nuova.
    from tempfile import mkdtemp
    estratto=Path(mkdtemp(prefix='Prova offline ',dir=dist))
    z.extractall(estratto)
print('ZIP',percorso.stat().st_size,hashlib.sha256(percorso.read_bytes()).hexdigest())
print('Pacchetti',len(indici),'cataloghi API',len(set(x['cat'] for x in indici)),'righe di indice',sum(x['n'] for x in indici))
print(estratto/'manuale.html')
