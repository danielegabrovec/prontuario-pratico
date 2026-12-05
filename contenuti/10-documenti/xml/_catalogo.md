---
catalogo: xml
titolo: XML dal codice
descrizione: Leggere, cercare, creare, modificare, validare e trasformare file XML da Python, JavaScript, C#, Java, Rust, Go e PowerShell, con la stessa rubrica in ogni linguaggio.
---

## Scheda

| Voce | Valore |
|---|---|
| Scopo | affiancare, linguaggio per linguaggio, le stesse operazioni sui documenti XML |
| File usati negli esempi | `rubrica.xml` (8 contatti), `rubrica.xsd` (schema), `trasforma.xsl` (XSLT 1.0) |
| Python (consigliate) | `xml.etree.ElementTree` della libreria standard per cominciare; `lxml` 6 quando servono XPath completo, XSLT e XSD; `defusedxml` per i file non fidati |
| JavaScript (consigliate) | `DOMParser` e `XMLSerializer` nel browser; in Node `fast-xml-parser` 5 per lavorare con oggetti, `@xmldom/xmldom` 0.9 con `xpath` per il DOM |
| C#, Java, Go (consigliate) | `XDocument` (LINQ to XML) del .NET 10; DOM, XPath e StAX del JDK 25 (Jackson `XmlMapper` per gli oggetti); `encoding/xml` di Go (senza XSD né XSLT) |
| Rust, PowerShell (consigliate) | `roxmltree` 0.21 per leggere e `quick-xml` 0.42 per scrivere e per serde; il tipo `[xml]` con `Select-Xml` |
| Regola d’oro | un XML che arriva da fuori si legge con un parser che non risolve entità e DTD esterni |
| Versione collaudata | Python 3.13, Node 24, .NET 10, Java 25, Rust 1.100, Go 1.27, PowerShell 7 |

## Fonti

- [ElementTree di Python](https://docs.python.org/3/library/xml.etree.elementtree.html)
- [lxml](https://lxml.de/)
- [defusedxml](https://pypi.org/project/defusedxml/)
- [DOMParser su MDN](https://developer.mozilla.org/docs/Web/API/DOMParser)
- [fast-xml-parser](https://github.com/NaturalIntelligence/fast-xml-parser)
- [LINQ to XML](https://learn.microsoft.com/dotnet/standard/linq/linq-xml-overview)
- [XmlReader e XmlWriter](https://learn.microsoft.com/dotnet/standard/data/xml/)
- [JAXP e le API XML di Java](https://docs.oracle.com/en/java/javase/25/docs/api/java.xml/module-summary.html)
- [quick-xml](https://docs.rs/quick-xml/)
- [roxmltree](https://docs.rs/roxmltree/)
- [encoding/xml di Go](https://pkg.go.dev/encoding/xml)
- [Select-Xml di PowerShell](https://learn.microsoft.com/powershell/module/microsoft.powershell.utility/select-xml)
- [XML 1.0 (W3C)](https://www.w3.org/TR/xml/)
- [XPath 1.0 (W3C)](https://www.w3.org/TR/xpath-10/)
- [XSLT 1.0 (W3C)](https://www.w3.org/TR/xslt-10/)
- [XML Schema (W3C)](https://www.w3.org/XML/Schema)
- [Jackson XML](https://github.com/FasterXML/jackson-dataformat-xml)
- [Prevenire gli attacchi XXE (OWASP)](https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html)
