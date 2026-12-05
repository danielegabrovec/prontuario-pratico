#!/usr/bin/env python
"""Genera i file campione che gli esempi dei cataloghi «File e documenti», «Dati, IA e GPU» e
«Database dal codice» trovano nella loro cartella di lavoro (copiati dagli adattatori).

Uso, dalla cartella prova-ambiente:
    python/.venv/Scripts/python.exe campioni/genera-campioni.py

Deterministico: stessi dati (la rubrica di registro/dataset.md), stessi orari fissi, stesse
date nei file zip e nei metadati: due esecuzioni producono file identici byte per byte.
I file generati vanno nel repository; questo script è l'unica fonte.
"""
import csv
import gzip
import io
import json
import re
import tarfile
import zipfile
from datetime import date, datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

QUI = Path(__file__).resolve().parent
LIBRO = QUI.parents[2]
CREATO = datetime(2027, 1, 15, 9, 0, 0)
CREATO_UTC = CREATO.replace(tzinfo=timezone.utc)
ZIP_DATA = (2027, 1, 15, 9, 0, 0)
AUTORE = "Prontuario Pratico"


# ─────────────────────────────── la rubrica ───────────────────────────────

def leggi_rubrica():
    md = (LIBRO / "registro" / "dataset.md").read_text(encoding="utf-8")
    riga_gruppi = re.search(r"^`gruppi`:\s*(.+)$", md, re.M).group(1)
    gruppi = {int(n): nome.strip() for n, nome in re.findall(r"(\d+)\s+([^·\n]+)", riga_gruppi)}
    contatti = []
    for riga in md.splitlines():
        if not re.match(r"^\|\s*\d+\s*\|", riga):
            continue
        c = [x.strip() for x in riga.strip("|").split("|")]
        if len(c) != 9:
            continue
        nulla = lambda v: None if v == "NULL" else v
        contatti.append({
            "id": int(c[0]), "nome": c[1], "cognome": c[2], "telefono": c[3], "email": nulla(c[4]),
            "citta": nulla(c[5]), "gruppo_id": None if nulla(c[6]) is None else int(c[6]),
            "preferito": c[7] == "vero", "nato": nulla(c[8]),
        })
    testo = re.search(r"^`chiamate`[^:]*:\s*([\s\S]*?)\n\n", md, re.M).group(1)
    chiamate = [{"id": i + 1, "contatto_id": int(a), "giorno": b, "minuti": int(m)}
                for i, (a, b, m) in enumerate(re.findall(r"\((\d+),\s*([\d-]+),\s*(\d+)\)", testo))]
    assert len(gruppi) == 3 and len(contatti) == 8 and len(chiamate) == 7, "dataset.md non riconosciuto"
    return gruppi, contatti, chiamate


GRUPPI, CONTATTI, CHIAMATE = leggi_rubrica()
NOME_DI = {c["id"]: f'{c["nome"]} {c["cognome"]}' for c in CONTATTI}
MINUTI_TOTALI = sum(c["minuti"] for c in CHIAMATE)


def scrivi_testo(nome, testo, newline="\n", codifica="utf-8"):
    (QUI / nome).write_bytes(testo.replace("\n", newline).encode(codifica))


def zip_deterministico(percorso):
    """Riscrive uno zip (docx, xlsx, ods, pptx, zip) con date e permessi fissi."""
    with zipfile.ZipFile(percorso) as z:
        voci = [(i, z.read(i.filename)) for i in z.infolist()]
    tmp = percorso.with_name(percorso.name + ".tmp")
    with zipfile.ZipFile(tmp, "w") as o:
        for i, dati in voci:
            n = zipfile.ZipInfo(i.filename, ZIP_DATA)
            n.compress_type = i.compress_type
            n.create_system = 3
            n.external_attr = (0o755 << 16) | 0x10 if i.filename.endswith("/") else 0o644 << 16
            o.writestr(n, dati)
    tmp.replace(percorso)


# ─────────────────────────────── testo: CSV, JSON, XML, ICS, VCF, MD, HTML ───────────────────────────────

