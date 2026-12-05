---
catalogo: office
titolo: Word e PowerPoint
descrizione: Creare, leggere e modificare documenti Word (.docx) e presentazioni PowerPoint (.pptx) dal codice, in Python, JavaScript, C# e Java.
---

## Scheda

| Voce | Valore |
|---|---|
| Formati | `.docx` (Word) e `.pptx` (PowerPoint): archivi ZIP di file XML (Office Open XML) |
| Python (consigliate) | python-docx 1.2 per Word e python-pptx 1.0 per PowerPoint: leggono, creano e modificano. `pip install python-docx python-pptx` |
| JavaScript (consigliate) | docx 9 per creare Word (e riempire modelli), mammoth 1.13 per leggerlo o convertirlo in HTML, pptxgenjs 4 per creare PowerPoint |
| C# (consigliata) | DocumentFormat.OpenXml 3.5 (Open XML SDK): basso livello ma completo. `#:package DocumentFormat.OpenXml@3.5.1` |
| Java (consigliata) | Apache POI 6.0: XWPF per Word, XSLF per PowerPoint |
| Conversione in PDF | serve LibreOffice (`soffice --headless --convert-to pdf`): gli esempi relativi non si eseguono qui |
| Versione collaudata | Python 3.13, Node 24, .NET 10, Java 25 |

## Fonti

- [python-docx](https://python-docx.readthedocs.io/)
- [python-pptx](https://python-pptx.readthedocs.io/)
- [docx per JavaScript](https://docx.js.org/)
- [mammoth.js](https://github.com/mwilliamson/mammoth.js)
- [PptxGenJS](https://gitbrent.github.io/PptxGenJS/)
- [Open XML SDK](https://learn.microsoft.com/office/open-xml/open-xml-sdk)
- [Apache POI](https://poi.apache.org/components/index.html)
- [Apache POI: Word (XWPF)](https://poi.apache.org/components/document/)
- [Apache POI: PowerPoint (XSLF)](https://poi.apache.org/components/slideshow/)
- [LibreOffice](https://www.libreoffice.org/)
- [Specifica Office Open XML (ECMA-376)](https://ecma-international.org/publications-and-standards/standards/ecma-376/)
