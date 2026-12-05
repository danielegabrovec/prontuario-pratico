---
argomento: html-java
titolo: Analizzare HTML con jsoup
intro: jsoup legge e modifica una pagina HTML in Java con i selettori CSS, e sa anche ripulire l’HTML non fidato. Sulla pagina `pagina.html` della rubrica.
---

## Cercare elementi con un selettore CSS in jsoup {#java-jsoup-seleziona}
sintassi: Jsoup.parse(file, "UTF-8") · pagina.select("selettore") · pagina.selectFirst("selettore")
cosa: `Jsoup.parse` legge un file o un testo HTML e restituisce il `Document`. `select` restituisce tutti gli elementi che corrispondono a un selettore CSS (`Elements`), `selectFirst` il primo o `null`.
cerca: jsoup parse select selectFirst Elements selettore css java leggere html scraping parsing
concetto: formato.html-seleziona
livello: base
vedi: md.py-bs4-seleziona, md.js-cheerio-seleziona, md.cs-anglesharp-seleziona

```java
import java.io.File;
import org.jsoup.Jsoup;

var pagina = Jsoup.parse(new File("pagina.html"), "UTF-8");
var righe = pagina.select("#contatti tbody tr");
System.out.println(pagina.title() + " " + righe.size() + " " + righe.first().attr("data-id"));
System.out.println(pagina.select("#gruppi li").eachText());
```

```uscita
Rubrica di prova 8 1
[Famiglia, Amici, Lavoro]
```

## Leggere il testo di un elemento in jsoup {#java-jsoup-testo}
sintassi: elemento.text() · elemento.ownText() · elemento.html() · elementi.eachText()
cosa: `text()` dà il testo dell’elemento e dei figli, con gli spazi normalizzati; `ownText()` solo quello suo; `html()` il codice interno. `eachText()` restituisce il testo di ogni elemento in una lista.
cerca: jsoup text ownText html eachText testo elemento contenuto lista java estrarre
concetto: formato.html-testo
livello: base
vedi: md.py-bs4-testo, md.js-cheerio-testo

```java
import java.io.File;
import org.jsoup.Jsoup;

var pagina = Jsoup.parse(new File("pagina.html"), "UTF-8");
var intro = pagina.selectFirst("p.intro");
System.out.println(intro.text());
System.out.println(intro.html());
System.out.println(pagina.selectFirst("tr[data-id=1]").children().eachText());
```

```uscita
Elenco dei contatti con telefono ed email.
Elenco dei <strong>contatti</strong> con telefono ed email.
[Anna, Bianchi, 333 000 0101, anna@example.com, Roma]
```

## Leggere attributi e indirizzi assoluti in jsoup {#java-jsoup-attributi}
sintassi: elemento.attr("nome") · elemento.absUrl("href") · elemento.hasClass("classe")
cosa: `attr` legge un attributo (stringa vuota se manca). Se passi un indirizzo di base a `parse`, `absUrl("href")` trasforma i collegamenti relativi in assoluti.
cerca: jsoup attr absUrl hasClass href collegamenti link relativi assoluti baseUri estrarre
concetto: formato.html-attributo
livello: medio
vedi: md.py-bs4-attributi, md.js-cheerio-attributi

```java
import java.io.File;
import org.jsoup.Jsoup;

var pagina = Jsoup.parse(new File("pagina.html"), "UTF-8", "https://example.com/rubrica/");
for (var a : pagina.select("nav a")) {
    System.out.println(a.text() + " " + a.attr("href") + " " + a.absUrl("href") + " " + a.hasClass("attivo"));
}
```

```uscita
Contatti /contatti https://example.com/contatti false
Gruppi /gruppi https://example.com/gruppi true
Aiuto https://example.com/aiuto https://example.com/aiuto false
```

## Estrarre una tabella HTML in dati con jsoup {#java-jsoup-tabella}
sintassi: pagina.select("tbody tr") · riga.select("td").eachText()
cosa: Si leggono le intestazioni dai `th`, poi per ogni riga le celle con `eachText()`, e un `LinkedHashMap` le abbina: nome della colonna e valore della cella, nell’ordine della tabella.
cerca: jsoup tabella html dati mappa th td righe eachText LinkedHashMap scraping
concetto: formato.html-tabella
livello: medio
vedi: md.py-bs4-tabella, md.go-goquery-tabella

```java
import java.io.File;
import java.util.LinkedHashMap;
import org.jsoup.Jsoup;

var pagina = Jsoup.parse(new File("pagina.html"), "UTF-8");
var colonne = pagina.select("#contatti thead th").eachText();
for (var riga : pagina.select("#contatti tbody tr").subList(0, 2)) {
    var celle = riga.select("td").eachText();
    var contatto = new LinkedHashMap<String, String>();
    for (int i = 0; i < colonne.size(); i++) contatto.put(colonne.get(i), celle.get(i));
    System.out.println(contatto);
}
```

```uscita
{Nome=Anna, Cognome=Bianchi, Telefono=333 000 0101, Email=anna@example.com, Città=Roma}
{Nome=Marco, Cognome=Conti, Telefono=333 000 0102, Email=marco@example.com, Città=Milano}
```

## Modificare una pagina con jsoup e salvarla {#java-jsoup-modifica}
sintassi: elemento.text("…") · elementi.remove() · elemento.appendElement("p") · pagina.outerHtml()
cosa: Gli stessi metodi di lettura, con un argomento, scrivono. `appendElement` crea e aggiunge un figlio, `remove` toglie gli elementi; `outerHtml()` restituisce la pagina da scrivere in un file.
cerca: jsoup modificare appendElement remove text addClass outerHtml salvare html cambiare pagina java
concetto: formato.html-modifica
livello: medio
vedi: md.py-bs4-modifica, md.js-cheerio-modifica

```java
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import org.jsoup.Jsoup;

var pagina = Jsoup.parse(new File("pagina.html"), "UTF-8");
pagina.selectFirst("h1").text("Contatti");
pagina.select("nav").remove();
pagina.selectFirst("footer").appendElement("p").addClass("nota").text("Aggiornato");
Files.writeString(Path.of("nuova.html"), pagina.outerHtml());
System.out.println(pagina.selectFirst("h1").outerHtml());
System.out.println(pagina.select("footer p").size());
```

```uscita
<h1 id="titolo">Contatti</h1>
2
```

## Ripulire l’HTML non fidato con jsoup {#java-jsoup-pulisci}
sintassi: Jsoup.clean(html, Safelist.basic())
cosa: `clean` tiene solo i tag e gli attributi ammessi dalla lista (`Safelist`) e toglie il resto: script, gestori di eventi, indirizzi `javascript:`. Serve dopo aver convertito un Markdown non tuo.
cerca: jsoup clean Safelist basic sanitize xss sicurezza html pulire script filtro
livello: avanzato
vedi: md.java-commonmark-sicuro

`Safelist.none()` toglie tutti i tag e lascia solo il testo.

```java
import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;

var sporco = "<p onclick=\"x()\">Ciao <b>mondo</b><script>x()</script> <a href=\"javascript:x()\">clic</a></p>";
System.out.println(Jsoup.clean(sporco, Safelist.basic()));
System.out.println(Jsoup.clean(sporco, Safelist.none()));
```

```uscita
<p>Ciao <b>mondo</b> <a rel="nofollow">clic</a></p>
Ciao mondo clic
```
