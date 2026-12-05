---
argomento: testi
titolo: Testi (stringhe)
intro: Creare, cercare, tagliare, confrontare e formattare i testi, anche con accenti e culture diverse.
---

## Le stringhe non si modificano {#stringhe-immutabili}
sintassi: nuovo = testo.Metodo(); testo = nuovo;
cosa: Un `string` è immutabile: i metodi come `ToUpper` o `Replace` non cambiano l’originale, restituiscono un testo nuovo che devi assegnare.
cerca: immutable immutabilità string modificare risultato nuovo errore classico
livello: base
vedi: cs.stringbuilder

```csharp
string nome = "anna";
nome.ToUpper();
Console.WriteLine(nome);
nome = nome.ToUpper();
Console.WriteLine(nome);
```

```uscita
anna
ANNA
```

## Contare i caratteri di un testo {#testo-lunghezza}
sintassi: testo.Length
cosa: `Length` è una proprietà, non un metodo: dà il numero di unità UTF-16. Un’emoji o un carattere raro può valere due unità.
cerca: length lunghezza stringa quanti caratteri size count
concetto: testo.lunghezza
livello: base

```csharp
string nome = "Anna Bianchi";
Console.WriteLine(nome.Length);
```

```uscita
12
```

## Unire due testi {#concatena}
sintassi: a + b · string.Concat(a, b)
cosa: L’operatore `+` incolla due testi. `string.Concat` unisce più valori in una sola chiamata. Per molti pezzi in un ciclo usa `StringBuilder`.
cerca: concat concatenare unire stringhe più append
concetto: testo.concatena
livello: base
vedi: cs.stringbuilder, cs.interpolazione

```csharp
string nome = "Anna", cognome = "Bianchi";
string completo = nome + " " + cognome;
string altro = string.Concat(nome, " ", cognome);
Console.WriteLine(completo);
Console.WriteLine(completo == altro);
```

```uscita
Anna Bianchi
True
```

## Formattare numeri dentro un testo {#interpolazione-formati}
sintassi: $"{valore:formato}" · $"{valore,larghezza}"
cosa: Dopo i due punti metti il formato (`N2` migliaia e due decimali, `P1` percentuale, `X` esadecimale); dopo la virgola la larghezza, negativa per allineare a sinistra.
cerca: format specifier alignment N2 P X D padding larghezza colonne interpolated
livello: medio
vedi: cs.formato-numeri

Il risultato dipende dalla cultura corrente: impostala se vuoi un output stabile.

```csharp
using System.Globalization;

CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("it-IT");
double prezzo = 1234.5;
string nome = "Anna";
Console.WriteLine($"Totale: {prezzo:N2}");
Console.WriteLine($"[{nome,-8}] [{42,5}]");
Console.WriteLine($"{0.256:P1} - {255:X} - {7:D3}");
```

```uscita
Totale: 1.234,50
[Anna    ] [   42]
25,6% - FF - 007
```

## Costruire un testo lungo con StringBuilder {#stringbuilder}
sintassi: var sb = new StringBuilder(); sb.Append(valore);
cosa: `StringBuilder` modifica un buffer invece di creare un testo nuovo a ogni aggiunta. È la scelta giusta nei cicli con molte concatenazioni.
cerca: stringbuilder append appendline buffer prestazioni ciclo costruire stringa
livello: medio
vedi: cs.concatena

```csharp
using System.Text;

var sb = new StringBuilder();
foreach (string nome in new[] { "Anna", "Marco", "Giulia" })
{
    sb.Append(nome).Append(", ");
}
sb.Length -= 2;
Console.WriteLine(sb);
```

```uscita
Anna, Marco, Giulia
```

## Convertire in maiuscolo {#maiuscolo}
sintassi: testo.ToUpper() · testo.ToUpperInvariant()
cosa: `ToUpper` usa la cultura corrente. Per identificatori e confronti tecnici preferisci `ToUpperInvariant`, che non cambia da computer a computer.
cerca: uppercase maiuscole capslock toupper invariant turco
concetto: testo.maiuscolo
livello: base
vedi: cs.minuscolo

