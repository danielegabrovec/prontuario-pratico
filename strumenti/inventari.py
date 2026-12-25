"""Scarica inventari pubblici Sphinx in una cache esclusa dalla distribuzione.
Solo nomi, categorie e riferimenti. Nessun esempio prelevato o eseguito.
"""
from pathlib import Path
from urllib.request import urlopen
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlparse
import zlib, re, json, hashlib, sys

SITI = {
    'py':'https://docs.python.org/3/',
    'pyside':'https://doc.qt.io/qtforpython-6/',
    'pyside-68':'https://doc.qt.io/qtforpython-6.8/',
    'pyside-65':'https://doc.qt.io/qtforpython-6.5/',
    'pyqt':'https://www.riverbankcomputing.com/static/Docs/PyQt6/',
    'numpy':'https://numpy.org/doc/stable/',
    'pandas':'https://pandas.pydata.org/docs/',
    'pytorch':'https://docs.pytorch.org/docs/stable/',
    'django':'https://docs.djangoproject.com/en/stable/',
    'django-52':'https://docs.djangoproject.com/en/5.2/',
    'flask':'https://flask.palletsprojects.com/en/stable/',
    'sqlalchemy':'https://docs.sqlalchemy.org/en/20/',
    'sklearn':'https://scikit-learn.org/stable/',
    'pygame':'https://www.pygame.org/docs/',
    'blender':'https://docs.blender.org/api/current/',
    'mqtt':'https://eclipse.dev/paho/files/paho.mqtt.python/html/',
    'selenium':'https://www.selenium.dev/selenium/docs/api/py/',
    'grpc':'https://grpc.github.io/grpc/python/',
    'aws':'https://boto3.amazonaws.com/v1/documentation/api/latest/',
    'micropython':'https://docs.micropython.org/en/latest/',
    'godot':'https://docs.godotengine.org/en/stable/',
    'esp32':'https://docs.espressif.com/projects/esp-idf/en/stable/esp32/',
    'immagini':'https://pillow.readthedocs.io/en/stable/',
    'pdf':'https://pypdf.readthedocs.io/en/stable/',
    'mysql':'https://pymysql.readthedocs.io/en/latest/',
    'pg':'https://www.psycopg.org/psycopg3/docs/',
    'redis':'https://redis.readthedocs.io/en/stable/',
    'mongo':'https://pymongo.readthedocs.io/en/stable/',
}
CARTELLA = Path(__file__).resolve().parents[1]/'.cache'/'inventari'
def leggi(raw):
    a,b,c,d,z=raw.split(b'\n',4)
    if a!=b'# Sphinx inventory version 2' or b'zlib' not in d: raise ValueError('formato')
    testo=zlib.decompressobj()
    tabella=testo.decompress(z,32*1024*1024)
    if not testo.eof:raise ValueError('dimensione')
    return b.decode().removeprefix('# Project: '),c.decode().removeprefix('# Version: '),tabella.decode().splitlines()

def recupera(k):
    try:
        path=CARTELLA/(k+'.inv')
        if not path.exists() or '--aggiorna' in sys.argv:
            with urlopen(SITI[k]+'objects.inv',timeout=15) as risposta:
                if urlparse(risposta.url).scheme!='https':raise ValueError('protocollo')
                raw=risposta.read(8000000)
            leggi(raw)
            path.write_bytes(raw)
        raw=path.read_bytes()
        nome,ver,righe=leggi(raw)
        return k,dict(nome=nome,versione=ver,n=len(righe),fonte=SITI[k],sha256=hashlib.sha256(raw).hexdigest())
    except Exception as errore:
        return k,dict(errore=str(errore)[:100])

if __name__=='__main__':
    CARTELLA.mkdir(parents=True,exist_ok=True)
    with ThreadPoolExecutor(max_workers=5) as pool:
        righe=dict(pool.map(recupera,SITI))
    for k,x in righe.items():print(k,x.get('nome',''),x.get('versione',''),x.get('n',x.get('errore')))
    (CARTELLA/'stato.json').write_text(json.dumps(righe,indent=2),encoding='utf8')
