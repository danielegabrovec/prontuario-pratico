---
argomento: rete
titolo: Rete e trasferimenti
intro: curl, wget, ssh, scp e rsync. Gli esempi non vengono eseguiti: toccano la rete.
---

## Scaricare una pagina o un’API {#curl-get}
sintassi: curl -s indirizzo
cosa: Stampa sullo schermo la risposta del server; `-s` toglie la barra di avanzamento, `-S` mostra comunque gli errori.
cerca: curl scaricare richiesta get http api risposta download silenzioso
concetto: rete.get
livello: base
prova: fermo
vedi: bash.curl-salva, bash.curl-stato

```bash
curl -sS https://example.com/api/contatti
```

## Salvare la risposta in un file {#curl-salva}
sintassi: curl -o file indirizzo  curl -O indirizzo
cosa: `-o nome` salva con il nome scelto; `-O` usa il nome che ha il file sul server.
cerca: scaricare file salvare output curl -o curl -O download nome file
concetto: rete.scarica
livello: base
prova: fermo
vedi: bash.curl-segui, bash.wget

```bash
curl -o rubrica.csv https://example.com/dati/rubrica.csv
curl -O https://example.com/dati/rubrica.csv
```

## Seguire i reindirizzamenti {#curl-segui}
sintassi: curl -L indirizzo
cosa: Se il server risponde con un reindirizzamento (301, 302), `-L` segue il nuovo indirizzo invece di fermarsi.
cerca: redirect reindirizzamento seguire -L 301 302 curl location
livello: base
prova: fermo
vedi: bash.curl-salva

Per uno script usa `-fsSL`: `-f` fa fallire il comando sugli errori HTTP.

```bash
curl -fsSL https://example.com/scarica/ultima-versione -o app.tar.gz
```

## Leggere solo il codice di stato HTTP {#curl-stato}
sintassi: curl -s -o /dev/null -w '%{http_code}' indirizzo
cosa: Scarta il corpo della risposta e stampa soltanto il codice HTTP, utile per controllare se un sito risponde.
cerca: codice stato http status code 200 404 curl -w controllare sito online
concetto: rete.stato
livello: medio
prova: fermo
vedi: bash.curl-get

```bash
codice=$(curl -s -o /dev/null -w '%{http_code}' https://example.com)
echo "Risposta: $codice"
```

## Aggiungere intestazioni e token {#curl-intestazioni}
sintassi: curl -H 'Nome: valore' indirizzo
cosa: Aggiunge un’intestazione alla richiesta; si può ripetere. È il modo per mandare un token `Authorization` o chiedere JSON.
cerca: header intestazioni authorization bearer token accept curl -H autenticazione
concetto: rete.intestazioni
livello: medio
prova: fermo
vedi: bash.curl-post

Tieni i token in una variabile d’ambiente, non scritti nello script.

```bash
curl -s -H "Authorization: Bearer $TOKEN" \
     -H "Accept: application/json" \
     https://example.com/api/profilo
```

## Inviare dati con una richiesta POST {#curl-post}
sintassi: curl -X POST -d 'dati' indirizzo
cosa: `-d` invia il corpo della richiesta (e imposta POST); per un JSON aggiungi l’intestazione `Content-Type`.
cerca: post inviare dati json corpo richiesta curl -d form invio
concetto: rete.post
livello: medio
prova: fermo
vedi: bash.curl-intestazioni

```bash
curl -s -X POST https://example.com/api/contatti \
     -H "Content-Type: application/json" \
     -d '{"nome": "Anna", "cognome": "Bianchi"}'
```

## Scaricare con wget {#wget}
sintassi: wget indirizzo  wget -c indirizzo
cosa: Scarica un file nella cartella corrente; `-c` riprende un download interrotto, `-O nome` sceglie il nome.
cerca: wget scaricare file download riprendere continue alternativa curl
concetto: rete.scarica
livello: base
prova: fermo
vedi: bash.curl-salva

`wget` può scaricare anche siti interi con `-r`; non è sempre presente (su macOS e Git Bash manca).

```bash
wget https://example.com/dati/rubrica.csv
wget -c -O archivio.zip https://example.com/archivio.zip
```

## Collegarsi a un altro computer con ssh {#ssh}
sintassi: ssh utente@host [comando]
cosa: Apre una shell sicura su un altro computer; con un comando in coda lo esegue lì e torna indietro.
cerca: ssh remoto server connessione sicura login chiave porta -p -i
livello: base
prova: fermo
vedi: bash.scp

Con `-i chiave.pem` scegli la chiave, con `-p 2222` la porta.

```bash
ssh anna@server.example.com
ssh anna@server.example.com "df -h /"
```

## Copiare file con scp {#scp}
sintassi: scp origine utente@host:destinazione
cosa: Copia file tra due computer attraverso ssh; la parte dopo i due punti è il percorso sul computer remoto, `-r` copia le cartelle.
cerca: scp copiare file remoto upload download ssh cartella server trasferire
livello: base
prova: fermo
vedi: bash.ssh, bash.rsync

```bash
scp relazione.pdf anna@server.example.com:/home/anna/
scp -r sito anna@server.example.com:/var/www/
scp anna@server.example.com:/home/anna/log.txt .
```

## Sincronizzare cartelle con rsync {#rsync}
sintassi: rsync -av origine/ destinazione/
cosa: Copia solo i file nuovi o cambiati; `-a` conserva date e permessi, `-v` stampa ciò che fa e `--delete` toglie dalla destinazione ciò che non c’è più.
cerca: rsync sincronizzare backup cartelle copiare differenze remoto delete mirror
livello: medio
prova: fermo
vedi: bash.scp

La barra finale dell’origine conta: `sito/` copia il contenuto, `sito` la cartella stessa; con `--delete` prova prima con `--dry-run`. In Git Bash `rsync` non è incluso.

```bash
rsync -av --dry-run sito/ anna@server.example.com:/var/www/sito/
rsync -av sito/ backup/sito/
```
