"""Estrae firme da rustdoc, limitate alle dipendenze compilate per questo laboratorio."""
from pathlib import Path
import re
import html
import json
import runpy
import tomllib

ROOT=Path(__file__).resolve().parents[1]
CARTELLA=ROOT/'tmp/rust-target/doc'
TIPI={'struct':'tipo','enum':'tipo','trait':'trait','union':'tipo','type':'tipo',
      'fn':'funzione','macro':'macro','constant':'costante','static':'campo'}
DICHIARAZIONE=re.compile(r'<pre class="rust item-decl"><code>(.*?)</code></pre>',re.S)
MEMBRO=re.compile(r'<section id="((?:method|tymethod|associatedconstant|associatedtype)\.([^"]+))"[^>]*>(?:(?!</section>).){0,2400}?<h4 class="code-header">(.*?)</h4>',re.S)
def testo(s):
    return ' '.join(html.unescape(re.sub('<[^>]*>','',s)).split())

def raccogli(crate,base):
    righe=set()
    for path in sorted(base.rglob('*.html')):
        info=path.stem.split('.')
        if len(info)!=2 or info[0] not in TIPI or info[1].endswith('!'):continue
        rel=path.relative_to(base)
        if 'private_unstable_api' in rel.parts or any(x.startswith('_') for x in rel.parts):continue
        pagina=path.read_text(encoding='utf8')
        match=DICHIARAZIONE.search(pagina)
        if not match:continue
        nome='::'.join([crate,*rel.parts[:-1],info[1]])
        firma=testo(match[1]).split('{')[0].strip()
        righe.add((nome,TIPI[info[0]],firma[:800],rel.as_posix()))
        # Evita le implementazioni automatiche ripetute di tutti i tipi.
        blocco=pagina.split('id="trait-implementations"')[0].split('id="implementations-list" style="display: none"')[0]
        for ancora,chiave,dich in MEMBRO.findall(blocco):
            if '-' in chiave or chiave.startswith('_'):continue
            tipo='costante' if ancora.startswith('associatedconstant.') else 'tipo' if ancora.startswith('associatedtype.') else 'metodo'
            righe.add((nome+'::'+chiave,tipo,testo(dich)[:800],rel.as_posix()+'#'+ancora))
    return righe

def estrai(scrivi):
    import subprocess
    sysroot=Path(subprocess.check_output(['rustc','--print','sysroot'],text=True).strip())
    versione=subprocess.check_output(['rustc','-V'],text=True).split()[1]
    righe=set()
    for path in (sysroot/'share/doc/rust/html/std').glob('primitive.*.html'):
        tipo=path.stem.split('.')[1]
        nome='std::primitive::'+tipo
        blocco=path.read_text(encoding='utf8').split('id="trait-implementations"')[0]
        righe.add((nome,'tipo',tipo,path.name))
        for ancora,chiave,dich in MEMBRO.findall(blocco):
            if '-' in chiave or chiave.startswith('_'):continue
            righe.add((nome+'::'+chiave,'metodo' if ancora.startswith('method.') else 'costante',testo(dich)[:800],path.name+'#'+ancora))
    scrivi('rust','Rust · tipi primitivi',versione,'Rust',f'https://doc.rust-lang.org/{versione}/std/',righe,prefisso='primitivi-')
    lock=tomllib.loads((ROOT/'strumenti/laboratori-rust/Cargo.lock').read_text(encoding='utf8'))
    for crate,cat in [('slint','slint'),('gpui','gpui'),('gpui_platform','gpui'),('axum','axum'),('tokio','tokio'),('sqlx','dbcodice')]:
        versioni={x['version'] for x in lock['package'] if x['name']==crate}
        if len(versioni)!=1: raise ValueError(f'Versione non univoca per {crate}')
        versione=versioni.pop()
        righe=raccogli(crate,CARTELLA/crate)
        scrivi(cat,crate+' · rustdoc',versione,'Rust',f'https://docs.rs/{crate}/{versione}/{crate}/',
               righe,prefisso='rustdoc-'+crate.replace('_','-')+'-')

if __name__=='__main__':
    lib=runpy.run_path(str(ROOT/'strumenti/indici-api.py'))
    estrai(lib['scrivi'])
    f=ROOT/'registro/api.json'
    prima=json.loads(f.read_text(encoding='utf8'))
    nuovi=lib['indici']
    ids={p['id'] for p in nuovi}
    dati=[p for p in prima if p['id'] not in ids]+nuovi
    f.write_text(json.dumps(dati,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
