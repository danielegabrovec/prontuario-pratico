---
argomento: altri-linguaggi
titolo: Espressioni regolari negli altri linguaggi
intro: Le stesse operazioni in Python, C#, Java, Go, Rust, Bash e PowerShell, con le differenze da JavaScript.
---

## Python: match, search e fullmatch a confronto {#py-search-match}
sintassi: re.match(modello, testo)  re.search(…)  re.fullmatch(…)
cosa: `match` guarda solo l’inizio del testo, `search` qualunque punto, `fullmatch` richiede che tutto il testo corrisponda. Tutte restituiscono un oggetto o `None`.
cerca: python re match search fullmatch differenza inizio intero None raw string
concetto: regex.corrisponde
livello: base
vedi: py.re-search, py.re-fullmatch, regex.intera-stringa

Il modello va in una stringa raw `r'…'`, così le barre rovesciate non vengono interpretate dal linguaggio.

```python
import re

testo = 'ciao anna'

print(re.match(r'anna', testo))
print(re.search(r'anna', testo).group())
print(re.fullmatch(r'ciao \w+', testo) is not None)
```

```uscita
None
anna
True
```

## Python: dividere con re.split {#py-split}
sintassi: re.split(modello, testo, maxsplit=0)
cosa: `re.split` taglia il testo dove il modello corrisponde; con un gruppo di cattura i separatori restano nella lista, con `maxsplit` limiti i tagli.
cerca: python split dividere separatori multipli maxsplit gruppo lista re
concetto: regex.dividi
livello: medio
vedi: regex.split

```python
import re

print(re.split(r'[,;]\s*', 'uno, due;tre'))
print(re.split(r'(\d)', 'a1b2c'))
print(re.split(r'\s+', 'a  b  c', maxsplit=1))
```

```uscita
['uno', 'due', 'tre']
['a', '1', 'b', '2', 'c']
['a', 'b  c']
```

## Python: modelli lunghi con re.VERBOSE {#py-verbose}
sintassi: re.compile(r'''…''', re.VERBOSE)
cosa: Con `re.VERBOSE` gli spazi e i commenti `#` del modello vengono ignorati: puoi scrivere una regex lunga su più righe e spiegarla.
cerca: python verbose x commenti leggibile multilinea compile flag spazi
livello: medio
vedi: regex.flag-in-linea

Dentro una classe `[ ]` gli spazi restano: per cercare uno spazio fuori dalla classe scrivi `\ ` o `\s`.

```python
import re

telefono = re.compile(r'''
    ^(?:\+39\s?)?     # prefisso facoltativo
    3\d{2}\s?         # inizio del cellulare
    \d{3}\s?\d{4}$    # il resto
''', re.VERBOSE)

print(bool(telefono.match('+39 333 000 0101')))
print(bool(telefono.match('333 000')))
```

```uscita
True
False
```

## C#: cercare con Regex.Match {#cs-match}
sintassi: Regex.Match(testo, modello)  Regex.IsMatch(testo, modello)
cosa: `Regex.Match` restituisce la prima corrispondenza con `Success` e i gruppi in `Groups`; `Regex.IsMatch` risponde solo vero o falso.
cerca: csharp dotnet Regex Match IsMatch Groups Success System.Text.RegularExpressions
concetto: regex.trova-primo
livello: base
vedi: cs.valida-email, cs.estrai-numeri-regex

Usa le stringhe verbatim `@"…"` per le barre rovesciate. Nei programmi veri .NET 7 e successivi offrono `[GeneratedRegex]`, che genera il codice della regex alla compilazione.

```csharp
using System.Text.RegularExpressions;

var m = Regex.Match("Ordine n. 4521 del 12/05", @"n\. (?<numero>\d+)");

Console.WriteLine(m.Success);
Console.WriteLine(m.Groups["numero"].Value);
Console.WriteLine(Regex.IsMatch("anna@example.com", @"^\S+@\S+$"));
```

```uscita
True
4521
True
```

## C#: sostituire con Regex.Replace {#cs-replace}
sintassi: Regex.Replace(testo, modello, sostituzione)
cosa: Nella sostituzione `$1` richiama un gruppo; al posto della stringa puoi passare una funzione che riceve la corrispondenza e restituisce il testo nuovo.
cerca: csharp dotnet Regex Replace MatchEvaluator sostituire gruppi lambda
concetto: regex.sostituisci
livello: medio

```csharp
using System.Text.RegularExpressions;

Console.WriteLine(Regex.Replace("2027-05-12", @"(\d+)-(\d+)-(\d+)", "$3/$2/$1"));
Console.WriteLine(Regex.Replace("a1 b20", @"\d+", m => (int.Parse(m.Value) * 2).ToString()));
```

```uscita
12/05/2027
a2 b40
```