```csharp
string nome = "Anna Bianchi";
Console.WriteLine(nome.ToUpper());
Console.WriteLine(nome.ToUpperInvariant());
```

```uscita
ANNA BIANCHI
ANNA BIANCHI
```

## Convertire in minuscolo {#minuscolo}
sintassi: testo.ToLower() · testo.ToLowerInvariant()
cosa: Trasforma tutte le lettere in minuscole. Prima di confrontare email o chiavi usa `ToLowerInvariant`, oppure un confronto che ignora le maiuscole.
cerca: lowercase minuscole tolower invariant normalizzare email
concetto: testo.minuscolo
livello: base
vedi: cs.confronto-testi

```csharp
string email = "Anna.Bianchi@Example.com";
Console.WriteLine(email.ToLowerInvariant());
```

```uscita
anna.bianchi@example.com
```

## Togliere gli spazi ai bordi {#trim}
sintassi: testo.Trim() · TrimStart() · TrimEnd() · Trim('-')
cosa: `Trim` toglie spazi, tabulazioni e a capo da entrambi i lati. Con un carattere come argomento toglie quel carattere.
cerca: trim spazi bianchi whitespace pulire bordi strip trimstart trimend
concetto: testo.rimuovi-spazi
livello: base

```csharp
string testo = "  ciao  ";
Console.WriteLine($"[{testo.Trim()}]");
Console.WriteLine($"[{testo.TrimStart()}]");
Console.WriteLine($"[{testo.TrimEnd()}]");
Console.WriteLine("--ciao--".Trim('-'));
```

```uscita
[ciao]
[ciao  ]
[  ciao]
ciao
```

## Verificare se un testo ne contiene un altro {#contains}
sintassi: testo.Contains(parte) · testo.Contains(parte, StringComparison)
cosa: Restituisce `true` se la parte compare nel testo. Di serie distingue maiuscole e minuscole; per ignorarle passa `StringComparison.OrdinalIgnoreCase`.
cerca: contains cercare sottostringa trovare includes case insensitive
concetto: testo.contiene
livello: base

```csharp
string frase = "Il gatto dorme";
Console.WriteLine(frase.Contains("gatto"));
Console.WriteLine(frase.Contains("GATTO"));
Console.WriteLine(frase.Contains("GATTO", StringComparison.OrdinalIgnoreCase));
```

```uscita
True
False
True
```

## Verificare come inizia un testo {#starts-with}
sintassi: testo.StartsWith(prefisso, StringComparison.Ordinal)
cosa: Controlla il prefisso. Senza `StringComparison` il confronto dipende dalla cultura: per codici e percorsi indica `Ordinal`.
cerca: startswith prefisso inizio comincia con begins
concetto: testo.inizia-con
livello: base
vedi: cs.ends-with

```csharp
string file = "relazione.pdf";
Console.WriteLine(file.StartsWith("rel", StringComparison.Ordinal));
Console.WriteLine(file.StartsWith("REL", StringComparison.OrdinalIgnoreCase));
```

```uscita
True
True
```

## Verificare come finisce un testo {#ends-with}
sintassi: testo.EndsWith(suffisso, StringComparison.OrdinalIgnoreCase)
cosa: Controlla il suffisso, utile per le estensioni dei file. Con `OrdinalIgnoreCase` `.PDF` e `.pdf` sono uguali.
cerca: endswith suffisso estensione finisce con termina
concetto: testo.finisce-con
livello: base
vedi: cs.starts-with

```csharp
string file = "relazione.PDF";
Console.WriteLine(file.EndsWith(".pdf", StringComparison.OrdinalIgnoreCase));
Console.WriteLine(file.EndsWith(".pdf", StringComparison.Ordinal));
```

```uscita
True
False
```

## Trovare la posizione di un testo {#index-of}
sintassi: testo.IndexOf(parte, StringComparison.Ordinal)
cosa: Restituisce l’indice della prima occorrenza, a partire da 0, oppure `-1` se non c’è. `LastIndexOf` cerca dall’ultima.
cerca: indexof lastindexof posizione indice cercare find -1
concetto: testo.posizione
livello: base

