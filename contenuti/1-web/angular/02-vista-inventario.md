---
argomento: vista-inventario
titolo: Inventario · Angular
intro: Estrai i due progetti Frontend e Backend. Segui AVVIO.md e prova il client con node avvia.mjs angular django.
---

## Definire un componente Angular standalone {#vista-avvio}
sintassi: @Component
cosa: Usa un selettore coerente con la pagina HTML e collega il file esterno del template.
cerca: angular ts frontend component avvio inventario componenti api web
livello: medio
prova: esegui

Entrambe le versioni Angular compilano lo stesso componente.

```ts
@Component({
  selector:'atlante-scorte',
  standalone:true,
  templateUrl:'./scorte.html'
})
```

## Aggiornare un signal da una risposta API {#vista-stato}
sintassi: signal
cosa: All’avvio ngOnInit richiede la prima pagina.
cerca: angular ts frontend signal stato inventario componenti api web
livello: medio
prova: esegui

Ogni risposta aggiorna il signal con set e il template legge il nuovo stato tramite una chiamata.

```ts
export class Scorte implements OnInit {
  readonly stato=signal(iniziale())
  readonly euro=euro
  readonly app=new Sessione(s=>this.stato.set(s),testo=>window.confirm(testo))
  ngOnInit(){void this.app.pagina()}
}

bootstrapApplication(Scorte).catch(e=>console.error(e))
```

## Gestire il submit di ricerca in Angular {#vista-cerca}
sintassi: (submit)
cosa: Impedisci il comportamento predefinito e richiedi i prodotti.
cerca: angular html frontend submit cerca inventario componenti api web
livello: medio
prova: esegui

Il campo usa la proprietà value e l’evento input per mantenere separata la ricerca in preparazione.

```html
<fieldset id="comandi" [disabled]="stato().attesa">
  <legend>Archivio di esercizio · SQLite</legend>
  <form id="filtri" (submit)="$event.preventDefault(); app.pagina()">
    <label>Nome prodotto
      <input type="search" name="q" placeholder="Prova PEN" maxlength="80"
          [value]="stato().filtri.q"
          (input)="app.filtro('q', $any($event.target).value)">
    </label>
```

## Leggere un select Angular al cambio {#vista-modo}
sintassi: (change)
cosa: Estrai il valore dal target dell’evento.
cerca: angular html frontend change modo inventario componenti api web
livello: medio
prova: esegui

In questa vista $any limita al solo target il punto in cui il template rinuncia alla verifica del tipo.

```html
<label>Ricerca
  <select name="modo" [value]="stato().filtri.modo"
      (change)="app.filtro('modo', $any($event.target).value)">
    <option value="prefisso">Inizia con</option>
    <option value="contiene">Contiene</option>
    <option value="parole">Tutte le parole</option>
    <option value="simile">Simile</option>
  </select>
</label>
```

## Filtrare le scorte con due input Angular {#vista-limiti}
sintassi: [value]
cosa: Aggiorna minimo e massimo indipendentemente.
cerca: angular html frontend value limiti inventario componenti api web
livello: medio
prova: esegui

Il dominio rifiuta l’intervallo invertito prima di contattare il servizio.

```html
<label>Pezzi da
  <input name="minimo" type="number" min="0" max="1000000" required
      [value]="stato().filtri.minimo"
      (input)="app.filtro('minimo', $any($event.target).value)">
</label>
<label>Fino a
  <input name="massimo" type="number" min="0" max="1000000" required
      [value]="stato().filtri.massimo"
      (input)="app.filtro('massimo', $any($event.target).value)">
</label>
```

## Elencare le righe con @for, track e @empty {#vista-righe}
sintassi: @for
cosa: Usa track p.id per identificare la riga e @empty per la lista vuota.
cerca: angular html frontend for righe inventario componenti api web
livello: medio
prova: esegui

La selezione è leggibile anche con aria-pressed.

```html
@for (p of stato().righe; track p.id) {
<tr>
  <td><button type="button" [attr.aria-pressed]="stato().corrente?.id === p.id"
    (click)="app.apri(p.id)">{{ p.nome }}</button></td>
  <td>{{ p.pezzi }}</td>
  <td>{{ euro(p.centesimi) }} €</td>
</tr>
} @empty {
<tr><td colspan="3">Nessun prodotto</td></tr>
}
```

