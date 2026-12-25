// Produce un portale locale, senza CDN, separato dal lettore distribuito.
import { readFileSync, writeFileSync } from 'node:fs'
import { e } from '../lettore/util.js'
const file=n=>new URL('../'+n,import.meta.url)
const rapporto=JSON.parse(readFileSync(file('verifiche/copertura.json')))
const righe=rapporto.dettaglio
const n=x=>x.toLocaleString('it-IT')
const cataloghi=righe.map(c=>`<tr data-nuovo="${Number(c.introduttivo)}" data-api="${Number(c.righe>0)}">
  <td><a href="../manuale.html#c/${e(c.id)}">${e(c.titolo)}</a><small>${e(c.area)}</small></td>
  <td>${n(c.precedenti)}</td><td>${n(c.voci)}</td>
  <td>${Object.entries(c.esiti).filter(([,v])=>v).map(([k,v])=>n(v)+' '+k).join(' · ')}</td>
  <td>${c.righe?`<a href="../manuale.html#cerca/?modo=api&amp;cat=${e(c.id)}">${n(c.nomi)}</a>`:'—'}</td>
  <td>${c.versioni.map(e).join(', ')||'—'}</td>
  <td>${c.introduttivo?'Introduzione':'Revisione da completare'}${c.sottogruppi?`<small>${c.sottogruppi} gruppi di collezioni</small>`:''}</td>
</tr>`).join('')
const portale=`<!doctype html>
<html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Atlante · Copertura del Prontuario</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f2f6fc;color:#182f4b;font:16px/1.5 system-ui,sans-serif}
header{background:#153765;color:white;padding:28px 5%;border-bottom:5px solid #199b93}
main{width:min(1360px,93%);margin:24px auto}h1{font-size:clamp(24px,4vw,36px);margin:5px 0}
header a{color:#b4faeb}nav,section{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
article{flex:1;min-width:145px;background:white;border-radius:10px;padding:12px 18px}
strong{font-size:26px;display:block;color:#126761}a{color:#10539c;font-weight:600}
input,select,button{padding:9px 12px;border:1px solid #92a7c3;background:white;color:inherit;font:inherit;border-radius:7px;max-width:100%}
label{max-width:100%}div{overflow:auto}table{border-collapse:collapse;width:100%;font-size:14px;background:white}
td,th{padding:10px;text-align:left;border-bottom:1px solid #dfe7ef}th{background:#dce7f5}
small{display:block;color:#51667f}tr:hover{background:#f0fafb}code{overflow-wrap:anywhere}
@media print{body{background:white}header{color:#123;background:white}main{width:100%}nav,header a{display:none}div{overflow:visible}table{font-size:10px}td,th{padding:4px}tr{break-inside:avoid}}
</style>
<header>Prontuario Pratico · 2.0 · anteprima pubblica 13<h1>Copertura dei cataloghi</h1>
<a href="../manuale.html">Apri il lettore</a> · <a href="../ROADMAP.md">Roadmap</a> · <a href="RILASCIO-13.md">Rilascio 13</a> · <a href="copertura.json">Dati della verifica</a></header>
<main><section><article><strong>${n(rapporto.voci)}</strong>Voci pratiche</article>
<article><strong>${righe.length}</strong>Cataloghi</article>
<article><strong>${righe.filter(x=>x.introduttivo).length}</strong>Introduttivi</article>
<article><strong>${rapporto.conIndice}</strong>Con indice API</article>
<article><strong>${rapporto.moduli}</strong>Moduli locali</article></section>
<p>Gli indici comprendono ${n(rapporto.righe)} dichiarazioni e riferimenti, incluse firme alternative e versioni diverse. La colonna API conta i nomi distinti per catalogo. Serve ancora una verifica delle versioni stabili e LTS e del carattere pubblico dei simboli.</p>
<p>Nel confronto con la versione 1.1 risultano ${rapporto.persi.length} voci e ${rapporto.perse.length} argomenti persi, ${rapporto.duplicati} identificatori duplicati e ${rapporto.assenti.length} collegamenti mancanti su ${rapporto.legami} controllati dalle schede verso gli indici.</p>
<nav aria-label="Filtri"><label>Cerca <input type="search" placeholder="Nome, area, versione" id="termine"></label>
<select id="filtro" aria-label="Stato del catalogo"><option value="">Tutti i cataloghi</option><option value="nuovi">Introduttivi</option><option value="con">Con indice API</option><option value="senza">Senza indice API</option></select>
<output id="totale" aria-live="polite"></output><button type="button">Stampa</button></nav>
<p><small>La colonna Prove usa lo stato di ciascuna voce. E indica esecuzione, C compilazione o verifica dei tipi, S controllo sintattico e D documentazione. Include gli esiti storici ancora validi.</small></p>
<div><table><thead><tr><th>Catalogo</th><th>1.1</th><th>Oggi</th><th>Prove</th><th>API</th><th>Versioni degli indici</th><th>Revisione</th></tr></thead><tbody>${cataloghi}</tbody></table></div>
<p>Impronta SHA-256 del manuale <code>${rapporto.sha256}</code></p></main>
<script>
const elenco=[...document.querySelectorAll('tbody tr')]
const filtro=document.querySelector('#filtro'),termine=document.querySelector('#termine')
function aggiorna(){
 let n=0
 for(const r of elenco){
  const v=filtro.value
  r.hidden=!r.textContent.toLowerCase().includes(termine.value.trim().toLowerCase())||(v==='nuovi'&&r.dataset.nuovo!=='1')||(v==='con'&&r.dataset.api!=='1')||(v==='senza'&&r.dataset.api!=='0')
  if(!r.hidden)n++
 }
 document.querySelector('#totale').textContent=n+' di '+elenco.length
}
termine.oninput=filtro.onchange=aggiorna
document.querySelector('button').onclick=()=>window.print()
aggiorna()
</script></html>`
writeFileSync(file('verifiche/copertura.html'),portale)
