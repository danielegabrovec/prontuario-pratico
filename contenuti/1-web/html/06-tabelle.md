---
argomento: tabelle
titolo: Tabelle
intro: Righe, colonne, intestazioni, celle unite, gruppi e tabelle accessibili.
---

## Creare una tabella {#tabella}
ex: rp:html/5#1
sintassi: <table><tr><td>cella</td></tr></table>
cosa: `table` contiene le righe `tr`; ogni riga contiene le celle `td`. Le righe vanno sempre dichiarate, le colonne no.
cerca: table tr td righe colonne celle tabella dati creare griglia
livello: base
vedi: html.tabella-intestazioni, html.tabella-caption

```html
<table>
  <tr><td>Anna Bianchi</td><td>Roma</td></tr>
  <tr><td>Marco Conti</td><td>Milano</td></tr>
</table>
```

## Intitolare le colonne con le celle di intestazione {#tabella-intestazioni}
sintassi: <th>testo</th>
cosa: `th` è una cella di intestazione: di solito in grassetto e centrata, e usata dagli screen reader per annunciare ogni dato.
cerca: th intestazioni header cell titolo colonna table header grassetto
livello: base
vedi: html.tabella-scope

```html
<table>
  <tr><th>Nome</th><th>Città</th></tr>
  <tr><td>Giulia Amato</td><td>Torino</td></tr>
  <tr><td>Luca Ferri</td><td>Milano</td></tr>
</table>
```

## Dire a che cosa si riferisce l’intestazione {#tabella-scope}
sintassi: <th scope="col|row|colgroup|rowgroup">
cosa: `scope="col"` intitola una colonna, `scope="row"` una riga: lo screen reader legge «Telefono: 333 000 0105» invece di una cella isolata.
cerca: scope col row th accessibilità intestazione riga colonna screen reader associazione
livello: base

```html
<table>
  <tr><th scope="col">Nome</th><th scope="col">Telefono</th></tr>
  <tr><th scope="row">Sara Bruni</th><td>333 000 0105</td></tr>
  <tr><th scope="row">Paolo Galli</th><td>333 000 0106</td></tr>
</table>
```

## Dare un titolo alla tabella {#tabella-caption}
sintassi: <caption>titolo</caption>
cosa: `caption` è il titolo della tabella e va subito dopo l’apertura di `table`; gli screen reader lo annunciano prima dei dati.
cerca: caption didascalia titolo tabella descrizione accessibilità nome tabella
livello: base

```html
<table>
  <caption>Contatti del gruppo Amici</caption>
  <tr><th scope="col">Nome</th><th scope="col">Città</th></tr>
  <tr><td>Giulia Amato</td><td>Torino</td></tr>
  <tr><td>Elena Costa</td><td>Bologna</td></tr>
</table>
```

## Separare intestazione, corpo e piede {#tabella-sezioni}
sintassi: <thead> <tbody> <tfoot>
cosa: Raggruppano le righe in parti con un ruolo: intestazione, dati, riepilogo. Il browser li usa anche per ripetere le intestazioni in stampa.
cerca: thead tbody tfoot sezioni struttura corpo intestazione piede raggruppare righe
livello: base

Quando usi `thead` e `tfoot`, metti i dati dentro `tbody`.

```html
<table>
  <thead>
    <tr><th scope="col">Contatto</th><th scope="col">Minuti</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Anna</th><td>19</td></tr>
    <tr><th scope="row">Marco</th><td>22</td></tr>
  </tbody>
</table>
```

## Aggiungere una riga di totale {#tabella-totale}
sintassi: <tfoot><tr><th scope="row">Totale</th><td>n</td></tr></tfoot>
cosa: `tfoot` ospita totali e riepiloghi; si scrive dopo `tbody` e il browser lo mostra in fondo alla tabella.
cerca: tfoot totale riepilogo somma piede tabella ultima riga conteggio
livello: medio

```html
<table>
  <tbody>
    <tr><th scope="row">Anna</th><td>19</td></tr>
    <tr><th scope="row">Marco</th><td>22</td></tr>
  </tbody>
  <tfoot>
    <tr><th scope="row">Totale</th><td>41</td></tr>
  </tfoot>
</table>
```

## Unire celle in orizzontale {#tabella-colspan}
ex: rp:html/5#2
sintassi: <td colspan="n">
cosa: `colspan` fa occupare a una cella più colonne; le altre celle della riga diminuiscono di conseguenza.
cerca: colspan unire celle orizzontale colonne span cella larga titolo di gruppo
livello: base

```html
<table>
  <tr><th colspan="2" scope="colgroup">Anna Bianchi</th></tr>
  <tr><th scope="row">Città</th><td>Roma</td></tr>
  <tr><th scope="row">Gruppo</th><td>Famiglia</td></tr>
</table>
```

