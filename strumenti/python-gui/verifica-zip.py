"""Prove di consegna sulle copie estratte. Nessun programma viene eseguito dallo ZIP prima del confronto."""
from pathlib import Path
import tempfile
import json
import sys
import os
import subprocess
import zipfile
import base64
import gzip
import re

root = Path(__file__).resolve().parents[2]
base = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root
html=(base/'manuale.html').read_text(encoding='utf8')
dati=json.loads(gzip.decompress(base64.b64decode(re.search('<script id="dati"[^>]*>([^<]+)',html)[1])))
voci={v['id']:v for v in dati['voci']}
env={k:v for k,v in os.environ.items() if k.upper() in {
    'PATH','SYSTEMROOT','WINDIR','PATHEXT','TEMP','TMP','PROGRAMFILES','COMSPEC','SYSTEMDRIVE',
    'USERPROFILE','LOCALAPPDATA','APPDATA','PROGRAMFILES(X86)'}}
env.update(DOTNET_CLI_TELEMETRY_OPTOUT='1',DOTNET_NOLOGO='1',DOTNET_ADD_GLOBAL_TOOLS_TO_PATH='false',
           DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE='true',NUGET_PACKAGES=str(root/'.cache/pacchetti-maui'))

def estrai(nome,dest):
    file=base/'moduli'/nome
    if file.read_bytes()!=(root/'moduli'/nome).read_bytes():raise ValueError('Copia non corrispondente')
    with zipfile.ZipFile(file) as z:
        if z.testzip() is not None:raise ValueError(nome)
        for k in z.namelist():
            if not (dest/k).resolve().is_relative_to(dest):raise ValueError(k)
        z.extractall(dest)

def prova(args,dir):
    p=subprocess.run(args,cwd=dir,env=env,encoding='utf-8',errors='replace',capture_output=True,timeout=120)
    if p.returncode or 'Traceback' in p.stderr:raise RuntimeError((p.stdout+p.stderr)[-1000:])
    return p.stdout.strip()

(root/'tmp').mkdir(exist_ok=True)
with tempfile.TemporaryDirectory(dir=root/'tmp',prefix='Prova progetti ') as tmp:
    cartella=Path(tmp).resolve()
    env['DOTNET_CLI_HOME']=str(cartella)
    gui=cartella/'interfacce'
    servizi=cartella/'servizi'
    estrai('laboratori-python.zip',gui)
    estrai('laboratori-servizi.zip',servizi)
    r=prova([sys.executable,'-IB','avvia.py','--verifica'],gui)
    esiti=[json.loads(line) for line in r.splitlines()]
    assert len(esiti)==160 and not any(x['errore'] for x in esiti)
    assert not list(gui.rglob('*.sqlite'))
    for c,schede in json.loads((gui/'casi.json').read_text(encoding='utf8')).items():
        assert len(schede)==40
        for nome,s in schede.items():
            voce=voci[c+'.lab-'+nome]
            assert voce['st']=='E' and s['atteso']==voce['u']
            assert (gui/c/nome/'logica.py').read_text(encoding='utf8').strip()==voce['k']['t'].strip()
            for blocco in voce['p']:
                f='archivio.py' if blocco['t'].startswith('# file: archivio.py') else 'vista.qml' if blocco['l']=='qml' else 'vista.py'
                assert (gui/c/nome/f).read_text(encoding='utf8').strip()==blocco['t'].strip()
    print('Python: 160 esecuzioni e confronto dei file con il lettore')
    api=servizi/'fastapi'
    programma="""import sys, pathlib, runpy
sys.path[:0]=[sys.argv[1],str(pathlib.Path.cwd())]
runpy.run_path('verifica.py',run_name='__main__')"""
    cartelle=[p for p in api.iterdir() if p.is_dir()]
    assert len(cartelle)==20
    for p in cartelle:
        uscita=prova([sys.executable,'-IB','-X','utf8','-c',programma,str(root/'.cache/fastapi-lab')],p)
        assert uscita==voci['fastapi.'+p.name]['u'], (p.name,uscita)
    print('FastAPI: 20 richieste e gruppi di richieste da verifica.py')
    sql=list((servizi/'sqlserver').glob('*.sql'))
    assert len(sql)==14
    for f in sql:
        assert f.read_text(encoding='utf8').strip()=='SET NOCOUNT ON;\n'+voci['sqlserver.'+f.stem]['k']['t']
    print('SQL Server: 14 file identici alle query provate, con SET NOCOUNT ON')
    razor=servizi/'razor'
    (razor/'NuGet.Config').write_text('<configuration><packageSources><clear /></packageSources></configuration>')
    prova(['dotnet','build','--disable-build-servers','-p:UseSharedCompilation=false','-p:NuGetAudit=false'],razor)
    r=prova(['dotnet','bin/Debug/net11.0/Laboratorio.dll','verifica'],razor)
    righe=[json.loads(l) for l in r.splitlines() if l.startswith('{"caso":')]
    assert len(righe)==10
    for x in righe:assert x['uscita']==voci[x['caso']]['u']
    print('Razor Pages: 10 risposte dal progetto ricompilato')