def csv_files():
    colonne = ["id", "nome", "cognome", "telefono", "email", "citta", "gruppo", "preferito", "nato"]
    def riga(c, excel):
        nato = c["nato"] or ""
        if excel and nato:
            a, m, g = nato.split("-")
            nato = f"{g}/{m}/{a}"
        pref = ("sì" if c["preferito"] else "no") if excel else ("vero" if c["preferito"] else "falso")
        return [c["id"], c["nome"], c["cognome"], c["telefono"], c["email"] or "", c["citta"] or "",
                GRUPPI.get(c["gruppo_id"], ""), pref, nato]
    for nome, excel in (("rubrica.csv", False), ("rubrica-excel.csv", True)):
        buf = io.StringIO(newline="")
        w = csv.writer(buf, delimiter=";" if excel else ",", lineterminator="\r\n" if excel else "\n")
        w.writerow(colonne)
        for c in CONTATTI:
            w.writerow(riga(c, excel))
        # Excel in italiano: separatore «;», UTF-8 con BOM, fine riga CRLF, date gg/mm/aaaa
        dati = buf.getvalue().encode("utf-8")
        (QUI / nome).write_bytes((b"\xef\xbb\xbf" if excel else b"") + dati)


def json_file():
    dati = {"gruppi": [{"id": i, "nome": n} for i, n in GRUPPI.items()], "contatti": CONTATTI, "chiamate": CHIAMATE}
    scrivi_testo("dati.json", json.dumps(dati, ensure_ascii=False, indent=2) + "\n")


def xml_files():
    def el(c):
        att = f'id="{c["id"]}" preferito="{"true" if c["preferito"] else "false"}"'
        if c["gruppo_id"] is not None:
            att += f' gruppo="{c["gruppo_id"]}"'
        righe = [f"      <nome>{c['nome']}</nome>", f"      <cognome>{c['cognome']}</cognome>",
                 f"      <telefono>{c['telefono']}</telefono>"]
        for tag in ("email", "citta", "nato"):
            if c[tag]:
                righe.append(f"      <{tag}>{c[tag]}</{tag}>")
        return f"    <contatto {att}>\n" + "\n".join(righe) + "\n    </contatto>"
    gruppi = "\n".join(f'    <gruppo id="{i}">{n}</gruppo>' for i, n in GRUPPI.items())
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n<rubrica versione="1.0">\n  <gruppi>\n' + gruppi
           + "\n  </gruppi>\n  <contatti>\n" + "\n".join(el(c) for c in CONTATTI) + "\n  </contatti>\n</rubrica>\n")
    scrivi_testo("rubrica.xml", xml)
    scrivi_testo("rubrica.xsd", """<?xml version="1.0" encoding="UTF-8"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" elementFormDefault="qualified">
  <xs:element name="rubrica">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="gruppi">
          <xs:complexType>
            <xs:sequence>
              <xs:element name="gruppo" maxOccurs="unbounded">
                <xs:complexType>
                  <xs:simpleContent>
                    <xs:extension base="xs:string">
                      <xs:attribute name="id" type="xs:positiveInteger" use="required"/>
                    </xs:extension>
                  </xs:simpleContent>
                </xs:complexType>
              </xs:element>
            </xs:sequence>
          </xs:complexType>
        </xs:element>
        <xs:element name="contatti">
          <xs:complexType>
            <xs:sequence>
              <xs:element name="contatto" maxOccurs="unbounded">
                <xs:complexType>
                  <xs:sequence>
                    <xs:element name="nome" type="xs:string"/>
                    <xs:element name="cognome" type="xs:string"/>
                    <xs:element name="telefono" type="xs:string"/>
                    <xs:element name="email" type="xs:string" minOccurs="0"/>
                    <xs:element name="citta" type="xs:string" minOccurs="0"/>
                    <xs:element name="nato" type="xs:date" minOccurs="0"/>
                  </xs:sequence>
                  <xs:attribute name="id" type="xs:positiveInteger" use="required"/>
                  <xs:attribute name="preferito" type="xs:boolean" use="required"/>
                  <xs:attribute name="gruppo" type="xs:positiveInteger"/>
                </xs:complexType>
              </xs:element>
            </xs:sequence>
          </xs:complexType>
        </xs:element>
      </xs:sequence>
      <xs:attribute name="versione" type="xs:string" use="required"/>
    </xs:complexType>
  </xs:element>
</xs:schema>
""")
    scrivi_testo("trasforma.xsl", """<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/rubrica">
    <html>
      <head><title>Rubrica</title></head>
      <body>
        <h1>Rubrica (<xsl:value-of select="count(contatti/contatto)"/> contatti)</h1>
        <table>
          <tr><th>Nome</th><th>Telefono</th><th>Città</th></tr>
          <xsl:for-each select="contatti/contatto">
            <xsl:sort select="cognome"/>
            <tr>
              <td><xsl:value-of select="concat(nome, ' ', cognome)"/></td>
              <td><xsl:value-of select="telefono"/></td>
              <td><xsl:value-of select="citta"/></td>
            </tr>
          </xsl:for-each>
        </table>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
""")
    # il documento deve essere valido rispetto allo schema
    from lxml import etree
    schema = etree.XMLSchema(etree.parse(str(QUI / "rubrica.xsd")))
    schema.assertValid(etree.parse(str(QUI / "rubrica.xml")))
    etree.XSLT(etree.parse(str(QUI / "trasforma.xsl")))(etree.parse(str(QUI / "rubrica.xml")))


