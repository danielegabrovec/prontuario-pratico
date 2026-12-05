---
argomento: file-impostazioni
titolo: File, impostazioni e JSON
intro: Leggere e scrivere file con QFile e QTextStream, cartelle, impostazioni dell’app con QSettings e documenti JSON.
---

## Leggere un file di testo intero {#file-leggi-tutto}
sintassi: QFile file(percorso); file.open(QIODevice::ReadOnly | QIODevice::Text); file.readAll()
cosa: `readAll()` restituisce tutto il contenuto come `QByteArray`; con `QString::fromUtf8` lo converti in testo. Controlla sempre il risultato di `open`.
cerca: QFile readAll open ReadOnly leggere file testo contenuto intero QByteArray fromUtf8 percorso
concetto: file.leggi-tutto
livello: base
vedi: qt.file-leggi-righe

```text prepara
file: contatti.txt
Anna Bianchi
Marco Conti
```

```cpp
#include <QtCore>

int main() {
    QFile file("contatti.txt");
    if (!file.open(QIODevice::ReadOnly | QIODevice::Text)) {
        QTextStream(stdout) << file.errorString() << Qt::endl;
        return 1;
    }
    QString testo = QString::fromUtf8(file.readAll()).trimmed();
    QTextStream(stdout) << testo.split('\n').size() << " righe, la prima: " << testo.section('\n', 0, 0).trimmed() << Qt::endl;
}
```

```uscita
2 righe, la prima: Anna Bianchi
```

## Leggere un file riga per riga {#file-leggi-righe}
sintassi: QTextStream in(&file); while (!in.atEnd()) in.readLine()
cosa: `QTextStream` legge il testo dal file con la codifica giusta, una riga alla volta e senza caricare tutto in memoria. `atEnd()` dice quando finire.
cerca: QTextStream readLine atEnd leggere righe ciclo file testo riga per riga flusso
concetto: file.leggi-righe
livello: base

```text prepara
file: contatti.txt
Anna Bianchi
Marco Conti
```

```cpp
#include <QtCore>

int main() {
    QFile file("contatti.txt");
    if (!file.open(QIODevice::ReadOnly | QIODevice::Text))
        return 1;
    QTextStream in(&file);
    int numero = 1;
    while (!in.atEnd())
        QTextStream(stdout) << numero++ << ": " << in.readLine() << Qt::endl;
}
```

```uscita
1: Anna Bianchi
2: Marco Conti
```

## Scrivere un file di testo {#file-scrivi}
sintassi: QFile file(percorso); file.open(QIODevice::WriteOnly | QIODevice::Text); QTextStream(&file) << testo
cosa: `WriteOnly` crea il file o lo svuota se esiste già. La modalità `Text` converte i fine riga nel formato del sistema. Il file si chiude da solo quando `file` esce dall’ambito.
cerca: QFile WriteOnly scrivere file testo salvare QTextStream creare sovrascrivere Truncate esporta
concetto: file.scrivi
livello: base
vedi: qt.file-aggiungi

```cpp
#include <QtCore>

int main() {
    QFile file("rubrica.txt");
    if (!file.open(QIODevice::WriteOnly | QIODevice::Text))
        return 1;
    QTextStream(&file) << "Anna Bianchi\n" << "Marco Conti\n";
    file.close();
    if (!file.open(QIODevice::ReadOnly | QIODevice::Text))
        return 1;
    QTextStream(stdout) << file.readAll().count('\n') << " righe scritte" << Qt::endl;
}
```

```uscita
2 righe scritte
```

## Aggiungere righe in fondo a un file {#file-aggiungi}
sintassi: file.open(QIODevice::Append | QIODevice::Text)
cosa: Con `Append` il file non viene svuotato e le scritture vanno in coda. Adatto a registri e a file di log.
cerca: QFile Append aggiungere coda log registro scrivere in fondo accodare senza sovrascrivere
concetto: file.aggiungi
livello: base