## Unire celle in verticale {#tabella-rowspan}
sintassi: <td rowspan="n">
cosa: `rowspan` fa occupare a una cella più righe; nelle righe sotto salti la cella già occupata.
cerca: rowspan unire celle verticale righe span cella alta raggruppare
livello: base

```html
<table>
  <tr><th scope="row" rowspan="2">Lavoro</th><td>Marco Conti</td></tr>
  <tr><td>Luca Ferri</td></tr>
  <tr><th scope="row">Amici</th><td>Giulia Amato</td></tr>
</table>
```

## Formattare colonne intere {#tabella-colgroup}
sintassi: <colgroup><col span="n"></colgroup>
cosa: `colgroup` e `col` descrivono le colonne senza toccare le celle, per dare a una colonna intera una larghezza o uno sfondo.
cerca: col colgroup colonna larghezza sfondo stile colonna intera span formattare
livello: medio

`colgroup` va dopo `caption` e prima di `thead`.

```html
<table>
  <colgroup>
    <col style="width: 10rem">
    <col style="background: #eef">
  </colgroup>
  <tr><th scope="col">Nome</th><th scope="col">Città</th></tr>
  <tr><td>Anna</td><td>Roma</td></tr>
</table>
```

## Associare le celle a intestazioni complesse {#tabella-headers}
sintassi: <th id="x"> … <td headers="x y">
cosa: Quando `scope` non è sufficiente (intestazioni su più livelli), `headers` elenca gli `id` delle intestazioni che riguardano la cella.
cerca: headers id celle complesse intestazioni multiple livelli accessibilità tabella complessa
livello: avanzato

```html
<table>
  <tr><td></td><th id="citta" scope="col">Città</th><th id="gr" scope="col">Gruppo</th></tr>
  <tr><th id="anna" scope="row">Anna</th><td headers="anna citta">Roma</td><td headers="anna gr">Famiglia</td></tr>
</table>
```

## Intestazioni di gruppi di righe e colonne {#tabella-scope-gruppo}
sintassi: <th scope="rowgroup"> · <th scope="colgroup">
cosa: `scope="rowgroup"` intitola un intero `tbody`; `scope="colgroup"` intitola una fascia di colonne.
cerca: rowgroup colgroup scope gruppi tbody raggruppamenti titolo di gruppo tabella grande
livello: medio

```html
<table>
  <tbody>
    <tr><th scope="rowgroup" colspan="2">Famiglia</th></tr>
    <tr><td>Anna Bianchi</td><td>Roma</td></tr>
    <tr><td>Paolo Galli</td><td>Napoli</td></tr>
  </tbody>
</table>
```

## Usare più corpi nella stessa tabella {#tabella-tbody-multipli}
sintassi: <tbody> … </tbody> <tbody> … </tbody>
cosa: Una tabella può avere più `tbody`: servono a separare gruppi di righe, per esempio per categoria.
cerca: più tbody gruppi righe sezioni categorie raggruppamento separare blocchi tabella
livello: medio

```html
<table>
  <tbody>
    <tr><th scope="row">Roma</th><td>Anna, Davide</td></tr>
  </tbody>
  <tbody>
    <tr><th scope="row">Milano</th><td>Marco, Luca</td></tr>
  </tbody>
</table>
```

## Lasciare vuota la cella d’angolo {#tabella-angolo}
sintassi: <tr><td></td><th scope="col">…</th></tr>
cosa: In una tabella con intestazioni di riga e di colonna la cella in alto a sinistra non intitola niente: lasciala come `td` vuoto.
cerca: cella angolo vuota intestazione doppia tabella incrocio th vuoto accessibilità
livello: medio

```html
<table>
  <tr><td></td><th scope="col">Chiamate</th><th scope="col">Minuti</th></tr>
  <tr><th scope="row">Anna</th><td>2</td><td>19</td></tr>
  <tr><th scope="row">Marco</th><td>2</td><td>22</td></tr>
</table>
```

## Confrontare più elementi in una tabella {#tabella-confronto}
sintassi: intestazioni di colonna e di riga insieme
cosa: Per confrontare caratteristiche, metti gli oggetti nelle colonne e i criteri nelle righe, entrambi con `th` e il giusto `scope`.
cerca: confronto comparazione piani prezzi caratteristiche matrice tabella doppia entrata
livello: medio

```html
<table>
  <caption>Piani a confronto</caption>
  <tr><td></td><th scope="col">Base</th><th scope="col">Pro</th></tr>
  <tr><th scope="row">Contatti</th><td>100</td><td>Illimitati</td></tr>
  <tr><th scope="row">Prezzo</th><td>0 €</td><td>5 €</td></tr>
</table>
```

