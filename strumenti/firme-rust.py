"""Indicizza soltanto le dichiarazioni delle pagine locali di rustdoc."""
from pathlib import Path
import subprocess
import json
import html
import re
import sys

def leggi_std():
    toolchain=Path(subprocess.check_output(['rustc','--print','sysroot'],text=True).strip())
    base=toolchain/'share/doc/rust/html/std'
    metodi=re.compile(r'<section id="(?:method|tymethod|associatedconstant)\.([^"]+)"[^>]*>(.*?)<h4 class="code-header">(.*?)</h4>',re.S)
    prima=re.compile(r'<pre class="rust item-decl"><code>(.*?)</code></pre>',re.S)
    def testo(s):
        return ' '.join(html.unescape(re.sub('<[^>]*>', '',s)).split())
    righe=set()
    for path in base.rglob('*.html'):
        parti=path.stem.split('.')
        if len(parti)!=2 or parti[0] not in ('struct','fn','trait','macro','enum','primitive','type','constant','union'):
            continue
        pagina=path.read_text(encoding='utf8')
        nome='::'.join(('std',*path.parent.relative_to(base).parts,parti[1]))
        match=prima.search(pagina)
        if not match:continue
        firma=testo(match[1]).split('{')[0].strip()
        tipo={'fn':'funzione','macro':'macro','constant':'costante'}.get(parti[0],'tipo')
        righe.add((nome,tipo,firma[:800]))
        for k,meta,f in metodi.findall(pagina):
            if '-' in k or 'unstable' in meta and 'Stable since' not in meta:continue
            righe.add((nome+'::'+k,'metodo',testo(f)[:800]))
    return righe

def leggi_crate(directory):
    # Le dichiarazioni sotto cfg dipendono dalle feature del crate.
    moduli=set()
    regex=re.compile(r'(?m)^\s*pub\s+(?:async\s+|unsafe\s+|const\s+)?(struct|enum|trait|type|fn|mod|const)\s+([A-Za-z_]\w*)')
    for f in directory.rglob('*.rs'):
        sorgente=f.read_text(encoding='utf8')
        if 'tests' in f.parts:continue
        for match in regex.finditer(sorgente):
            tipo,nome=match.groups()
            frammento=sorgente[match.start():match.end()+800]
            firma=re.split('[;{]',frammento,maxsplit=1)[0].strip()
            if '//' in firma or '/*' in firma:continue
            moduli.add((nome,'funzione' if tipo=='fn' else 'tipo',' '.join(firma.split())))
    return moduli

if __name__=='__main__':
    version=subprocess.check_output(['rustc','-V'],text=True).split()[1]
    result=[['rust','Rust · std',version,'Rust','https://doc.rust-lang.org/std/',sorted(leggi_std())]]
    for cat,crate in [('gpui','gpui'),('slint','slint'),('tokio','tokio'),('axum','axum'),('egui','egui'),('iced','iced')]:
        folders=list((Path.home()/'.cargo/registry/src').glob('*/'+crate+'-[0-9]*'))
        for folder in folders:
            v=folder.name[len(crate)+1:]
            if not re.fullmatch(r'\d+\.\d+\.\d+',v):continue
            righe=leggi_crate(folder/'src')
            if righe:result.append([cat,crate+' · dichiarazioni locali',v,'Rust',f'https://docs.rs/{crate}/{v}/',sorted(righe)])
    json.dump(result,sys.stdout)
