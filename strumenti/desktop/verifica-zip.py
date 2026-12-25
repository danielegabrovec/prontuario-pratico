"""Compila ed esegue esattamente i progetti consegnati, con NuGet locale."""
from pathlib import Path
from zipfile import ZipFile
from tempfile import TemporaryDirectory
import hashlib
import json
import os
import subprocess
import sys

radice=Path(__file__).resolve().parents[2]
archivio=radice/'moduli/laboratori-desktop.zip'
if len(sys.argv)>1:
    # Non eseguire un archivio estraneo: il contenuto deve essere identico alla build.
    con_zip=Path(sys.argv[1])
    assert con_zip.read_bytes()==archivio.read_bytes()
    archivio=con_zip
print(hashlib.sha256(archivio.read_bytes()).hexdigest())
(radice/'tmp').mkdir(exist_ok=True)
with TemporaryDirectory(dir=radice/'tmp',prefix='Laboratori estratti ') as base:
    with ZipFile(archivio) as z:
        if z.testzip() is not None:raise ValueError('Archivio illeggibile')
        for file in z.namelist():
            if not (Path(base)/file).resolve().is_relative_to(Path(base).resolve()):raise ValueError(file)
        z.extractall(base)
    env={k:v for k,v in os.environ.items() if k.upper() in
         {'PATH','SYSTEMROOT','WINDIR','PATHEXT','TEMP','TMP','PROGRAMFILES','COMSPEC','SYSTEMDRIVE','LOCALAPPDATA','APPDATA','USERPROFILE'}}
    env.update(DOTNET_CLI_HOME=base,DOTNET_NOLOGO='1',DOTNET_ADD_GLOBAL_TOOLS_TO_PATH='false',
               DOTNET_CLI_TELEMETRY_OPTOUT='1',DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE='true',
               NUGET_PACKAGES=str(Path.home()/'.nuget/packages'))
    (Path(base)/'NuGet.Config').write_text('<configuration><packageSources><clear /></packageSources></configuration>')
    for cat in ['wpf','avalonia']:
        def esegui(*args):
            p=subprocess.run(['dotnet',*args],cwd=Path(base)/cat,capture_output=True,env=env,timeout=120)
            if p.returncode:raise RuntimeError((p.stdout+p.stderr).decode(errors='replace')[-1800:])
            return p.stdout.decode('utf-8-sig')
        esegui('build','--disable-build-servers','-p:UseSharedCompilation=false','-p:NuGetAudit=false')
        elenco=esegui('run','--no-build').splitlines()[1:]
        esiti=[json.loads(r) for r in esegui('run','--no-build','--','verifica').splitlines() if r.startswith('{')]
        assert len(esiti)==len(elenco)==40
        assert all(r['errore'] is None and r['id']==cat+'.'+k for r,k in zip(esiti,elenco))
        print(cat, len(esiti),'esempi eseguiti dal pacchetto estratto')