```cpp
#include <QtCore>

int main() {
    QFile::remove("log.txt");  // riparte da un file nuovo
    for (const char *riga : {"avvio", "chiusura"}) {
        QFile file("log.txt");
        if (!file.open(QIODevice::Append | QIODevice::Text))
            return 1;
        QTextStream(&file) << riga << "\n";
    }
    QFile letto("log.txt");
    if (!letto.open(QIODevice::ReadOnly | QIODevice::Text))
        return 1;
    QTextStream(stdout) << letto.readAll().trimmed().replace('\n', '|') << Qt::endl;
}
```

```uscita
avvio|chiusura
```

## Informazioni su un file con QFileInfo {#file-info}
sintassi: QFileInfo info(percorso); info.exists(); info.suffix()
cosa: `QFileInfo` risponde senza aprire il file: esistenza, nome, estensione, cartella, dimensione, data di modifica. Funziona anche su file che non esistono.
cerca: QFileInfo exists suffix baseName fileName dimensione estensione nome file informazioni percorso
concetto: file.esiste
livello: base

```text prepara
file: contatti.txt
Anna Bianchi
```

```cpp
#include <QtCore>

int main() {
    QFileInfo info("contatti.txt");
    QTextStream(stdout) << info.exists() << " " << info.baseName() << " " << info.suffix() << " "
                        << info.fileName() << " " << QFileInfo("manca.txt").exists() << Qt::endl;
}
```

```uscita
1 contatti txt contatti.txt 0
```

## Elencare i file di una cartella {#cartella-elenca}
sintassi: QDir cartella(percorso); cartella.entryList(filtri, QDir::Files, QDir::Name)
cosa: `entryList` restituisce i nomi che corrispondono ai filtri, già ordinati. Con `QDir::Files` escludi le sottocartelle; con `QDirIterator` puoi scendere anche in quelle.
cerca: QDir entryList elencare file cartella filtro nameFilters directory contenuto QDirIterator ricorsivo
concetto: cartella.elenca
livello: base

```text prepara
file: anna.txt
Anna
```

```text prepara
file: marco.txt
Marco
```

```cpp
#include <QtCore>

int main() {
    QDir cartella(".");
    QStringList file = cartella.entryList({"*.txt"}, QDir::Files, QDir::Name);
    QTextStream(stdout) << file.join(", ") << Qt::endl;
}
```

```uscita
anna.txt, marco.txt
```

## Ricordare le impostazioni con QSettings {#impostazioni-leggi}
sintassi: QSettings s(file, QSettings::IniFormat); s.setValue(chiave, valore); s.value(chiave, predefinito)
cosa: `QSettings` conserva coppie chiave e valore fra un avvio e l’altro. Il secondo argomento di `value` è il predefinito usato quando la chiave non c’è. Il carattere `/` raggruppa le chiavi.
cerca: QSettings setValue value impostazioni preferenze configurazione ini registro salvare ricordare geometria
concetto: gui.impostazioni
livello: base
vedi: qt.ricetta-impostazioni

Con `QSettings s;` senza argomenti servono `setOrganizationName` e `setApplicationName`: il file va in una cartella scelta dal sistema (il registro su Windows).

```cpp
#include <QtCore>

int main() {
    QSettings s("impostazioni.ini", QSettings::IniFormat);
    s.setValue("finestra/larghezza", 800);
    s.sync();
    QSettings letto("impostazioni.ini", QSettings::IniFormat);
    QTextStream(stdout) << letto.value("finestra/larghezza", 400).toInt() << " "
                        << letto.value("finestra/altezza", 300).toInt() << Qt::endl;
}
```

```uscita
800 300
```

## Trovare la cartella dei dati dell’app {#percorsi-standard}
sintassi: QStandardPaths::writableLocation(QStandardPaths::AppDataLocation)
cosa: Restituisce la cartella giusta della piattaforma per dati, documenti, cache e così via, senza scrivere percorsi a mano. Dipende dal nome dell’app e dell’organizzazione, quindi impostali prima.
cerca: QStandardPaths writableLocation AppDataLocation DocumentsLocation cartella dati cache percorso standard
concetto: web.cartella-dati-app
livello: medio