## Allineare i numeri a destra {#tabella-numeri}
sintassi: td { text-align: right; }
cosa: Gli importi si leggono meglio allineati a destra; il CSS `font-variant-numeric: tabular-nums` rende le cifre della stessa larghezza.
cerca: allineamento numeri destra text-align importi colonna numerica tabular-nums decimali
livello: medio

```html
<style>
  td.num { text-align: right; font-variant-numeric: tabular-nums; }
</style>
<table>
  <tr><th scope="row">Anna</th><td class="num">19</td></tr>
  <tr><th scope="row">Marco</th><td class="num">122</td></tr>
</table>
```

## Disegnare i bordi della tabella {#tabella-bordi}
sintassi: table { border-collapse: collapse; } td { border: 1px solid; }
cosa: Con `border-collapse: collapse` i bordi delle celle si fondono in una sola linea; l’attributo HTML `border` è obsoleto.
cerca: border bordi griglia linee celle css collapse separate contorno tabella
livello: base

```html
<style>
  table { border-collapse: collapse; }
  th, td { border: 1px solid gray; padding: 0.4rem; }
</style>
<table>
  <tr><th>Nome</th><th>Città</th></tr>
  <tr><td>Anna</td><td>Roma</td></tr>
</table>
```

## Colorare le righe alternate {#tabella-strisce}
sintassi: tbody tr:nth-child(even) { background: colore; }
cosa: Righe pari e dispari con sfondi diversi aiutano a seguire una riga lunga; si fa con il CSS, senza classi sulle righe.
cerca: zebra strisce righe alternate nth-child even odd sfondo leggibilità tabella lunga
livello: base

```html
<style>
  tbody tr:nth-child(even) { background: #eef3f7; }
</style>
<table>
  <tbody>
    <tr><td>Anna</td><td>Roma</td></tr>
    <tr><td>Marco</td><td>Milano</td></tr>
    <tr><td>Giulia</td><td>Torino</td></tr>
  </tbody>
</table>
```

## Far scorrere una tabella larga su schermo stretto {#tabella-scorrevole}
sintassi: <div role="region" tabindex="0" style="overflow-x: auto">
cosa: Un contenitore con `overflow-x: auto` fa scorrere la tabella di lato; `tabindex="0"` permette di scorrerla con la tastiera.
cerca: tabella larga scroll orizzontale overflow responsive mobile contenitore scorrevole
livello: medio

```html
<div role="region" aria-label="Rubrica" tabindex="0" style="overflow-x: auto">
  <table>
    <tr><th>Nome</th><th>Email</th><th>Telefono</th><th>Città</th></tr>
    <tr><td>Anna</td><td>anna@example.com</td><td>333 000 0101</td><td>Roma</td></tr>
  </table>
</div>
```

## Mettere pulsanti di azione in ogni riga {#tabella-azioni}
sintassi: <td><button type="button" aria-label="…">…</button></td>
cosa: Se più pulsanti hanno lo stesso testo («Elimina»), l’`aria-label` indica a quale riga si riferiscono.
cerca: azioni riga pulsante elimina modifica button tabella aria-label crud icone
livello: medio

```html
<table>
  <tr><th scope="col">Nome</th><th scope="col">Azioni</th></tr>
  <tr>
    <th scope="row">Anna Bianchi</th>
    <td><button type="button" aria-label="Elimina Anna Bianchi">Elimina</button></td>
  </tr>
</table>
```

## Rendere una colonna ordinabile {#tabella-ordinabile}
sintassi: <th aria-sort="ascending|descending|none"><button>
cosa: Metti un pulsante nell’intestazione e `aria-sort` sulla colonna ordinata: lo screen reader annuncia l’ordine corrente.
cerca: ordinare sort colonna aria-sort intestazione cliccabile tabella ordinabile accessibile
livello: avanzato

Il markup non ordina da solo: serve JavaScript che riordini le righe e aggiorni `aria-sort`.

```html
<table>
  <tr>
    <th scope="col" aria-sort="ascending"><button type="button">Nome</button></th>
    <th scope="col"><button type="button">Città</button></th>
  </tr>
  <tr><td>Anna</td><td>Roma</td></tr>
</table>
```

## Usare le tabelle solo per dati {#tabella-solo-dati}
sintassi: tabella = dati · layout = CSS (grid, flex)
cosa: Una tabella descrive dati con righe e colonne in relazione; per impaginare il sito usa il CSS, non celle nascoste.
cerca: table layout impaginazione tabelle per layout evitare grid flex anni novanta semantica
livello: base

```html
<table>
  <caption>Gruppi e numero di contatti</caption>
  <tr><th scope="col">Gruppo</th><th scope="col">Contatti</th></tr>
  <tr><th scope="row">Famiglia</th><td>2</td></tr>
  <tr><th scope="row">Amici</th><td>3</td></tr>
</table>
```