def md_html_files():
    scrivi_testo("nota.md", """---
titolo: Nota di prova
autore: Anna Bianchi
data: 2027-05-03
tag: [rubrica, prova, markdown]
bozza: false
---

# Nota di prova

La rubrica contiene **otto contatti** divisi in tre gruppi: *Famiglia*, *Amici* e *Lavoro*.

## Da fare

- Chiamare Marco Conti
- Scrivere a [Giulia Amato](mailto:giulia@example.com)
- Aggiornare il numero di Luca Ferri

## Gruppi

| Gruppo   | Contatti |
|----------|---------:|
| Famiglia |        2 |
| Amici    |        3 |
| Lavoro   |        2 |

## Codice

```python
for contatto in rubrica:
    print(contatto["nome"])
```

> Un contatto senza gruppo: Davide Marini.

Vedi anche [il sito di esempio](https://example.com/rubrica).
""")
    righe = "\n".join(
        f'        <tr data-id="{c["id"]}"><td>{c["nome"]}</td><td>{c["cognome"]}</td>'
        f'<td class="tel">{c["telefono"]}</td><td>{("<a href=" + chr(34) + "mailto:" + c["email"] + chr(34) + ">" + c["email"] + "</a>") if c["email"] else ""}</td>'
        f'<td>{c["citta"] or ""}</td></tr>' for c in CONTATTI)
    scrivi_testo("pagina.html", f"""<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <title>Rubrica di prova</title>
  <meta name="description" content="Pagina HTML di prova con la rubrica">
</head>
<body>
  <header>
    <h1 id="titolo">Rubrica di prova</h1>
    <nav>
      <a href="/contatti">Contatti</a>
      <a href="/gruppi" class="attivo">Gruppi</a>
      <a href="https://example.com/aiuto" rel="noopener">Aiuto</a>
    </nav>
  </header>
  <main>
    <p class="intro">Elenco dei <strong>contatti</strong> con telefono ed email.</p>
    <table id="contatti">
      <thead><tr><th>Nome</th><th>Cognome</th><th>Telefono</th><th>Email</th><th>Città</th></tr></thead>
      <tbody>
{righe}
      </tbody>
    </table>
    <ul id="gruppi">
      <li>Famiglia</li>
      <li>Amici</li>
      <li>Lavoro</li>
    </ul>
    <img src="logo.png" alt="Logo della rubrica" width="64" height="64">
  </main>
  <footer><p>Aggiornata il 15 gennaio 2027</p></footer>
</body>
</html>
""")