Non è detto che la cartella esista: creala con `QDir().mkpath(percorso)` prima di scriverci.

```cpp
#include <QtCore>

int main() {
    QCoreApplication::setApplicationName("Rubrica");
    QString dati = QStandardPaths::writableLocation(QStandardPaths::AppDataLocation);
    QTextStream(stdout) << QDir(dati).dirName() << " " << dati.isEmpty() << Qt::endl;
}
```

```uscita
Rubrica 0
```

## Leggere un file JSON {#json-leggi}
sintassi: QJsonDocument::fromJson(byte, &errore); documento.array()
cosa: `fromJson` analizza il testo e restituisce un documento; se non è valido, `errore.error` lo dice. Poi scorri array e oggetti con gli operatori `[]` e `toString`, `toInt`, `toBool`.
cerca: QJsonDocument fromJson QJsonObject QJsonArray leggere parsare json file errore parseError campo
concetto: file.leggi-json
livello: base
vedi: qt.json-scrivi

```json prepara
file: rubrica.json
[{"nome": "Anna", "preferito": true}, {"nome": "Marco", "preferito": false}]
```

```cpp
#include <QtCore>

int main() {
    QFile file("rubrica.json");
    if (!file.open(QIODevice::ReadOnly))
        return 1;
    QJsonParseError errore;
    QJsonDocument documento = QJsonDocument::fromJson(file.readAll(), &errore);
    if (errore.error != QJsonParseError::NoError)
        return 1;
    for (const QJsonValue &voce : documento.array())
        QTextStream(stdout) << voce["nome"].toString() << " " << voce["preferito"].toBool() << Qt::endl;
}
```

```uscita
Anna 1
Marco 0
```

## Creare un testo JSON {#json-scrivi}
sintassi: QJsonDocument(oggetto).toJson(QJsonDocument::Indented)
cosa: Costruisci `QJsonObject` e `QJsonArray` come mappe e liste, poi `toJson` li trasforma in testo. `Compact` toglie gli spazi, `Indented` formatta. Le chiavi escono in ordine alfabetico.
cerca: QJsonObject QJsonArray toJson Compact Indented scrivere json serializzare creare oggetto salvare
concetto: file.scrivi-json
livello: base

```cpp
#include <QtCore>

int main() {
    QJsonObject contatto{{"nome", "Anna"}, {"eta", 30}, {"preferito", true}};
    QJsonDocument documento(contatto);
    QTextStream(stdout) << documento.toJson(QJsonDocument::Compact) << Qt::endl;
}
```

```uscita
{"eta":30,"nome":"Anna","preferito":true}
```

## Creare un file o una cartella temporanea {#temporaneo}
sintassi: QTemporaryDir cartella; cartella.filePath(nome)
cosa: `QTemporaryDir` crea una cartella con nome unico e la cancella, con tutto il contenuto, quando l’oggetto viene distrutto. `QTemporaryFile` fa lo stesso per un solo file.
cerca: QTemporaryDir QTemporaryFile temporaneo tmp cartella unica test cancellazione automatica scratch
concetto: file.temporaneo
livello: medio

```cpp
#include <QtCore>

int main() {
    QString percorso;
    {
        QTemporaryDir cartella;
        percorso = cartella.path();
        QFile file(cartella.filePath("prova.txt"));
        bool creato = file.open(QIODevice::WriteOnly);
        QTextStream(stdout) << "cartella valida: " << cartella.isValid() << ", file creato: " << creato << Qt::endl;
    }
    QTextStream(stdout) << "dopo la distruzione esiste: " << QFileInfo::exists(percorso) << Qt::endl;
}
```

```uscita
cartella valida: 1, file creato: 1
dopo la distruzione esiste: 0
```
