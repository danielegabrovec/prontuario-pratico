---
argomento: vista-inventario
titolo: Inventario · Vue 3
intro: Estrai i due progetti Frontend e Backend. Segui AVVIO.md e prova il client con node avvia.mjs vue django.
---

## Montare la vista Vue con createApp {#vista-avvio}
sintassi: createApp
cosa: Importa il componente dal file .vue e montalo nel contenitore della pagina.
cerca: vue 3 js frontend createapp avvio inventario componenti api web
livello: medio
prova: esegui

Il compilatore trasforma il template nella funzione di disegno durante la build.

```js
import {createApp} from 'vue'
import Scorte from './Scorte.vue'

createApp(Scorte).mount('atlante-scorte')
```

## Conservare la sessione con shallowRef {#vista-stato}
sintassi: shallowRef
cosa: Assegna il nuovo oggetto a stato.value quando il modello segnala una modifica.
cerca: vue 3 html frontend shallowref stato inventario componenti api web
livello: medio
prova: esegui

Con shallowRef la sostituzione del riferimento è importante perché una mutazione interna isolata non notifica la vista.

```html
<script setup>
import {shallowRef,onMounted} from 'vue'
import {iniziale,Sessione} from '../comune/sessione'
import {euro} from '../comune/dominio'

const stato=shallowRef(iniziale())
const app=new Sessione(s=>{stato.value=s},testo=>window.confirm(testo))
onMounted(()=>app.pagina())
</script>
```

## Cercare con submit.prevent in Vue {#vista-cerca}
sintassi: @submit.prevent
cosa: Intercetta la conferma del form senza ricaricare la pagina.
cerca: vue 3 html frontend submit prevent cerca inventario componenti api web
livello: medio
prova: esegui

La pressione di Invio e il pulsante Cerca applicano lo stesso filtro.

```html
<fieldset id="comandi" :disabled="stato.attesa">
  <legend>Archivio di esercizio · SQLite</legend>
  <form id="filtri" @submit.prevent="app.pagina()">
    <label>Nome prodotto
      <input type="search" name="q" placeholder="Prova PEN" maxlength="80"
          :value="stato.filtri.q"
          @input="app.filtro('q', $event.target.value)">
    </label>
```

## Aggiornare il criterio di ricerca Vue {#vista-modo}
sintassi: @change
cosa: Associa il valore corrente al select e inoltra la scelta alla sessione.
cerca: vue 3 html frontend change modo inventario componenti api web
livello: medio
prova: esegui

Prova il criterio Simile con pena per ritrovare Penna.

```html
<label>Ricerca
  <select name="modo" :value="stato.filtri.modo"
      @change="app.filtro('modo', $event.target.value)">
    <option value="prefisso">Inizia con</option>
    <option value="contiene">Contiene</option>
    <option value="parole">Tutte le parole</option>
    <option value="simile">Simile</option>
  </select>
</label>
```

## Collegare due soglie numeriche in Vue {#vista-limiti}
sintassi: :value
cosa: Usa due campi vincolati allo stato.
cerca: vue 3 html frontend value limiti inventario componenti api web
livello: medio
prova: esegui

Il controllo comune confronta gli estremi anche quando entrambi sono numeri validi.

```html
<label>Pezzi da
  <input name="minimo" type="number" min="0" max="1000000" required
      :value="stato.filtri.minimo"
      @input="app.filtro('minimo', $event.target.value)">
</label>
<label>Fino a
  <input name="massimo" type="number" min="0" max="1000000" required
      :value="stato.filtri.massimo"
      @input="app.filtro('massimo', $event.target.value)">
</label>
```

## Selezionare una riga con v-for e key {#vista-righe}
sintassi: v-for
cosa: La chiave è il codice del prodotto e rimane stabile quando cambia la posizione.
cerca: vue 3 html frontend v for righe inventario componenti api web
livello: medio
prova: esegui

Se la ricerca non restituisce righe, v-if rende visibile il messaggio.

```html
<tr v-for="p in stato.righe" :key="p.id">
  <td><button type="button" :aria-pressed="stato.corrente?.id === p.id"
    @click="app.apri(p.id)">{{ p.nome }}</button></td>
  <td>{{ p.pezzi }}</td>
  <td>{{ euro(p.centesimi) }} €</td>
</tr>
<tr v-if="!stato.righe.length"><td colspan="3">Nessun prodotto</td></tr>
```

