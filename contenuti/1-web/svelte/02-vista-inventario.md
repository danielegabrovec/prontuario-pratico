---
argomento: vista-inventario
titolo: Inventario · Svelte 5
intro: Estrai i due progetti Frontend e Backend. Segui AVVIO.md e prova il client con node avvia.mjs svelte django.
---

## Montare un componente con Svelte 5 {#vista-avvio}
sintassi: mount
cosa: Indica il componente compilato e il nodo in cui inserirlo.
cerca: svelte 5 js frontend mount avvio inventario componenti api web
livello: medio
prova: esegui

Lo script è un modulo e trova il contenitore dopo il parsing della pagina.

```js
import {mount} from 'svelte'
import Scorte from './Scorte.svelte'

mount(Scorte,{target:document.querySelector('atlante-scorte')})
```

## Inizializzare la vista con $state.raw e onMount {#vista-stato}
sintassi: $state.raw
cosa: Sostituisci lo stato intero alla notifica della sessione.
cerca: svelte 5 html frontend state raw stato inventario componenti api web
livello: medio
prova: esegui

onMount richiede l’elenco e non restituisce la promessa come funzione di pulizia.

```html
<script>
  import {onMount} from 'svelte'
  import {iniziale,Sessione} from '../comune/sessione'
  import {euro} from '../comune/dominio'

  let stato=$state.raw(iniziale())
  const app=new Sessione(s=>{stato=s},testo=>window.confirm(testo))
  onMount(()=>{void app.pagina()})
</script>
```

## Intercettare Invio nel form Svelte {#vista-cerca}
sintassi: onsubmit
cosa: Ferma la navigazione del form e invoca la ricerca.
cerca: svelte 5 html frontend onsubmit cerca inventario componenti api web
livello: medio
prova: esegui

Il gestore oninput salva il testo del campo senza interrogare il server a ogni carattere.

```html
<fieldset id="comandi" disabled={stato.attesa}>
  <legend>Archivio di esercizio · SQLite</legend>
  <form id="filtri" onsubmit={e => { e.preventDefault(); app.pagina() }}>
    <label>Nome prodotto
      <input type="search" name="q" placeholder="Prova PEN" maxlength="80"
          value={stato.filtri.q}
          oninput={e => app.filtro('q', e.currentTarget.value)}>
    </label>
```

## Leggere il modo di ricerca in Svelte {#vista-modo}
sintassi: onchange
cosa: Usa currentTarget per risalire al select che ha registrato il gestore.
cerca: svelte 5 html frontend onchange modo inventario componenti api web
livello: medio
prova: esegui

La scelta modifica il criterio in preparazione.

```html
<label>Ricerca
  <select name="modo" value={stato.filtri.modo}
      onchange={e => app.filtro('modo', e.currentTarget.value)}>
    <option value="prefisso">Inizia con</option>
    <option value="contiene">Contiene</option>
    <option value="parole">Tutte le parole</option>
    <option value="simile">Simile</option>
  </select>
</label>
```

## Gestire i limiti di quantità in Svelte {#vista-limiti}
sintassi: oninput
cosa: Conserva le due soglie finché l’utente conferma la ricerca.
cerca: svelte 5 html frontend oninput limiti inventario componenti api web
livello: medio
prova: esegui

Un intervallo da due a quattro pezzi esclude la Gomma con giacenza zero.

```html
<label>Pezzi da
  <input name="minimo" type="number" min="0" max="1000000" required
      value={stato.filtri.minimo}
      oninput={e => app.filtro('minimo', e.currentTarget.value)}>
</label>
<label>Fino a
  <input name="massimo" type="number" min="0" max="1000000" required
      value={stato.filtri.massimo}
      oninput={e => app.filtro('massimo', e.currentTarget.value)}>
</label>
```

