---
catalogo: md
titolo: Markdown, HTML e altri formati
descrizione: Convertire Markdown in HTML e HTML in Markdown, leggere pagine HTML salvate, creare e leggere calendari .ics, rubriche .vcf, codici QR, MessagePack, Base64, email .eml e altri formati di testo, da Python, JavaScript, C#, Java, Rust e Go.
---

## Scheda

| Voce | Valore |
|---|---|
| File usati negli esempi | `nota.md` (con front matter), `pagina.html`, `eventi.ics`, `contatti.vcf`, `dati.json`, `rubrica.csv` |
| Markdown in HTML | `markdown`, `marked`, `markdown-it`, Markdig, commonmark-java, pulldown-cmark, goldmark; al contrario `turndown` e `markdownify` |
| Analizzare HTML | BeautifulSoup, cheerio, jsoup, AngleSharp e HtmlAgilityPack, scraper, goquery: leggono pagine già salvate, non le scaricano |
| Calendari, rubrica, QR, MessagePack, email | icalendar, vobject, ical.js, Ical.Net, crate icalendar; qrcode, QRCoder, ZXing, go-qrcode; msgpack, `@msgpack/msgpack`, rmp-serde; modulo `email` di Python (comporre e leggere `.eml`, senza inviare) |
| Parser scritti a mano | le voci vCard di JavaScript, C#, Java, Rust e Go non usano librerie: i loro limiti sono scritti nelle note |
| Base64, esadecimale, INI e `.env` | Base64 ed esadecimale in C#, Java, Rust e Go (Python e JavaScript sono in `py`, `js`, `node`); INI e `.env` sono nel catalogo `formati` |
| Regola d’oro | il testo che arriva da fuori (Markdown, HTML) non va mai inserito in una pagina senza filtrarlo |
| Versione collaudata | Python 3.13, Node 24, .NET 10, Java 25, Rust 1.100, Go 1.27 |

## Fonti

- [Specifica CommonMark](https://spec.commonmark.org/)
- [Python-Markdown](https://python-markdown.github.io/)
- [marked](https://marked.js.org/)
- [markdown-it](https://markdown-it.github.io/)
- [Markdig](https://github.com/xoofx/markdig)
- [commonmark-java](https://github.com/commonmark/commonmark-java)
- [pulldown-cmark](https://docs.rs/pulldown-cmark/)
- [goldmark](https://github.com/yuin/goldmark)
- [gray-matter](https://github.com/jonschlinkert/gray-matter)
- [Turndown](https://github.com/mixmark-io/turndown)
- [markdownify](https://pypi.org/project/markdownify/)
- [Beautiful Soup](https://www.crummy.com/software/BeautifulSoup/bs4/doc/)
- [cheerio](https://cheerio.js.org/)
- [jsoup](https://jsoup.org/)
- [AngleSharp](https://anglesharp.github.io/)
- [HtmlAgilityPack](https://html-agility-pack.net/)
- [scraper](https://docs.rs/scraper/)
- [goquery](https://pkg.go.dev/github.com/PuerkitoBio/goquery)
- [iCalendar (RFC 5545)](https://datatracker.ietf.org/doc/html/rfc5545)
- [icalendar (Python)](https://icalendar.readthedocs.io/)
- [ical.js](https://github.com/kewisch/ical.js)
- [Ical.Net](https://github.com/rianjs/ical.net)
- [vCard (RFC 6350)](https://datatracker.ietf.org/doc/html/rfc6350)
- [vobject](https://pypi.org/project/vobject/)
- [qrcode (Python)](https://pypi.org/project/qrcode/)
- [qrcode (npm)](https://www.npmjs.com/package/qrcode)
- [QRCoder](https://github.com/codebude/QRCoder)
- [ZXing](https://github.com/zxing/zxing)
- [MessagePack](https://msgpack.org/)
- [Modulo email di Python](https://docs.python.org/3/library/email.html)
- [Formato dei messaggi email (RFC 5322)](https://datatracker.ietf.org/doc/html/rfc5322)
- [Base64 (RFC 4648)](https://datatracker.ietf.org/doc/html/rfc4648)
