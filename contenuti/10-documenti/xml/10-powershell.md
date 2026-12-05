---
argomento: powershell
titolo: PowerShell: [xml] e Select-Xml
intro: PowerShell trasforma un XML in un oggetto che si naviga con il punto, come se fosse un oggetto del linguaggio. Sotto c’è lo stesso XmlDocument del .NET, quindi XPath e validazione sono a portata di mano.
---

## Leggere un file XML con [xml] {#ps-xml-leggi}
sintassi: [xml]$doc = Get-Content file.xml -Raw
cosa: Il tipo `[xml]` converte il testo in un `XmlDocument`; gli elementi diventano proprietà. `-Raw` legge il file come un solo testo, invece che come un elenco di righe.
cerca: [xml] Get-Content -Raw XmlDocument leggere file xml powershell cast convertire oggetto
concetto: formato.xml-leggi
livello: base
vedi: xml.py-et-parse, xml.cs-xdocument-load

Senza `-Raw` la conversione può funzionare lo stesso, ma è più lenta e perde gli a capo del testo.

```powershell
[xml]$doc = Get-Content rubrica.xml -Raw -Encoding utf8
$doc.rubrica.versione
$doc.rubrica.contatti.contatto.Count
```

```uscita
1.0
8
```

## Navigare l’XML con il punto {#ps-xml-nodi}
sintassi: $doc.radice.figlio.nipote · $elemento.attributo
cosa: Elementi figli e attributi sono proprietà dell’oggetto: `$doc.rubrica.contatti.contatto` restituisce l’array dei contatti e `.nome` o `.id` leggono un figlio o un attributo senza distinzione.
cerca: dot notation proprietà navigare elementi attributi foreach Select-Object -First xml powershell oggetto
concetto: formato.xml-cerca
livello: base
vedi: xml.py-et-findall

Un elemento con attributi e testo diventa un oggetto: il suo testo è nella proprietà `#text`, non nella stringa.

```powershell
$doc = [xml](Get-Content rubrica.xml -Raw -Encoding utf8)
foreach ($c in $doc.rubrica.contatti.contatto | Select-Object -First 3) {
    "$($c.nome) $($c.cognome) (id $($c.id), preferito: $($c.preferito))"
}
```

```uscita
Anna Bianchi (id 1, preferito: true)
Marco Conti (id 2, preferito: false)
Giulia Amato (id 3, preferito: true)
```

## Cercare con XPath e Select-Xml {#ps-select-xml}
sintassi: Select-Xml -Path file.xml -XPath "espressione" · $risultato.Node
cosa: `Select-Xml` applica un’espressione XPath a un file (`-Path`) o a un testo (`-Content`) e restituisce oggetti con il nodo trovato nella proprietà `Node`. Si usa nelle pipeline.
cerca: Select-Xml XPath Node InnerText -Path -Content cercare nodi filtro query xml pipeline
concetto: formato.xml-xpath
livello: medio
vedi: xml.py-lxml-xpath, xml.cs-xpath

`Select-Xml` non restituisce numeri o testi (`count(...)`): solo nodi.

```powershell
$nodi = Select-Xml -Path rubrica.xml -XPath "//contatto[@preferito='true']/nome"
$nodi.Node.InnerText
$nodi.Count
```

```uscita
Anna
Giulia
Paolo
3
```

## XPath con i namespace in Select-Xml {#ps-select-xml-ns}
sintassi: Select-Xml -Content $testo -XPath '//a:tag' -Namespace @{ a = 'uri' }
cosa: Per un XML con namespace passi una tabella hash prefisso → URI con `-Namespace` e usi quel prefisso nell’espressione. Il prefisso è una tua scelta: non deve coincidere con quello del documento.
cerca: Select-Xml -Namespace hashtable prefisso uri xmlns xpath atom feed namespace powershell
concetto: formato.xml-namespace
livello: avanzato
vedi: xml.py-et-namespace

```powershell
$testo = '<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Ciao</title></entry></feed>'
$ns = @{ a = 'http://www.w3.org/2005/Atom' }
Select-Xml -Content $testo -XPath '//a:title' -Namespace $ns | ForEach-Object { $_.Node.InnerText }
```

```uscita
Ciao
```

## Creare un documento XML {#ps-xml-crea}
sintassi: $doc = [xml]::new() · $doc.CreateElement('tag') · $padre.AppendChild($figlio)
cosa: Un documento nuovo si crea con `[xml]::new()`. Gli elementi si creano con il documento e si agganciano con `AppendChild`; `SetAttribute` e `InnerText` completano il nodo, `OuterXml` dà il testo.
cerca: CreateElement AppendChild SetAttribute InnerText OuterXml creare nuovo documento xml powershell XmlDocument
concetto: formato.xml-crea
livello: base
vedi: xml.py-et-crea, xml.cs-xelement-crea

`AppendChild` restituisce il nodo aggiunto: l’esempio lo usa per concatenare le operazioni.

