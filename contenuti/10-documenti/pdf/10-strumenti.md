---
argomento: strumenti
titolo: PDF da riga di comando
intro: Programmi esterni (qpdf, Poppler, Ghostscript, OCRmyPDF, LibreOffice, Chrome) che si richiamano dagli script. Non sono installati sul computer di prova: gli esempi sono controllati sulla documentazione.
---

## Unire PDF con qpdf {#sh-qpdf-unisci}
sintassi: qpdf --empty --pages file1.pdf file2.pdf -- unito.pdf
cosa: `--empty` parte da un documento vuoto e `--pages` elenca i file da accodare, chiusi da `--`. Si può scegliere l’intervallo di pagine di ogni file.
cerca: qpdf unire merge pdf riga di comando bash pagine intervallo concatenare più
concetto: documento.pdf-unisci
livello: base
prova: doc
vedi: pdf.r-py-unisci

Con una cartella intera: `qpdf --empty --pages *.pdf -- unito.pdf`.

```bash
qpdf --empty --pages a.pdf b.pdf 1-3 -- unito.pdf
```

## Estrarre e ruotare pagine con qpdf {#sh-qpdf-estrai}
sintassi: qpdf entrata.pdf --pages . 1-3,5 -- uscita.pdf · --rotate=+90:2
cosa: Il punto dopo `--pages` indica il file di entrata. Con `--rotate=+90:2` la pagina 2 ruota di 90 gradi in senso orario; `z` indica l’ultima pagina.
cerca: qpdf estrarre pagine rotate ruotare intervallo pages riga di comando ultima pagina
concetto: documento.pdf-estrai-pagine
livello: base
prova: doc

```bash
qpdf rubrica.pdf --pages . 2 -- solo-elenco.pdf
qpdf rubrica.pdf --rotate=+90:2 -- ruotato.pdf
```

## Cifrare e decifrare con qpdf {#sh-qpdf-cifra}
sintassi: qpdf --encrypt utente proprietario 256 -- in.pdf out.pdf · qpdf --password=… --decrypt
cosa: Per cifrare si indicano password utente, password proprietario e lunghezza della chiave (256 = AES). Per togliere la password si usa `--decrypt` con la password giusta.
cerca: qpdf encrypt decrypt cifrare decifrare password aes 256 togliere protezione riga di
concetto: documento.pdf-cifra
livello: medio
prova: doc
vedi: pdf.r-py-cifra

```bash
qpdf --encrypt segreto proprietario 256 -- rubrica.pdf protetto.pdf
qpdf --password=segreto --decrypt protetto.pdf aperto.pdf
```

## Ridurre il peso con Ghostscript {#sh-gs-comprimi}
sintassi: gs -sDEVICE=pdfwrite -dPDFSETTINGS=/ebook -o uscita.pdf entrata.pdf
cosa: `-dPDFSETTINGS` sceglie la qualità: `/screen` comprime di più, `/ebook` è un buon compromesso, `/printer` e `/prepress` servono per la stampa. Su Windows il programma è `gswin64c`.
cerca: ghostscript gs comprimere ridurre dimensione pdfwrite PDFSETTINGS ebook screen immagini peso
concetto: documento.pdf-comprimi
livello: medio
prova: doc

```bash
gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.7 -dPDFSETTINGS=/ebook -dNOPAUSE -dBATCH -o leggero.pdf rubrica.pdf
```

## Estrarre testo e informazioni con Poppler {#sh-pdftotext}
sintassi: pdftotext -layout file.pdf uscita.txt · pdfinfo file.pdf
cosa: `pdftotext` scrive il testo in un file (con `-layout` mantiene le colonne); `pdfinfo` mostra pagine, formato, titolo e cifratura. Con `-` al posto del file di uscita il testo va a schermo.
cerca: poppler pdftotext pdfinfo estrarre testo layout informazioni pagine riga di comando txt
concetto: documento.pdf-testo
livello: base
prova: doc

```bash
pdfinfo rubrica.pdf
pdftotext -layout -f 1 -l 1 rubrica.pdf -
```

## Convertire le pagine in immagini {#sh-pdftoppm}
sintassi: pdftoppm -png -r 150 file.pdf prefisso
cosa: Crea un’immagine per ogni pagina (`prefisso-1.png`, `prefisso-2.png`…). `-r` è la risoluzione in dpi; con `-f` e `-l` si sceglie l’intervallo.
cerca: pdftoppm png jpeg immagini pagine convertire anteprima miniatura risoluzione dpi poppler
concetto: documento.pdf-pagina-immagine
livello: base
prova: doc

```bash
pdftoppm -png -r 150 rubrica.pdf pagina
pdftoppm -jpeg -f 1 -l 1 -scale-to 400 rubrica.pdf miniatura
```

## Estrarre le immagini incorporate {#sh-pdfimages}
sintassi: pdfimages -all file.pdf prefisso
cosa: Salva le immagini nel loro formato originale (`-all`); `pdfimages -list` le elenca senza estrarle, con dimensioni e risoluzione.
cerca: pdfimages estrarre immagini incorporate foto jpg png poppler list elenco riga di
concetto: documento.pdf-immagini-estrai
livello: medio
prova: doc

```bash
pdfimages -list rubrica.pdf
pdfimages -all rubrica.pdf immagine
```

## Rendere ricercabile una scansione con OCRmyPDF {#sh-ocrmypdf}
sintassi: ocrmypdf -l ita entrata.pdf uscita.pdf
cosa: Riconosce il testo delle pagine scansionate e lo aggiunge al PDF come livello invisibile: il documento resta uguale ma si può cercare e copiare. Servono Tesseract e la lingua italiana.
cerca: ocrmypdf ocr scansione tesseract ricercabile testo riconoscimento caratteri ita pdf scansionato
concetto: documento.pdf-scansione
livello: medio
prova: doc

`--skip-text` salta le pagine che hanno già testo.

```bash
ocrmypdf -l ita --deskew scansione.pdf scansione-ocr.pdf
```

## Convertire Word, Excel e PowerPoint in PDF {#sh-libreoffice-pdf}
sintassi: soffice --headless --convert-to pdf --outdir cartella file.docx
cosa: LibreOffice converte senza aprire la finestra. Funziona con documenti Word, fogli Excel e presentazioni PowerPoint; su Windows il programma sta in `C:\Program Files\LibreOffice\program\soffice.exe`.
cerca: libreoffice soffice headless convert-to pdf docx xlsx pptx convertire word excel powerpoint
concetto: documento.docx-pdf
livello: base
prova: doc
vedi: office.pdf-libreoffice, office.py-office-pdf-libreoffice

```bash
soffice --headless --convert-to pdf --outdir pdf rubrica.docx presentazione.pptx
```

## Convertire una pagina web in PDF con Chrome {#sh-chrome-pdf}
sintassi: chrome --headless --print-to-pdf=uscita.pdf file.html
cosa: Chrome e Edge stampano una pagina in PDF senza finestra. Con `--no-pdf-header-footer` si tolgono data e indirizzo che il browser aggiunge in alto e in basso.
cerca: chrome edge headless print-to-pdf html in pdf stampare pagina web convertire browser
concetto: documento.pdf-html
livello: base
prova: doc
vedi: pdf.js-playwright-opzioni

```bash
chrome --headless --no-pdf-header-footer --print-to-pdf=pagina.pdf pagina.html
```