## Java: Pattern e Matcher {#java-pattern}
sintassi: Pattern.compile(modello).matcher(testo)  matcher.find()
cosa: `Pattern` contiene il modello compilato, `Matcher` lo applica a un testo: `find()` passa alla corrispondenza successiva, `matches()` richiede il testo intero.
cerca: java Pattern Matcher find matches group compile java.util.regex gruppi
concetto: regex.trova-tutti
livello: medio
vedi: regex.escape-stringhe

Nelle stringhe Java ogni barra rovesciata va raddoppiata: `\\d` per `\d`.

```java
import java.util.regex.Matcher;
import java.util.regex.Pattern;

Pattern modello = Pattern.compile("(?<nome>\\w+)@example\\.com");
Matcher m = modello.matcher("anna@example.com, marco@example.com");

while (m.find()) {
    System.out.println(m.group("nome") + " " + m.start());
}
System.out.println("34121".matches("\\d{5}"));
```

```uscita
anna 0
marco 18
true
```

## Go: il pacchetto regexp {#go-regexp}
sintassi: regexp.MustCompile(modello)  re.FindString  re.ReplaceAllString
cosa: `MustCompile` prepara il modello e va in panico se è sbagliato; poi `Find…`, `FindAll…` e `ReplaceAll…` lavorano sul testo. Go usa RE2: niente lookaround né riferimenti all’indietro.
cerca: go golang regexp MustCompile FindString FindAllString FindStringSubmatch RE2
concetto: regex.compila
livello: medio
vedi: regex.lookaround-supporto

Per i modelli con barre rovesciate usa le stringhe grezze tra apici inversi. Nella sostituzione `$1x` cerca il gruppo «1x»: scrivi `${1}x`.

```go
import (
	"fmt"
	"regexp"
)

re := regexp.MustCompile(`(\w+)@example\.com`)

fmt.Println(re.FindString("scrivi a anna@example.com"))
fmt.Println(re.FindStringSubmatch("anna@example.com")[1])
fmt.Println(re.FindAllString("anna@example.com marco@example.com", -1))
fmt.Println(re.ReplaceAllString("anna@example.com", "${1} chiocciola"))
```

```uscita
anna@example.com
anna
[anna@example.com marco@example.com]
anna chiocciola
```

## Rust: il crate regex {#rust-regex}
sintassi: Regex::new(r"modello")?  re.is_match(testo)  re.captures(testo)
cosa: Il crate `regex` (da aggiungere con `cargo add regex`) compila il modello con `Regex::new`; come Go usa un motore senza lookaround né riferimenti all’indietro.
cerca: rust regex crate Regex::new captures is_match find cargo add RE2
concetto: regex.corrisponde
livello: medio
vedi: regex.go-regexp

`regex` non fa parte della libreria standard: serve un progetto Cargo con la dipendenza.

```rust
use regex::Regex;

let re = Regex::new(r"(?<anno>\d{4})-(?<mese>\d{2})").unwrap();
let caps = re.captures("data: 2027-05-12").unwrap();

println!("{} {}", &caps["anno"], &caps["mese"]);
println!("{}", re.is_match("niente"));
```

```uscita
2027 05
false
```

## Bash: sostituire con sed -E {#sed-e}
sintassi: sed -E 's/modello/sostituzione/flag'
cosa: `-E` attiva le espressioni regolari estese: gruppi con `( )`, richiami `\1`, ripetizioni `+` e `?` senza barre rovesciate.
cerca: sed extended regex bash sostituire gruppi richiamo riga stream editor
concetto: regex.sostituisci
livello: medio
vedi: bash.grep-e

`\d` non esiste nelle regex POSIX: scrivi `[0-9]`. Anche `\w` è un’aggiunta di GNU sed e manca su macOS.

```bash
echo 'Bianchi, Anna' | sed -E 's/(\w+), (\w+)/\2 \1/'
echo 'tel 333 000 0101' | sed -E 's/[0-9]+/N/g'
printf 'riga1\nriga2\n' | sed -E 's/^riga([0-9])$/R\1/'
```

```uscita
Anna Bianchi
tel N N N
R1
R2
```

## PowerShell: -match e $Matches {#ps-match}
sintassi: testo -match 'regex'  $Matches
cosa: `-match` restituisce `$true` o `$false` e riempie `$Matches` con l’intera corrispondenza e i gruppi; `-cmatch` distingue maiuscole e minuscole.
cerca: powershell match cmatch Matches gruppi nominati operatore regex maiuscole
concetto: regex.corrisponde
livello: medio
vedi: ps.match, ps.sostituisci-regex

PowerShell ignora le maiuscole di default: i suoi operatori vogliono `c` davanti (`-cmatch`) per distinguerle.

```powershell
$riga = 'Anna Bianchi <anna@example.com>'

if ($riga -match '<(?<email>[^>]+)>') { $Matches.email }
'Anna' -match 'anna'
'Anna' -cmatch 'anna'
```

```uscita
anna@example.com
True
False
```
