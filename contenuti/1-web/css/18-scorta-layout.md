---
argomento: scorta-layout
titolo: Magazzino · Griglia e accessibilità
intro: Confronta il codice con il progetto web scaricabile e ripeti le prove sugli stessi tre prodotti.
---

## Condividere i colori di base {#scorta-sistema}
sintassi: box-sizing
cosa: Dichiara i colori con proprietà personalizzate.
cerca: css magazzino sistema box sizing layout
livello: medio
prova: compila

Il modello border-box include il riempimento nella larghezza.

```css
* { box-sizing: border-box }
:root { color-scheme: light; --blu:#163552; --verde:#006456; --riga:#ccd9e5 }
body { margin:0; color:var(--blu); background:#f2f6fa; font:16px/1.5 system-ui,sans-serif }
main { width:min(1090px,100%); margin:auto; padding:clamp(16px,4vw,48px) }
```

## Allineare titolo e comando {#scorta-flex}
sintassi: flex-wrap
cosa: Distribuisci titolo e azione ai due lati.
cerca: css magazzino flex flex wrap layout
livello: medio
prova: compila

Consenti il ritorno a capo quando lo spazio si riduce.

```css
header { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap }
.sopra { margin:0; color:var(--verde); font-weight:700; letter-spacing:.045em }
h1 { margin:0; font-size:clamp(2rem,4vw,3rem); line-height:1.24; letter-spacing:-.04em }
```

## Disporre gli indicatori in griglia {#scorta-numeri}
sintassi: grid-template-columns
cosa: Riserva più spazio al valore monetario.
cerca: css magazzino numeri grid template columns layout
livello: medio
prova: compila

Le cifre tabulari aiutano a confrontare gli importi.

```css
.numeri { display:grid; grid-template-columns:1fr 1fr 1.5fr; gap:14px; padding:22px;
  background:#113556; color:#cee4f8; border-radius:14px }
.numeri div { min-width:0 }
strong { display:block; font-size:clamp(1.35rem,3vw,2rem); color:white; overflow-wrap:anywhere }
strong,dd,.importo { font-variant-numeric:tabular-nums }
```

## Allineare i filtri sulla base {#scorta-campi}
sintassi: align-items
cosa: Porta i controlli sulla stessa linea anche con etichette diverse.
cerca: css magazzino campi align items layout
livello: medio
prova: compila

Riduci la larghezza minima per evitare lo scorrimento.

```css
form { display:grid; grid-template-columns:1.4fr 1fr 1.1fr auto; align-items:end; gap:14px; margin:26px 0 }
label { min-width:0; font-size:.91rem; font-weight:600 }
button,input,select { font:inherit; border-radius:8px; min-height:44px }
input,select { display:block; width:100%; min-width:0; padding:9px; margin-top:5px;
  border:1px solid #7990a3; color:inherit; background:white; font-weight:400 }
```

## Distinguere tastiera e puntatore {#scorta-focus}
sintassi: :focus-visible
cosa: Disegna un contorno ben distanziato quando si usa la tastiera.
cerca: css magazzino focus focus visible layout
livello: medio
prova: compila

Un controllo disabilitato conserva la propria etichetta.

```css
button { padding:9px 16px; border:1px solid transparent; color:white; background:var(--verde); cursor:pointer }
button:disabled { cursor:wait; opacity:.72 }
button:hover:not(:disabled) { box-shadow:inset 0 0 0 2px #87b6bd }
:focus-visible { outline:3px solid #b04200; outline-offset:3px }
.secondario { color:var(--blu); background:white; border-color:#819db1 }
```

## Creare due pannelli flessibili {#scorta-pannelli}
sintassi: minmax
cosa: Assegna più spazio alla lista dei prodotti.
cerca: css magazzino pannelli minmax layout
livello: medio
prova: compila

La larghezza minima zero permette alle colonne di restringersi.

```css
.pannelli { display:grid; grid-template-columns:minmax(0,1.65fr) minmax(0,1fr); gap:18px }
.lista,aside { border-radius:13px; border:1px solid var(--riga); background:white; padding:20px }
aside { border-top:4px solid var(--verde) }
```

## Evidenziare la scelta corrente {#scorta-riga}
sintassi: aria-pressed
cosa: Usa lo stato del pulsante come selettore.
cerca: css magazzino riga aria pressed layout
livello: medio
prova: compila

Il testo Esaurito comunica la disponibilità anche senza colore.

```css
.prodotto { display:grid; width:100%; grid-template-columns:minmax(0,1fr) auto auto;
  align-items:center; gap:14px; min-height:64px; text-align:left; color:var(--blu);
  border-color:var(--riga); background:white; padding:12px }
.prodotto[aria-pressed=true] { border-color:#007667; background:#e5f7f1 }
.nome { overflow-wrap:anywhere; font-weight:650 }
.scorta { background:#e9f1fb; color:#214b77; padding:3px 9px; font-size:.87rem; border-radius:5px }
.esaurito { color:#912d34; background:#ffebed }
```

## Separare etichette e importi {#scorta-valori}
sintassi: font-weight
cosa: Disponi termini e valori in due colonne.
cerca: css magazzino valori font weight layout
livello: medio
prova: compila

Gli importi sono allineati a destra.

```css
dl { display:grid; grid-template-columns:1fr auto; gap:12px; margin-bottom:0 }
dd { font-weight:600; margin:0; text-align:right; overflow-wrap:anywhere; min-width:0 }
dt { color:#435c74 }
```

## Passare a una colonna su tablet {#scorta-tablet}
sintassi: @media
cosa: Riduci la griglia del modulo a due colonne.
cerca: css magazzino tablet media layout
livello: medio
prova: compila

Sposta il dettaglio sotto la lista entro 850 pixel.

```css
@media(max-width:850px) {
  form { grid-template-columns:1fr 1fr }
  .pannelli { grid-template-columns:1fr }
}
```

## Adattare il riepilogo al telefono {#scorta-telefono}
sintassi: grid-column
cosa: Usa l’intera riga per la cifra più lunga.
cerca: css magazzino telefono grid column layout
livello: medio
prova: compila

A 390 pixel i controlli diventano una sequenza verticale.

```css
@media(max-width:520px) {
  .numeri { grid-template-columns:1fr 1fr; gap:8px; padding:14px }
  .numeri div:last-child { grid-column:1/-1 }
  form { grid-template-columns:1fr; gap:8px; margin:16px 0 }
  .lista,aside { padding:14px }
  .prodotto { grid-template-columns:minmax(0,1fr) auto; gap:4px }
  .importo { grid-column:1/-1 }
  dl { grid-template-columns:minmax(0,1fr) minmax(0,1fr) }
}
```

## Stampare solo dati e dettaglio {#scorta-stampa}
sintassi: @media print
cosa: Nascondi le azioni durante la stampa.
cerca: css magazzino stampa media print layout
livello: medio
prova: compila

Cerca di non dividere un prodotto fra due pagine.

```css
@media print {
  header button,form,[role=status] { display:none }
  .numeri,.numeri strong { background:white; color:black }
  .pannelli { display:block }
  li,aside { break-inside:avoid }
}
```
