"""Estrae firme e nomi dagli SDK locali, senza copiare manuali né eseguire esempi."""
import ast
import gzip
import inspect
import subprocess
import json
import re
import sys
import os
import base64
import xml.etree.ElementTree as ET
from pathlib import Path
from importlib.metadata import distribution

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'moduli'
OUT.mkdir(exist_ok=True)
indici = []

def scrivi(cat, titolo, versione, linguaggio, fonte, righe, basi=None, prefisso=''):
    if not righe:
        raise ValueError(f'Pacchetto vuoto: {titolo}')
    chiave = f'{cat}-{prefisso}{versione}'
    if any(p['id'] == chiave for p in indici):
        raise ValueError(f'Identificatore di modulo già utilizzato: {chiave}')
    dati = json.dumps([sorted(righe), basi or {}], ensure_ascii=False, separators=(',', ':')).encode()
    b64 = base64.b64encode(gzip.compress(dati, mtime=0)).decode()
    (OUT / f'{chiave}.js').write_text(f'globalThis.registraAtlante("{chiave}","{b64}")\n', encoding='utf8')
    # Solo triple di lettere presenti nei nomi: evita di aprire moduli estranei a una ricerca.
    triple=set()
    for simbolo,*_ in righe:
        for parola in re.findall('[a-z0-9_]{3,}',simbolo.lower()):
            triple.update(parola[i:i+3] for i in range(len(parola)-2))
    indici.append(dict(id=chiave,cat=cat,titolo=titolo,ver=versione,lingua=linguaggio,fonte=fonte,n=len(righe),
                       indice=''.join(sorted(triple))))
    print(chiave, len(righe))

def python():
    righe = []
    for tipo in [list, tuple, dict, set, frozenset, str, bytes, int, float, complex, bool, range, memoryview, bytearray]:
        nome = tipo.__name__
        righe.append([nome,'classe',''])
        for k in sorted(dir(tipo)):
            if k.startswith('_'):
                continue
            obj = getattr(tipo, k)
            try:
                firma = str(inspect.signature(obj))
            except (TypeError, ValueError):
                firma = ''
            righe.append([nome+'.'+k, 'metodo' if callable(obj) else 'proprietà', firma])
    scrivi('py','Python · tipi incorporati',sys.version.split()[0],'Python','https://docs.python.org/3/library/stdtypes.html',righe)

def qt(nome,cat,fonte):
    mod = distribution(nome)
    nome_sdk=nome
    righe, basi = [], {}
    def leggi(nodi, ambito):
        for nodo in nodi:
            nome = getattr(nodo, 'name', '')
            if isinstance(nodo, ast.AnnAssign) and isinstance(nodo.target, ast.Name):
                nome = nodo.target.id
            if not nome or nome.startswith('_') and nome != '__init__':
                continue
            chiave = ambito+'.'+nome
            if isinstance(nodo,ast.ClassDef):
                genitori = [ast.unparse(b).removeprefix(nome_sdk+'.') for b in nodo.bases]
                basi[chiave] = [b if '.' in b else ambito+'.'+b for b in genitori]
                righe.append([chiave,'classe',', '.join(genitori)])
                leggi(nodo.body,chiave)
            elif isinstance(nodo,ast.FunctionDef):
                firma = '('+ast.unparse(nodo.args)+')'
                if nodo.returns:
                    firma += ' → '+ast.unparse(nodo.returns)
                tipo = 'costruttore' if nome == '__init__' else 'metodo' if '.' in ambito else 'funzione'
                righe.append([chiave,tipo,firma.replace('PySide6.','')])
            elif isinstance(nodo,ast.AnnAssign):
                firma = ast.unparse(nodo.annotation)
                righe.append([chiave,'segnale' if 'Signal' in firma else 'attributo',firma])
    for f in sorted(Path(mod.locate_file(nome)).glob('Qt*.pyi')):
        leggi(ast.parse(f.read_text(encoding='utf-8-sig')).body,f.stem)
    scrivi(cat,nome,mod.version,'Python',fonte,righe,basi)

def dotnet(cat,titolo,versione,files,fonte):
    righe=set()
    for f in files:
        for el in ET.parse(f).iterfind('members/member'):
            ident = el.get('name','')
            tipo = dict(T='tipo',M='metodo',P='proprietà',E='evento',F='campo').get(ident[:1])
            if not tipo or '#cctor' in ident:
                continue
            nome,sep,args=ident[2:].partition('(')
            if nome.endswith('.#ctor'):
                nome,tipo=nome[:-6]+'.ctor','costruttore'
            righe.add((nome,tipo,sep+args))
    scrivi(cat,titolo,versione,'C#',fonte,righe)

def maui():
    cache=ROOT/'.cache/pacchetti-maui'
    files=[]
    for pkg in ['microsoft.maui.controls.core','microsoft.maui.controls.xaml','microsoft.maui.core','microsoft.maui.graphics','microsoft.maui.essentials']:
        path=cache/pkg/'11.0.0/lib/net11.0'
        xml=list(path.glob('Microsoft.Maui*.xml'))
        if not xml:raise FileNotFoundError(path)
        files.extend(xml)
    dotnet('maui','.NET MAUI','11.0.0',files,'https://learn.microsoft.com/dotnet/api/microsoft.maui.controls/')

