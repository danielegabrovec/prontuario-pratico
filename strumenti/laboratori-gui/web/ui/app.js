"use strict";
const elemento = (k) => document.getElementById(k);
const campo = (k) => elemento(k);
const campi = ['filtro', 'nome', 'pezzi', 'prezzo'];
const blocco = elemento('comandi');
let stato = null;
let occupato = false;
function richiesta(comando) {
    if (window.scorte)
        return window.scorte.invia(comando);
    return window.__TAURI__.core.invoke('esegui', { comando });
}
function mostra(s) {
    for (const k of campi) {
        campo(k).value = s[k];
        campo(k).setAttribute('aria-invalid', String(s.campo === k));
    }
    elemento('totale').textContent = s.totale;
    elemento('messaggio').textContent = s.messaggio;
    document.body.dataset.esito = s.esito;
    const elenco = elemento('elenco');
    elenco.replaceChildren(...s.righe.map(p => {
        const tr = document.createElement('tr');
        const tasto = document.createElement('button');
        tasto.type = 'button';
        tasto.textContent = p.nome;
        tasto.setAttribute('aria-pressed', String(s.id === p.id));
        tasto.dataset.id = String(p.id);
        tr.insertCell().append(tasto);
        tr.insertCell().textContent = p.pezzi;
        tr.insertCell().textContent = p.prezzo;
        return tr;
    }));
}
async function invia(azione, codice = 0) {
    if (occupato)
        return;
    const bozza = stato ? { ...stato } : null;
    if (bozza)
        for (const k of campi)
            bozza[k] = campo(k).value;
    const attivo = document.activeElement;
    occupato = blocco.disabled = true;
    elemento('messaggio').textContent = 'Operazione in corso…';
    try {
        stato = await richiesta({ azione, codice, stato: bozza });
        mostra(stato);
    }
    catch {
        elemento('messaggio').textContent = 'Operazione non confermata. Controlla Python e rileggi.';
        document.body.dataset.esito = 'errore';
    }
    finally {
        occupato = blocco.disabled = false;
        if (stato?.campo)
            campo(stato.campo).focus();
        else if (azione === 'seleziona')
            document.querySelector('[aria-pressed=true]')?.focus();
        else if (attivo instanceof HTMLElement)
            attivo.focus({ preventScroll: true });
    }
}
for (const [id, op] of [['ricerca', 'cerca'], ['editor', 'salva']]) {
    elemento(id).addEventListener('submit', e => { e.preventDefault(); void invia(op); });
}
blocco.addEventListener('click', e => {
    if (!(e.target instanceof HTMLElement))
        return;
    const b = e.target.closest('button');
    if (b?.dataset.op)
        void invia(b.dataset.op);
    else if (b?.dataset.id)
        void invia('seleziona', Number(b.dataset.id));
});
window.addEventListener('keydown', e => {
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        void invia('salva');
    }
    if (e.key === 'Escape') {
        e.preventDefault();
        void invia('annulla');
    }
});
async function collaudo(casi) {
    let n = 0;
    for (const p of casi) {
        for (const [k, v] of Object.entries(p.campi))
            campo(k).value = v;
        if (n === 0)
            await invia('avvio');
        else {
            const selector = p.azione === 'seleziona' ? '[data-id="' + p.codice + '"]' :
                p.azione === 'salva' ? '#editor [type=submit]' : p.azione === 'cerca' ? '#ricerca [type=submit]' :
                    '[data-op="' + p.azione + '"]';
            document.querySelector(selector).click();
            while (occupato)
                await new Promise(r => setTimeout(r, 12));
        }
        for (const [k, v] of Object.entries(p.atteso)) {
            const letto = k === 'id' ? stato?.id : k === 'esito' ? document.body.dataset.esito :
                k === 'totale' ? elemento(k).textContent : campo(k).value;
            if (letto !== v)
                throw Error('Passaggio ' + n + ' · ' + k);
        }
        n++;
    }
    return n;
}
elemento('tecnologia').textContent = window.scorte ? 'Atlante / Electron' : 'Atlante / Tauri';
if (window.__SCORTE_PROVA__) {
    collaudo(window.__SCORTE_PROVA__).then(n => window.__TAURI__.core.invoke('fine', { n }))
        .catch(() => window.__TAURI__.core.invoke('fine', { n: -1 }));
}
else
    void invia('avvio');