def ics_vcf_files():
    from icalendar import Alarm, Calendar, Event
    from datetime import timedelta
    roma = ZoneInfo("Europe/Rome")
    cal = Calendar()
    cal.add("prodid", "-//Prontuario Pratico//Campioni//IT")
    cal.add("version", "2.0")
    cal.add("calscale", "GREGORIAN")
    cal.add("x-wr-calname", "Rubrica di prova")
    e1 = Event()
    e1.add("uid", "compleanno-anna@example.com")
    e1.add("dtstamp", CREATO_UTC)
    e1.add("summary", "Compleanno di Anna Bianchi")
    e1.add("dtstart", date(2027, 5, 12))
    e1.add("rrule", {"freq": "yearly"})
    cal.add_component(e1)
    e2 = Event()
    e2.add("uid", "riunione-marco@example.com")
    e2.add("dtstamp", CREATO_UTC)
    e2.add("summary", "Riunione con Marco Conti")
    e2.add("description", "Revisione del progetto della rubrica.")
    e2.add("location", "Milano")
    e2.add("dtstart", datetime(2027, 6, 15, 10, 0, tzinfo=roma))
    e2.add("dtend", datetime(2027, 6, 15, 11, 30, tzinfo=roma))
    e2.add("attendee", "mailto:marco@example.com", parameters={"CN": "Marco Conti"})
    e2.add("organizer", "mailto:anna@example.com", parameters={"CN": "Anna Bianchi"})
    cal.add_component(e2)
    e3 = Event()
    e3.add("uid", "chiamata-giulia@example.com")
    e3.add("dtstamp", CREATO_UTC)
    e3.add("summary", "Chiamata con Giulia Amato")
    e3.add("dtstart", datetime(2027, 6, 11, 15, 0, tzinfo=roma))
    e3.add("dtend", datetime(2027, 6, 11, 15, 25, tzinfo=roma))
    al = Alarm()
    al.add("action", "DISPLAY")
    al.add("description", "Tra 15 minuti")
    al.add("trigger", timedelta(minutes=-15))
    e3.add_component(al)
    cal.add_component(e3)
    cal.add_missing_timezones()
    (QUI / "eventi.ics").write_bytes(cal.to_ical())

    schede = []
    for c in CONTATTI:
        r = ["BEGIN:VCARD", "VERSION:3.0", f"N:{c['cognome']};{c['nome']};;;", f"FN:{c['nome']} {c['cognome']}",
             f"TEL;TYPE=CELL:{c['telefono']}"]
        if c["email"]:
            r.append(f"EMAIL;TYPE=INTERNET:{c['email']}")
        if c["citta"]:
            r.append(f"ADR;TYPE=HOME:;;;{c['citta']};;;Italia")
        if c["nato"]:
            r.append(f"BDAY:{c['nato']}")
        if c["gruppo_id"] is not None:
            r.append(f"CATEGORIES:{GRUPPI[c['gruppo_id']]}")
        if c["preferito"]:
            r.append("NOTE:Contatto preferito")
        r.append("END:VCARD")
        schede.append("\n".join(r))
    scrivi_testo("contatti.vcf", "\n".join(schede) + "\n", newline="\r\n")
    import vobject
    assert len(list(vobject.readComponents((QUI / "contatti.vcf").read_text(encoding="utf-8")))) == 8


# ─────────────────────────────── immagini ───────────────────────────────

def immagini():
    import numpy as np
    from PIL import Image, ImageDraw, ImageFont

    # foto.jpg: 640×480 memorizzata «per il lungo» con orientamento EXIF 6 (mostrata ruotata di 90°)
    x = np.linspace(0, 1, 640)[None, :]
    y = np.linspace(0, 1, 480)[:, None]
    rgb = np.stack([(40 + 180 * x + 0 * y), (90 + 120 * y + 0 * x), (200 - 140 * x * y)], axis=-1).clip(0, 255).astype("uint8")
    foto = Image.fromarray(rgb, "RGB")
    d = ImageDraw.Draw(foto)
    d.ellipse((60, 60, 220, 220), fill=(250, 220, 60), outline=(255, 255, 255), width=4)
    d.rectangle((300, 260, 580, 420), fill=(30, 60, 110), outline=(255, 255, 255), width=4)
    d.text((310, 300), "Prontuario", fill=(255, 255, 255), font=ImageFont.load_default(size=44))
    exif = Image.Exif()
    exif[0x010F] = "Prontuario"
    exif[0x0110] = "Fotocamera di prova"
    exif[0x0112] = 6
    exif[0x0131] = "genera-campioni.py"
    exif[0x0132] = "2027:05:03 10:30:00"
    exif.get_ifd(0x8769).update({36867: "2027:05:03 10:30:00", 33434: 0.008, 33437: 2.8, 34855: 200, 37386: 35.0})
    exif.get_ifd(0x8825).update({1: "N", 2: (41.0, 54.0, 10.0), 3: "E", 4: (12.0, 29.0, 4.0)})
    foto.save(QUI / "foto.jpg", "JPEG", quality=90, exif=exif, dpi=(72, 72))

    # logo.png: 256×256 con sfondo trasparente e un anello semitrasparente
    logo = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    d = ImageDraw.Draw(logo)
    d.ellipse((16, 16, 240, 240), fill=(20, 110, 130, 255))
    d.ellipse((16, 16, 240, 240), outline=(255, 255, 255, 140), width=10)
    d.text((128, 132), "P", fill=(255, 255, 255, 255), font=ImageFont.load_default(size=150), anchor="mm")
    logo.save(QUI / "logo.png", "PNG", optimize=False)


