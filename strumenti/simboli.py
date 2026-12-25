"""Confronta l'inventario dichiarato con le firme locali. Mantiene separati i rilasci."""
import json
import re
from collections import Counter
from urllib.parse import urljoin, urlsplit
from inventari import leggi, CARTELLA, SITI

TIPI={'class':'classe','function':'funzione','method':'metodo','data':'costante',
      'attribute':'attributo','member':'campo','property':'proprietà','signal':'segnale',
      'macro':'macro','enum':'tipo','enumerator':'costante','exception':'eccezione',
      'type':'tipo','module':'modulo','slot':'metodo','typedef':'tipo','variable':'campo'}

def importa(scrivi):
    verifiche=[]
    for k,url in SITI.items():
        f=CARTELLA/(k+'.inv')
        if not f.exists():continue
        cat=k.split('-')[0]
        titolo,ver,righe=leggi(f.read_bytes())
        if not re.fullmatch(r'v?[0-9]+(?:\.[0-9]+)*', ver) or (k=='pyside-65' and not ver.startswith('6.5')):
            verifiche.append({'indice':k,'escluso':'Versione ambigua o non corrispondente','risposta':ver})
            continue
        generi=['sip'] if cat=='pyqt' else ['c','cpp'] if cat=='esp32' else ['py']
        trovati=set()
        ignorati=Counter()
        for r in righe:
            m=re.fullmatch(r'(.+?) (\w+):(\w+) -?\d+ (\S+) .*',r)
            if not m:continue
            nome,dom,tipo,ref=m.groups()
            if dom not in generi or tipo not in TIPI:
                ignorati[dom+':'+tipo]+=1
                continue
            if cat=='aws' and not nome.startswith(('S3.','Lambda.')):
                ignorati['altri servizi']+=1
                continue
            if ref.endswith('$'):ref=ref[:-1]+nome
            if urlsplit(urljoin(url,ref)).netloc!=urlsplit(url).netloc or ':' in ref.split('#')[0]:
                ignorati['riferimento esterno']+=1
                continue
            nome=re.sub(r'^Py(Side|Qt)6\.','',nome)
            if cat=='pyside' and nome.endswith('QAbstractButton.clicked'):tipo='signal'
            trovati.add((nome,TIPI[tipo],'',ref))
        if not trovati:continue
        scrivi(cat,titolo+' · indice ufficiale',ver,'C++' if cat=='esp32' else 'Python',url,trovati)
        verifiche.append({'indice':k,'versione':ver,'fonte':url+'objects.inv','righe':len(righe),
                          'simboli':len(trovati),'esclusioni':dict(ignorati)})
    return verifiche