```powershell
$doc = [xml]::new()
$radice = $doc.AppendChild($doc.CreateElement('rubrica'))
$contatto = $radice.AppendChild($doc.CreateElement('contatto'))
$contatto.SetAttribute('id', '1')
$contatto.InnerText = 'Anna'
$doc.OuterXml
```

```uscita
<rubrica><contatto id="1">Anna</contatto></rubrica>
```

## Modificare e rimuovere elementi {#ps-xml-modifica}
sintassi: $el.proprieta = valore · $el.SetAttribute(…) · $padre.RemoveChild($figlio)
cosa: Le proprietà degli elementi si assegnano direttamente. Per togliere un nodo si chiama `RemoveChild` sul padre; il metodo restituisce il nodo tolto, quindi `$null =` evita che finisca nell’output.
cerca: modificare cambiare assegnare SetAttribute RemoveChild ParentNode rimuovere nodo elemento Where-Object xml
concetto: formato.xml-modifica
livello: base
vedi: xml.py-et-modifica, xml.py-et-rimuovi

```powershell
$doc = [xml](Get-Content rubrica.xml -Raw -Encoding utf8)
$anna = $doc.rubrica.contatti.contatto[0]
$anna.telefono = '333 000 9999'
$anna.SetAttribute('preferito', 'false')
$davide = $doc.rubrica.contatti.contatto | Where-Object id -eq 8
$null = $davide.ParentNode.RemoveChild($davide)
"$($anna.telefono) $($anna.preferito) $($doc.rubrica.contatti.contatto.Count)"
```

```uscita
333 000 9999 false 7
```

## Salvare il documento su file {#ps-xml-salva}
sintassi: $doc.Save($percorso)
cosa: `Save` scrive il documento indentato e con la dichiarazione. Il .NET non usa la cartella corrente di PowerShell per i percorsi relativi: componi un percorso assoluto con `Join-Path (Get-Location)`.
cerca: Save salvare scrivere file xml XmlDocument percorso assoluto Get-Location Join-Path cartella corrente
concetto: formato.xml-scrivi
livello: base
vedi: xml.py-et-scrivi, xml.cs-xdocument-save

Dopo un `Set-Location` la cartella di PowerShell e quella del processo .NET possono differire: per questo il percorso assoluto.

```powershell
$doc = [xml](Get-Content rubrica.xml -Raw -Encoding utf8)
$doc.rubrica.versione = '2.0'
$percorso = Join-Path (Get-Location) 'copia.xml'
$doc.Save($percorso)
Get-Content $percorso -TotalCount 1
```

```uscita
<?xml version="1.0" encoding="UTF-8"?>
```

## Validare con uno schema XSD in PowerShell {#ps-xml-xsd}
sintassi: $doc.Schemas.Add($null, $xsd) · $doc.Validate({ param($mittente, $e) … })
cosa: Si aggiunge lo schema a `Schemas`, si carica il documento e `Validate` chiama il blocco per ogni errore, senza eccezioni. Se il blocco non scatta, il documento è valido.
cerca: Validate Schemas.Add XmlSchemaSet xsd validare schema ValidationEventHandler errore powershell scriptblock
concetto: formato.xml-valida
livello: avanzato
vedi: xml.py-lxml-xsd, xml.cs-xsd

I percorsi vanno assoluti: `Resolve-Path` li ricava da quelli relativi.

```powershell
$doc = [xml]::new()
[void]$doc.Schemas.Add($null, (Resolve-Path rubrica.xsd).Path)
$doc.Load((Resolve-Path rubrica.xml).Path)
$errori = [System.Collections.Generic.List[string]]::new()
$doc.Validate({ param($mittente, $e) $errori.Add($e.Message) })
"prima: $($errori.Count) errori"
$doc.rubrica.contatti.contatto[0].SetAttribute('preferito', 'forse')
$doc.Validate({ param($mittente, $e) $errori.Add($e.Message) })
"dopo: $($errori.Count) errori"
```

```uscita
prima: 0 errori
dopo: 1 errori
```

## Gestire un XML non valido {#ps-xml-errore}
sintassi: try { $doc.LoadXml($testo) } catch { $_.Exception.InnerException }
cosa: `LoadXml` su un testo errato fallisce con un errore che avvolge l’`XmlException` vera: dentro ci sono `LineNumber`, `LinePosition` e il messaggio. Con il cast `[xml]` gli strati sono tre.
cerca: XmlException InnerException LineNumber LinePosition try catch errore cast xml non valido powershell
concetto: formato.xml-errore
livello: base
vedi: xml.py-et-errore, xml.cs-xmlexception

Il messaggio è nella lingua del sistema; riga e posizione no.

```powershell
try {
    [xml]::new().LoadXml('<a><b></a>')
} catch {
    $errore = $_.Exception.InnerException
    "$($errore.LineNumber):$($errore.LinePosition)"
}
```

```uscita
1:9
```