if __name__ == '__main__':
    python()
    maui()
    qt('PySide6','pyside','https://doc.qt.io/qtforpython-6/')
    qt('PyQt6','pyqt','https://www.riverbankcomputing.com/static/Docs/PyQt6/')
    import tkinter, tkinter.ttk, sqlite3, socket
    for cat,moduli,fonte in [
            ('tkinter',[tkinter,tkinter.ttk],'tkinter'),
            ('sqlite',[sqlite3],'sqlite3'),
            ('socket',[socket],'socket')]:
        righe=[]
        for modulo in moduli:
            for nome, obj in inspect.getmembers(modulo):
                if nome.startswith('_') or getattr(obj,'__module__',None) not in [modulo.__name__,'_socket','_sqlite3']:continue
                if not callable(obj):continue
                tipi=inspect.isclass(obj)
                nome=modulo.__name__+'.'+nome
                for etichetta, x in [(nome,obj)]+([(nome+'.'+k,v) for k,v in inspect.getmembers(obj) if not k.startswith('_')] if tipi else []):
                    try: firma=str(inspect.signature(x))
                    except (ValueError,TypeError): firma=''
                    firma=re.sub(r' at 0x[0-9a-fA-F]+','',firma)
                    tipo=('classe' if tipi else 'funzione') if x is obj else ('metodo' if callable(x) else 'attributo')
                    righe.append([etichetta,tipo,firma])
        scrivi(cat,'Python · '+fonte,sys.version.split()[0],'Python','https://docs.python.org/3/library/'+fonte+'.html',righe)
    packs=Path(os.environ['ProgramFiles'])/'dotnet/packs'
    for ver in ['8.0.34','10.0.16','11.0.1']:
        target='net'+ver.split('.')[0]+'.0'
        win=packs/'Microsoft.WindowsDesktop.App.Ref'/ver/'ref'/target
        asp=packs/'Microsoft.AspNetCore.App.Ref'/ver/'ref'/target
        dotnet('wpf','WPF',ver,[win/(f+'.xml') for f in ['WindowsBase','PresentationCore','PresentationFramework']], 'https://learn.microsoft.com/dotnet/desktop/wpf/')
        dotnet('blazor','Blazor',ver,asp.glob('Microsoft.AspNetCore.Components*.xml'),'https://learn.microsoft.com/aspnet/core/blazor/')
    winui=Path.home()/'.nuget/packages/microsoft.windowsappsdk.winui/2.7.2/metadata'
    dotnet('winui','WinUI 3','2.7.2',winui.glob('Microsoft.UI.*.xml'),'https://learn.microsoft.com/windows/windows-app-sdk/api/winrt/')
    ef=Path.home()/'.nuget/packages/microsoft.entityframeworkcore/10.0.0/lib/net10.0'
    dotnet('efcore','Entity Framework Core','10.0.0',ef.glob('*.xml'),'https://learn.microsoft.com/ef/core/')
    av=Path.home()/'.nuget/packages/avalonia/12.2.2/ref/net10.0'
    dotnet('avalonia','Avalonia','12.2.2',av.glob('Avalonia*.xml'),'https://api-docs.avaloniaui.net/')
    for gruppo in ['web','rust','python']:
        archivio=ROOT/f'tmp-{gruppo}.log'
        comando=['node',str(ROOT/'strumenti/firme-web.mjs')] if gruppo=='web' else [sys.executable,'-B',str(ROOT/'strumenti/firme-rust.py')]
        if gruppo=='python':
            venv=ROOT/'strumenti/prova-ambiente/python/.venv/Scripts/python.exe'
            comando=[str(venv),'-IB',str(ROOT/'strumenti/firme-python.py')]
        dati=archivio.read_bytes() if '--riusa' in sys.argv and archivio.exists() else subprocess.check_output(comando)
        for p in json.loads(dati):scrivi(*p)
    from simboli import importa
    from inventari import CARTELLA
    if not (CARTELLA/'stato.json').exists():
        raise SystemExit('Mancano gli inventari. Esegui prima python -B strumenti/inventari.py.')
    esito=importa(scrivi)
    (ROOT/'verifiche/inventari.json').write_text(json.dumps(esito,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
    import runpy
    runpy.run_path(str(ROOT/'strumenti/python-gui/indici.py'))['estrai'](scrivi,dotnet)
    runpy.run_path(str(ROOT/'strumenti/rustdoc-atlante.py'))['estrai'](scrivi)
    runpy.run_path(str(ROOT/'strumenti/qt-indici.py'))['estrai'](scrivi)
    runpy.run_path(str(ROOT/'strumenti/indici-net/estrai.py'))['estrai'](dotnet)
    runpy.run_path(str(ROOT/'strumenti/web/indici.py'))['estrai'](scrivi)
    runpy.run_path(str(ROOT/'strumenti/dati/indici.py'))['estrai'](scrivi,dotnet)
    runpy.run_path(str(ROOT/'strumenti/avanzati/indici.py'))['estrai'](scrivi)
    runpy.run_path(str(ROOT/'strumenti/gui/indici.py'))['estrai'](scrivi)
    runpy.run_path(str(ROOT/'strumenti/backend/indici.py'))['estrai'](scrivi)
    runpy.run_path(str(ROOT/'strumenti/frontend/indici.py'))['estrai'](scrivi)
    vecchi={p['id'] for p in json.loads((ROOT/'registro/api.json').read_text(encoding='utf8'))}
    mancanti=vecchi-{p['id'] for p in indici}
    if mancanti:
        raise SystemExit('Conservato il registro precedente. Verificare i pacchetti assenti: '+', '.join(sorted(mancanti)))
    (ROOT/'registro/api.json').write_text(json.dumps(indici,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