## Leggere i valori derivati in Angular {#vista-totale}
sintassi: stato()
cosa: Il signal contiene il valore delle sole righe visibili.
cerca: angular html frontend stato totale inventario componenti api web
livello: medio
prova: esegui

Il sesto prodotto serve alla paginazione e non entra nel totale.

```html
<div class="riga">
  <span>Pagina {{ stato().cursori.length }}</span>
  <strong id="totale">Valore pagina · {{ stato().totale }}</strong>
</div>
```

## Associare disabled alla pila dei cursori {#vista-pagine}
sintassi: [disabled]
cosa: La cronologia conserva l’ID di partenza di ogni pagina.
cerca: angular html frontend disabled pagine inventario componenti api web
livello: medio
prova: esegui

Precedente rimuove un cursore e Prima pagina torna direttamente a zero.

```html
<div class="riga pagine">
  <button type="button" id="prima" (click)="app.pagina('prima')" [disabled]="stato().cursori.length === 1">Prima pagina</button>
  <button type="button" id="indietro" (click)="app.pagina('indietro')" [disabled]="stato().cursori.length === 1">Precedente</button>
  <button type="button" id="avanti" (click)="app.pagina('avanti')" [disabled]="!stato().avanti">Successiva</button>
</div>
```

## Proteggere il codice con readOnly in Angular {#vista-codice}
sintassi: [readOnly]
cosa: Imposta la proprietà DOM del campo e non un attributo testuale.
cerca: angular html frontend readonly codice inventario componenti api web
livello: medio
prova: esegui

Quando esiste una riga selezionata la chiave viene mostrata senza consentire modifiche.

```html
<form id="editor" (submit)="$event.preventDefault(); app.salva()">
  <h2>{{ stato().corrente ? 'Modifica articolo' : 'Nuovo articolo' }}</h2>
  <label>Codice
    <input id="id" type="number" min="1" max="2147483647" required
      [readOnly]="!!stato().corrente" [value]="stato().bozza.id"
      (input)="app.campo('id', $any($event.target).value)">
  </label>
```

## Leggere quantità e prezzo da Angular {#vista-prezzo}
sintassi: (input)
cosa: Usa la tastiera numerica per la quantità e l’indicazione decimal per il prezzo.
cerca: angular html frontend input prezzo inventario componenti api web
livello: medio
prova: esegui

La conversione definitiva avviene solo alla conferma.

```html
<label>Pezzi
  <input id="pezzi" type="number" min="0" max="1000000" required [value]="stato().bozza.pezzi"
    (input)="app.campo('pezzi', $any($event.target).value)">
</label>
<label>Prezzo in euro
  <input id="euro" inputmode="decimal" required [value]="stato().bozza.euro"
    (input)="app.campo('euro', $any($event.target).value)">
</label>
```

## Collegare il modulo ai comandi Angular {#vista-azioni}
sintassi: (click)
cosa: Annulla ripristina la copia in memoria.
cerca: angular html frontend click azioni inventario componenti api web
livello: medio
prova: esegui

Rileggi interroga il servizio e richiede il consenso se ci sono modifiche da perdere.

```html
<div class="riga">
  <button id="salva" type="submit">Salva</button>
  <button type="button" id="annulla" (click)="app.annulla()">Annulla</button>
  <button type="button" id="rileggi" (click)="app.rileggi()">Rileggi</button>
  <button type="button" id="elimina" (click)="app.elimina()" [disabled]="!stato().corrente">Elimina</button>
</div>
```

## Visualizzare l’esito di una API in Angular {#vista-esito}
sintassi: role="status"
cosa: Aggiorna messaggio e classe con lo stato della sessione.
cerca: angular html frontend role status esito inventario componenti api web
livello: medio
prova: esegui

Il test attende il messaggio della nuova operazione prima di confrontare il campo ripristinato.

```html
<p id="stato" role="status" [class]="stato().errore ? 'errore' : 'ok'">
  {{ stato().messaggio }}
  <strong>{{ stato().stato ? 'HTTP ' + stato().stato : '' }}</strong>
</p>
```