## Mostrare il totale della pagina in Vue {#vista-totale}
sintassi: interpolazione
cosa: Leggi il totale già calcolato dalla sessione e il numero di cursori visitati.
cerca: vue 3 html frontend interpolazione totale inventario componenti api web
livello: medio
prova: esegui

Cercando PEN il totale iniziale si riduce da 12,40 a 2,40 euro.

```html
<div class="riga">
  <span>Pagina {{ stato.cursori.length }}</span>
  <strong id="totale">Valore pagina · {{ stato.totale }}</strong>
</div>
```

## Abilitare la navigazione a cursore in Vue {#vista-pagine}
sintassi: :disabled
cosa: Con una sola pagina visitata disabilita Prima e Precedente.
cerca: vue 3 html frontend disabled pagine inventario componenti api web
livello: medio
prova: esegui

L’azione Successiva è disponibile solo se il server ha restituito una riga aggiuntiva.

```html
<div class="riga pagine">
  <button type="button" id="prima" @click="app.pagina('prima')" :disabled="stato.cursori.length === 1">Prima pagina</button>
  <button type="button" id="indietro" @click="app.pagina('indietro')" :disabled="stato.cursori.length === 1">Precedente</button>
  <button type="button" id="avanti" @click="app.pagina('avanti')" :disabled="!stato.avanti">Successiva</button>
</div>
```

## Bloccare il codice durante la modifica in Vue {#vista-codice}
sintassi: :readonly
cosa: Distingui la creazione dalla modifica tramite il prodotto corrente.
cerca: vue 3 html frontend readonly codice inventario componenti api web
livello: medio
prova: esegui

Nuovo svuota il codice e consente di specificare una chiave diversa.

```html
<form id="editor" @submit.prevent="app.salva()">
  <h2>{{ stato.corrente ? 'Modifica articolo' : 'Nuovo articolo' }}</h2>
  <label>Codice
    <input id="id" type="number" min="1" max="2147483647" required
      :readonly="!!stato.corrente" :value="stato.bozza.id"
      @input="app.campo('id', $event.target.value)">
  </label>
```

## Mantenere una bozza del prezzo in Vue {#vista-prezzo}
sintassi: @input
cosa: Conserva i centesimi scritti con la virgola fino al submit.
cerca: vue 3 html frontend input prezzo inventario componenti api web
livello: medio
prova: esegui

Un valore come 1,009 rimane disponibile per la correzione.

```html
<label>Pezzi
  <input id="pezzi" type="number" min="0" max="1000000" required :value="stato.bozza.pezzi"
    @input="app.campo('pezzi', $event.target.value)">
</label>
<label>Prezzo in euro
  <input id="euro" inputmode="decimal" required :value="stato.bozza.euro"
    @input="app.campo('euro', $event.target.value)">
</label>
```

## Separare salvataggio e annullamento in Vue {#vista-azioni}
sintassi: @click
cosa: Solo Salva invia il modulo.
cerca: vue 3 html frontend click azioni inventario componenti api web
livello: medio
prova: esegui

Gli altri pulsanti richiamano comandi espliciti, quindi Rileggi non può avviare anche una scrittura.

```html
<div class="riga">
  <button id="salva" type="submit">Salva</button>
  <button type="button" id="annulla" @click="app.annulla()">Annulla</button>
  <button type="button" id="rileggi" @click="app.rileggi()">Rileggi</button>
  <button type="button" id="elimina" @click="app.elimina()" :disabled="!stato.corrente">Elimina</button>
</div>
```

## Mostrare stato ed errore HTTP in Vue {#vista-esito}
sintassi: :class
cosa: Cambia lo stile insieme al testo e al codice di risposta.
cerca: vue 3 html frontend class esito inventario componenti api web
livello: medio
prova: esegui

Dopo 412 il messaggio orienta alla rilettura e la bozza rimane nel campo.

```html
<p id="stato" role="status" :class="stato.errore ? 'errore' : 'ok'">
  {{ stato.messaggio }}
  <strong>{{ stato.stato ? 'HTTP ' + stato.stato : '' }}</strong>
</p>
```