```csharp
string percorso = "cartella/sotto/file.txt";
Console.WriteLine(percorso.IndexOf('/'));
Console.WriteLine(percorso.LastIndexOf('/'));
Console.WriteLine(percorso.IndexOf("xyz", StringComparison.Ordinal));
```

```uscita
8
14
-1
```

## Estrarre una parte di un testo {#sottostringa}
sintassi: testo.Substring(inizio, lunghezza) · testo[inizio..fine]
cosa: `Substring` prende da un indice per una certa lunghezza. L’intervallo `[3..7]` è più leggibile: inizio incluso, fine esclusa.
cerca: substring slice range tagliare estrarre porzione sottotesto
concetto: testo.sottostringa
livello: base
vedi: cs.indici-intervalli

```csharp
string codice = "IT-2027-0042";
Console.WriteLine(codice.Substring(3, 4));
Console.WriteLine(codice[3..7]);
Console.WriteLine(codice[^4..]);
```

```uscita
2027
2027
0042
```

## Leggere un carattere per posizione {#carattere}
sintassi: testo[indice]
cosa: Un testo si legge come un array di `char`, con indici da 0. Con `^1` prendi l’ultimo. Un indice fuori limite lancia `IndexOutOfRangeException`.
cerca: char indice posizione primo ultimo lettera carattere charat
concetto: testo.carattere
livello: base

```csharp
string parola = "Roma";
Console.WriteLine(parola[0]);
Console.WriteLine(parola[^1]);
foreach (char c in parola)
{
    Console.Write(c + ".");
}
Console.WriteLine();
```

```uscita
R
a
R.o.m.a.
```

## Dividere un testo in parti {#split}
sintassi: testo.Split(separatore, StringSplitOptions)
cosa: Spezza il testo ad ogni separatore e restituisce un array. Con `RemoveEmptyEntries` scarta le parti vuote; `TrimEntries` toglie anche gli spazi.
cerca: split dividere separatore csv virgola tokenizzare array parti
concetto: testo.dividi
livello: base
vedi: cs.join

```csharp
string riga = "Anna,Bianchi,,Roma";
string[] parti = riga.Split(',');
Console.WriteLine(parti.Length);
string[] senzaVuoti = riga.Split(',', StringSplitOptions.RemoveEmptyEntries);
Console.WriteLine(string.Join("|", senzaVuoti));
```

```uscita
4
Anna|Bianchi|Roma
```

## Unire elementi con un separatore {#join}
sintassi: string.Join(separatore, elementi)
cosa: Mette il separatore tra gli elementi di un array o di una lista, senza aggiungerlo in fondo. Accetta anche numeri e oggetti.
cerca: join unire elenco separatore virgola concatenare lista
concetto: testo.unisci-lista
livello: base
vedi: cs.split

```csharp
string[] nomi = { "Anna", "Marco", "Giulia" };
Console.WriteLine(string.Join(", ", nomi));
Console.WriteLine(string.Join("-", 1, 2, 3));
```

```uscita
Anna, Marco, Giulia
1-2-3
```

## Sostituire una parte di un testo {#replace}
sintassi: testo.Replace(vecchio, nuovo)
cosa: Sostituisce tutte le occorrenze, non solo la prima. Un terzo argomento `StringComparison` permette di ignorare le maiuscole.
cerca: replace sostituire cambiare cerca e sostituisci tutte occorrenze
concetto: testo.sostituisci
livello: base

```csharp
string testo = "casa dolce casa";
Console.WriteLine(testo.Replace("casa", "tana"));
Console.WriteLine(testo.Replace("CASA", "tana", StringComparison.OrdinalIgnoreCase));
```

```uscita
tana dolce tana
tana dolce tana
```

## Invertire un testo {#inverti-testo}
sintassi: char[] c = testo.ToCharArray(); Array.Reverse(c);
cosa: Non esiste un `Reverse` per `string`: si converte in array di `char`, si inverte e si ricostruisce il testo.
cerca: reverse invertire stringa al contrario palindromo array reverse
concetto: testo.inverti
livello: base