## Ripetere le righe con #each in Svelte {#vista-righe}
sintassi: {#each}
cosa: Usa il codice tra parentesi come chiave e il ramo else quando il risultato è vuoto.
cerca: svelte 5 html frontend #each righe inventario componenti api web
livello: medio
prova: esegui

Il pulsante di ogni prodotto richiama il dettaglio corretto.

```html
{#each stato.righe as p (p.id)}
<tr>
  <td><button type="button" aria-pressed={stato.corrente?.id === p.id}
    onclick={() => app.apri(p.id)}>{p.nome}</button></td>
  <td>{p.pezzi}</td>
  <td>{euro(p.centesimi)} €</td>
</tr>
{:else}
<tr><td colspan="3">Nessun prodotto</td></tr>
{/each}
```

## Aggiornare il totale della pagina in Svelte {#vista-totale}
sintassi: stato.totale
cosa: Leggi il totale e la pagina dallo stesso aggiornamento.
cerca: svelte 5 html frontend stato totale inventario componenti api web
livello: medio
prova: esegui

La cifra si riferisce ai prodotti visibili dopo il filtro.

```html
<div class="riga">
  <span>Pagina {stato.cursori.length}</span>
  <strong id="totale">Valore pagina · {stato.totale}</strong>
</div>
```

## Tornare alla pagina precedente in Svelte {#vista-pagine}
sintassi: onclick
cosa: Al clic invia il nome del comando alla sessione.
cerca: svelte 5 html frontend onclick pagine inventario componenti api web
livello: medio
prova: esegui

Il pulsante per avanzare dipende dall’esistenza della riga aggiuntiva.

```html
<div class="riga pagine">
  <button type="button" id="prima" onclick={() => app.pagina('prima')} disabled={stato.cursori.length === 1}>Prima pagina</button>
  <button type="button" id="indietro" onclick={() => app.pagina('indietro')} disabled={stato.cursori.length === 1}>Precedente</button>
  <button type="button" id="avanti" onclick={() => app.pagina('avanti')} disabled={!stato.avanti}>Successiva</button>
</div>
```

## Cambiare fra inserimento e modifica in Svelte {#vista-codice}
sintassi: readonly
cosa: Mostra Nuovo articolo quando manca la selezione.
cerca: svelte 5 html frontend readonly codice inventario componenti api web
livello: medio
prova: esegui

Il codice si può inserire una sola volta prima della creazione.

```html
<form id="editor" onsubmit={e => { e.preventDefault(); app.salva() }}>
  <h2>{stato.corrente ? 'Modifica articolo' : 'Nuovo articolo'}</h2>
  <label>Codice
    <input id="id" type="number" min="1" max="2147483647" required
      readonly={!!stato.corrente} value={stato.bozza.id}
      oninput={e => app.campo('id', e.currentTarget.value)}>
  </label>
```

## Editare quantità e prezzo in Svelte {#vista-prezzo}
sintassi: inputmode
cosa: Scegli il tipo di input in base al dato.
cerca: svelte 5 html frontend inputmode prezzo inventario componenti api web
livello: medio
prova: esegui

Il prezzo rimane testuale per accettare sia 1.50 sia 1,50.

```html
<label>Pezzi
  <input id="pezzi" type="number" min="0" max="1000000" required value={stato.bozza.pezzi}
    oninput={e => app.campo('pezzi', e.currentTarget.value)}>
</label>
<label>Prezzo in euro
  <input id="euro" inputmode="decimal" required value={stato.bozza.euro}
    oninput={e => app.campo('euro', e.currentTarget.value)}>
</label>
```

## Collegare azioni distinte in Svelte {#vista-azioni}
sintassi: onclick
cosa: Invia il form soltanto con Salva.
cerca: svelte 5 html frontend onclick azioni inventario componenti api web
livello: medio
prova: esegui

Disabilita Elimina quando la bozza non ha ancora un corrispondente in archivio.

```html
<div class="riga">
  <button id="salva" type="submit">Salva</button>
  <button type="button" id="annulla" onclick={() => app.annulla()}>Annulla</button>
  <button type="button" id="rileggi" onclick={() => app.rileggi()}>Rileggi</button>
  <button type="button" id="elimina" onclick={() => app.elimina()} disabled={!stato.corrente}>Elimina</button>
</div>
```

## Mostrare errori e conferme in Svelte {#vista-esito}
sintassi: class
cosa: Associa il messaggio alla zona di stato.
cerca: svelte 5 html frontend class esito inventario componenti api web
livello: medio
prova: esegui

Quando il controllo del prezzo avviene sul client non viene indicato un codice HTTP inventato.

```html
<p id="stato" role="status" class={stato.errore ? 'errore' : 'ok'}>
  {stato.messaggio}
  <strong>{stato.stato ? 'HTTP ' + stato.stato : ''}</strong>
</p>
```