# ─────────────────────────────── archivi ───────────────────────────────

def archivi():
    contenuto = {
        "leggimi.txt": "Archivio di prova del Prontuario Pratico.\nContiene la rubrica in CSV, una nota e il logo.\n".encode(),
        "dati/rubrica.csv": (QUI / "rubrica.csv").read_bytes(),
        "dati/nota.txt": "Tre gruppi, otto contatti, sette chiamate.\n".encode(),
        "immagini/logo.png": (QUI / "logo.png").read_bytes(),
    }
    cartelle = ["dati/", "immagini/"]
    with zipfile.ZipFile(QUI / "archivio.zip", "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for nome, dati in [(n, None) for n in cartelle] + list(contenuto.items()):
            info = zipfile.ZipInfo(nome, ZIP_DATA)
            info.create_system = 3
            if dati is None:
                info.external_attr = (0o755 << 16) | 0x10
                z.writestr(info, b"")
            else:
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o644 << 16
                z.writestr(info, dati, compresslevel=9)
    mtime = int(datetime(2027, 1, 15, 9, 0, 0, tzinfo=timezone.utc).timestamp())
    grezzo = io.BytesIO()
    with gzip.GzipFile(filename="", fileobj=grezzo, mode="wb", mtime=0, compresslevel=9) as gz:
        with tarfile.open(fileobj=gz, mode="w", format=tarfile.PAX_FORMAT) as t:
            for nome in cartelle:
                i = tarfile.TarInfo(nome.rstrip("/"))
                i.type, i.mode, i.mtime = tarfile.DIRTYPE, 0o755, mtime
                t.addfile(i)
            for nome, dati in contenuto.items():
                i = tarfile.TarInfo(nome)
                i.size, i.mode, i.mtime = len(dati), 0o644, mtime
                t.addfile(i, io.BytesIO(dati))
    (QUI / "archivio.tar.gz").write_bytes(grezzo.getvalue())


# ─────────────────────────────── fogli di calcolo ───────────────────────────────

def fogli():
    import xlsxwriter
    wb = xlsxwriter.Workbook(str(QUI / "rubrica.xlsx"), {"remove_timezone": True})
    wb.set_properties({"title": "Rubrica", "author": AUTORE, "company": AUTORE, "created": CREATO})
    grassetto = wb.add_format({"bold": True, "bg_color": "#DCE6F1", "border": 1})
    data = wb.add_format({"num_format": "yyyy-mm-dd"})
    ws = wb.add_worksheet("Contatti")
    intestazioni = ["id", "nome", "cognome", "telefono", "email", "citta", "gruppo", "preferito", "nato"]
    for k, t in enumerate(intestazioni):
        ws.write(0, k, t, grassetto)
    for r, c in enumerate(CONTATTI, start=1):
        ws.write_number(r, 0, c["id"])
        ws.write_string(r, 1, c["nome"])
        ws.write_string(r, 2, c["cognome"])
        ws.write_string(r, 3, c["telefono"])
        if c["email"]:
            ws.write_string(r, 4, c["email"])
        if c["citta"]:
            ws.write_string(r, 5, c["citta"])
        if c["gruppo_id"] is not None:
            ws.write_string(r, 6, GRUPPI[c["gruppo_id"]])
        ws.write_boolean(r, 7, c["preferito"])
        if c["nato"]:
            ws.write_datetime(r, 8, datetime.fromisoformat(c["nato"]), data)
    for k, larghezza in enumerate([5, 10, 12, 15, 22, 10, 10, 10, 12]):
        ws.set_column(k, k, larghezza)
    ws.freeze_panes(1, 0)
    ws.autofilter(0, 0, len(CONTATTI), len(intestazioni) - 1)
    ws2 = wb.add_worksheet("Chiamate")
    for k, t in enumerate(["contatto_id", "contatto", "giorno", "minuti"]):
        ws2.write(0, k, t, grassetto)
    for r, c in enumerate(CHIAMATE, start=1):
        ws2.write_number(r, 0, c["contatto_id"])
        ws2.write_string(r, 1, NOME_DI[c["contatto_id"]])
        ws2.write_datetime(r, 2, datetime.fromisoformat(c["giorno"]), data)
        ws2.write_number(r, 3, c["minuti"])
    riga_totale = len(CHIAMATE) + 1
    ws2.write_string(riga_totale, 0, "Totale", grassetto)
    ws2.write_formula(riga_totale, 3, f"=SUM(D2:D{riga_totale})", grassetto, MINUTI_TOTALI)
    for k, larghezza in enumerate([12, 20, 12, 8]):
        ws2.set_column(k, k, larghezza)
    wb.close()
    zip_deterministico(QUI / "rubrica.xlsx")

    # ODS con gli stessi due fogli (scritto con odfpy attraverso pandas)
    import pandas as pd
    contatti = pd.DataFrame([{
        "id": c["id"], "nome": c["nome"], "cognome": c["cognome"], "telefono": c["telefono"], "email": c["email"],
        "citta": c["citta"], "gruppo": GRUPPI.get(c["gruppo_id"]), "preferito": c["preferito"],
        "nato": date.fromisoformat(c["nato"]) if c["nato"] else None} for c in CONTATTI])
    chiamate = pd.DataFrame([{"contatto_id": c["contatto_id"], "contatto": NOME_DI[c["contatto_id"]],
                              "giorno": date.fromisoformat(c["giorno"]), "minuti": c["minuti"]} for c in CHIAMATE])
    with pd.ExcelWriter(QUI / "rubrica.ods", engine="odf") as w:
        contatti.to_excel(w, sheet_name="Contatti", index=False)
        chiamate.to_excel(w, sheet_name="Chiamate", index=False)
    zip_deterministico(QUI / "rubrica.ods")


# ─────────────────────────────── PDF ───────────────────────────────

def pdf_files():
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.lib.units import cm
    from reportlab.pdfgen import canvas
    from reportlab.platypus import PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

    stili = getSampleStyleSheet()
    doc = SimpleDocTemplate(str(QUI / "rubrica.pdf"), pagesize=A4, title="Rubrica", author=AUTORE,
                            subject="Rubrica di prova", keywords="rubrica, contatti, prova", invariant=1,
                            leftMargin=2.5 * cm, rightMargin=2.5 * cm, topMargin=2.5 * cm, bottomMargin=2.5 * cm)
    storia = [
        Paragraph("Rubrica di prova", stili["Title"]),
        Paragraph("Questo documento contiene la rubrica del Prontuario Pratico: otto contatti divisi in tre gruppi "
                  "(Famiglia, Amici, Lavoro). La prima pagina è testo; la seconda contiene una tabella.", stili["BodyText"]),
        Spacer(1, 0.5 * cm),
        Paragraph("Come leggerla", stili["Heading2"]),
        Paragraph("Ogni riga della tabella riporta nome, cognome, telefono, email e città. "
                  "I contatti senza email o senza città hanno la cella vuota.", stili["BodyText"]),
        Paragraph("Chiamate registrate: sette, per un totale di %d minuti." % MINUTI_TOTALI, stili["BodyText"]),
        PageBreak(),
        Paragraph("Elenco dei contatti", stili["Heading1"]),
    ]
    righe = [["Nome", "Cognome", "Telefono", "Email", "Città"]] + [
        [c["nome"], c["cognome"], c["telefono"], c["email"] or "", c["citta"] or ""] for c in CONTATTI]
    t = Table(righe, repeatRows=1, colWidths=[2.5 * cm, 2.8 * cm, 3.2 * cm, 4.6 * cm, 2.4 * cm])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#146E82")),
                           ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                           ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                           ("FONTSIZE", (0, 0), (-1, -1), 9),
                           ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#EEF5F7")])]))
    storia.append(t)
    doc.build(storia)

    c = canvas.Canvas(str(QUI / "modulo.pdf"), pagesize=A4, invariant=1)
    c.setTitle("Modulo contatto")
    c.setAuthor(AUTORE)
    c.setFont("Helvetica-Bold", 18)
    c.drawString(60, 780, "Modulo di nuovo contatto")
    c.setFont("Helvetica", 11)
    campi = [("Nome", "nome", 720), ("Cognome", "cognome", 680), ("Email", "email", 640), ("Telefono", "telefono", 600)]
    for etichetta, nome, y in campi:
        c.drawString(60, y + 6, etichetta)
        c.acroForm.textfield(name=nome, tooltip=etichetta, x=150, y=y, width=280, height=22, borderStyle="inset",
                             forceBorder=True, fieldFlags="")
    c.drawString(60, 566, "Gruppo")
    c.acroForm.choice(name="gruppo", tooltip="Gruppo", value="Famiglia", options=["Famiglia", "Amici", "Lavoro"],
                      x=150, y=560, width=140, height=22, borderStyle="inset", forceBorder=True, fieldFlags="combo")
    c.drawString(60, 526, "Preferito")
    c.acroForm.checkbox(name="preferito", tooltip="Preferito", x=150, y=520, size=18, buttonStyle="check",
                        borderStyle="inset", forceBorder=True, checked=False)
    c.drawString(60, 486, "Note")
    c.acroForm.textfield(name="note", tooltip="Note", x=150, y=400, width=280, height=100, borderStyle="inset",
                         forceBorder=True, fieldFlags="multiline")
    c.save()


# ─────────────────────────────── Word e PowerPoint ───────────────────────────────

def office_files():
    from docx import Document
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.shared import Pt
    d = Document()
    cp = d.core_properties
    cp.title, cp.author, cp.last_modified_by, cp.subject = "Rubrica", AUTORE, AUTORE, "Rubrica di prova"
    cp.created = cp.modified = CREATO
    cp.revision = 1
    cp.comments = ""
    d.add_heading("Rubrica di prova", 0)
    p = d.add_paragraph("La rubrica del Prontuario Pratico contiene ")
    p.add_run("otto contatti").bold = True
    p.add_run(" divisi in tre gruppi: Famiglia, Amici e Lavoro.")
    d.add_heading("Contatti", level=1)
    t = d.add_table(rows=1, cols=4)
    t.style = "Light Grid Accent 1"
    for k, testo in enumerate(["Nome", "Telefono", "Email", "Città"]):
        t.rows[0].cells[k].text = testo
    for c in CONTATTI:
        celle = t.add_row().cells
        celle[0].text = f'{c["nome"]} {c["cognome"]}'
        celle[1].text = c["telefono"]
        celle[2].text = c["email"] or ""
        celle[3].text = c["citta"] or ""
    d.add_heading("Chiamate", level=1)
    for ch in CHIAMATE[:3]:
        d.add_paragraph(f'{ch["giorno"]}: {NOME_DI[ch["contatto_id"]]}, {ch["minuti"]} minuti', style="List Bullet")
    chiusura = d.add_paragraph("Documento generato per le prove degli esempi.")
    chiusura.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    chiusura.runs[0].italic = True
    chiusura.runs[0].font.size = Pt(9)
    d.save(QUI / "rubrica.docx")
    zip_deterministico(QUI / "rubrica.docx")

    from pptx import Presentation
    from pptx.util import Inches
    pr = Presentation()
    cp = pr.core_properties
    cp.title, cp.author, cp.last_modified_by, cp.subject = "Rubrica", AUTORE, AUTORE, "Rubrica di prova"
    cp.created = cp.modified = CREATO
    cp.revision = 1
    s = pr.slides.add_slide(pr.slide_layouts[0])
    s.shapes.title.text = "Rubrica di prova"
    s.placeholders[1].text = "Prontuario Pratico"
    s2 = pr.slides.add_slide(pr.slide_layouts[1])
    s2.shapes.title.text = "I gruppi"
    corpo = s2.placeholders[1].text_frame
    corpo.text = "Famiglia"
    for nome in ("Amici", "Lavoro"):
        corpo.add_paragraph().text = nome
    s2.notes_slide.notes_text_frame.text = "Tre gruppi: Famiglia, Amici, Lavoro."
    s3 = pr.slides.add_slide(pr.slide_layouts[5])
    s3.shapes.title.text = "Contatti"
    tab = s3.shapes.add_table(len(CONTATTI) + 1, 3, Inches(0.5), Inches(1.6), Inches(9), Inches(4)).table
    for k, testo in enumerate(["Nome", "Telefono", "Città"]):
        tab.cell(0, k).text = testo
    for r, c in enumerate(CONTATTI, start=1):
        tab.cell(r, 0).text = f'{c["nome"]} {c["cognome"]}'
        tab.cell(r, 1).text = c["telefono"]
        tab.cell(r, 2).text = c["citta"] or ""
    pr.save(QUI / "presentazione.pptx")
    zip_deterministico(QUI / "presentazione.pptx")


def main():
    csv_files()
    json_file()
    xml_files()
    md_html_files()
    ics_vcf_files()
    immagini()
    archivi()
    fogli()
    pdf_files()
    office_files()
    print("File campione generati in", QUI)


if __name__ == "__main__":
    main()