```csharp
string parola = "ciao";
char[] lettere = parola.ToCharArray();
Array.Reverse(lettere);
Console.WriteLine(new string(lettere));
```

```uscita
oaic
```

## Verificare se un testo è vuoto {#testo-vuoto}
sintassi: string.IsNullOrEmpty(testo) · string.IsNullOrWhiteSpace(testo)
cosa: `IsNullOrEmpty` controlla `null` e testo vuoto. `IsNullOrWhiteSpace` considera vuoto anche un testo fatto solo di spazi.
cerca: null empty vuoto spazi whitespace validare input isnullorempty
concetto: testo.vuoto
livello: base
vedi: cs.controlla-nullo

```csharp
string? a = null, b = "", c = "   ";
Console.WriteLine(string.IsNullOrEmpty(a));
Console.WriteLine(string.IsNullOrEmpty(c));
Console.WriteLine(string.IsNullOrWhiteSpace(c));
Console.WriteLine(b.Length == 0);
```

```uscita
True
False
True
True
```

## Scrivere un testo su più righe {#raw-string}
sintassi: """ testo su più righe """
cosa: Le stringhe raw si aprono e si chiudono con tre virgolette: dentro puoi mettere virgolette e a capo senza escape. Il rientro della riga finale viene tolto da tutte le righe.
cerca: raw string literal triple quote multilinea multiriga json html escape
concetto: testo.multiriga
livello: medio
da: C# 11
vedi: cs.verbatim

Con il prefisso `$` le graffe restano interpolazioni.

```csharp
string nome = "Anna";
string lettera = $"""
    Gentile {nome},
    ti aspettiamo "domani".
    """;
Console.WriteLine(lettera);
```

```uscita
Gentile Anna,
ti aspettiamo "domani".
```

## Scrivere percorsi senza raddoppiare la barra {#verbatim}
sintassi: @"testo\con\barre"
cosa: Con `@` la barra rovesciata non è un carattere speciale. Per scrivere una virgoletta dentro il testo la si raddoppia.
cerca: verbatim string chiocciola backslash percorso windows escape
livello: base
vedi: cs.raw-string

```csharp
string percorso = @"C:\Dati\contatti.txt";
string citazione = @"Ha detto ""ciao""";
Console.WriteLine(percorso);
Console.WriteLine(citazione);
```

```uscita
C:\Dati\contatti.txt
Ha detto "ciao"
```

## Confrontare testi in modo esplicito {#confronto-testi}
sintassi: string.Equals(a, b, StringComparison.OrdinalIgnoreCase)
cosa: `Ordinal` confronta i valori dei caratteri, `OrdinalIgnoreCase` ignora le maiuscole, `CurrentCulture` segue le regole della lingua. Scegli sempre quale vuoi.
cerca: stringcomparison equals compare ordinal culture case insensitive ordinamento confronto
livello: medio
vedi: cs.minuscolo

```csharp
Console.WriteLine(string.Equals("Ciao", "CIAO", StringComparison.OrdinalIgnoreCase));
Console.WriteLine("ciao" == "CIAO");
bool prima = string.Compare("anna", "Marco", StringComparison.OrdinalIgnoreCase) < 0;
Console.WriteLine(prima);
```

```uscita
True
False
True
```

## Controllare cifre e lettere con char {#char-is}
sintassi: char.IsDigit(c) · char.IsLetter(c) · char.IsUpper(c)
cosa: I metodi statici di `char` dicono di che tipo è un carattere. Funzionano anche con lettere accentate.
cerca: isdigit isletter isupper iswhitespace carattere cifra lettera validare
livello: base

```csharp
string codice = "A7-b";
foreach (char c in codice)
{
    Console.WriteLine($"{c}: cifra={char.IsDigit(c)} lettera={char.IsLetter(c)}");
}
```

```uscita
A: cifra=False lettera=True
7: cifra=True lettera=False
-: cifra=False lettera=False
b: cifra=False lettera=True
```

## Dividere un testo in righe {#righe}
sintassi: testo.Split(["\r\n", "\n"], StringSplitOptions.None)
cosa: I file possono avere a capo di Windows (`\r\n`) o di Unix (`\n`). Passando entrambi i separatori ottieni le righe giuste in tutti i casi.
cerca: righe linee newline crlf lf splitlines a capo lines
concetto: testo.righe
livello: medio

```csharp
string testo = "uno\ndue\r\ntre";
string[] righe = testo.Split(["\r\n", "\n"], StringSplitOptions.None);
Console.WriteLine(righe.Length);
foreach (string riga in righe)
{
    Console.WriteLine(riga);
}
```

```uscita
3
uno
due
tre
```

## Convertire un testo in byte {#utf8-byte}
sintassi: Encoding.UTF8.GetBytes(testo) · Encoding.UTF8.GetString(byte)
cosa: La classe `Encoding` passa da testo a byte e viceversa. In UTF-8 una lettera accentata occupa due byte.
cerca: encoding utf8 bytes codifica getbytes getstring ascii unicode
concetto: testo.codifica
livello: medio

```csharp
using System.Text;

byte[] dati = Encoding.UTF8.GetBytes("è");
Console.WriteLine(Convert.ToHexString(dati));
Console.WriteLine(Encoding.UTF8.GetString(dati));
```

```uscita
C3A8
è
```

## Contare quante volte compare un testo {#conta-occorrenze}
sintassi: testo.Count(c => c == 'a') · testo.Split(parte).Length - 1
cosa: Per un carattere usa `Count` di LINQ. Per una parola più lunga dividi il testo e togli uno al numero di pezzi.
cerca: contare occorrenze count ricorrenze quante volte carattere ripetizioni
concetto: testo.conta-occorrenze
livello: medio

```csharp
string testo = "banana";
Console.WriteLine(testo.Count(c => c == 'a'));
Console.WriteLine(testo.Split("an").Length - 1);
```

```uscita
3
2
```

## Mettere la prima lettera maiuscola {#iniziale-maiuscola}
sintassi: char.ToUpper(testo[0]) + testo[1..]
cosa: Converte solo il primo carattere e riattacca il resto. Con un testo vuoto lancia un’eccezione: controllalo prima.
cerca: capitalize prima lettera maiuscola title case iniziale
concetto: testo.iniziale-maiuscola
livello: base

```csharp
string nome = "giulia";
string titolo = char.ToUpper(nome[0]) + nome[1..];
Console.WriteLine(titolo);
```

```uscita
Giulia
```

## Riempire un testo fino a una lunghezza {#pad}
sintassi: testo.PadLeft(larghezza, carattere) · testo.PadRight(larghezza, carattere)
cosa: Aggiunge caratteri a sinistra o a destra finché il testo non raggiunge la larghezza indicata. Serve per tabelle di testo e codici con zeri iniziali.
cerca: padleft padright zeri iniziali allineare colonne riempire larghezza fissa
concetto: testo.riempi
livello: base

```csharp
Console.WriteLine("7".PadLeft(3, '0'));
Console.WriteLine("Anna".PadRight(8, '.') + "|");
Console.WriteLine(42.ToString("D5"));
```

```uscita
007
Anna....|
00042
```

## Togliere gli accenti da un testo {#senza-accenti}
sintassi: testo.Normalize(NormalizationForm.FormD)
cosa: La forma `FormD` separa ogni lettera dal suo accento. Scartando i segni di categoria `NonSpacingMark` restano le lettere semplici.
cerca: accenti diacritici normalize unicode slug ricerca senza accenti
concetto: testo.senza-accenti
livello: avanzato

```csharp
using System.Globalization;
using System.Text;

string testo = "caffè perché città";
string scomposto = testo.Normalize(NormalizationForm.FormD);
var lettere = scomposto.Where(c => CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark);
Console.WriteLine(new string(lettere.ToArray()));
```

```uscita
caffe perche citta
```
