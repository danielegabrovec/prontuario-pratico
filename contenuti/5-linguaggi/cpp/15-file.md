---
argomento: file
titolo: File e cartelle
intro: Leggere e scrivere con fstream, e gestire file, cartelle e percorsi con std::filesystem.
---

## Scrivere un file {#file-scrivi}
sintassi: std::ofstream f("nome.txt"); f << testo;
cosa: `std::ofstream` apre il file in scrittura e lo svuota se esiste già. Si scrive con `<<` come su `cout` e il file si chiude da solo alla fine dello scope.
cerca: ofstream fstream scrivere salvare file testo sovrascrivere flusso output
concetto: file.scrivi
livello: base
vedi: cpp.file-aggiungi, cpp.file-println

```cpp
#include <fstream>
#include <print>
#include <string>

std::ofstream salva("contatti.txt");
salva << "Anna Bianchi\n" << "Marco Conti\n";
salva.close();

std::ifstream carica("contatti.txt");
std::string riga;
std::getline(carica, riga);
std::println("primo contatto: {}", riga);
```

```uscita
primo contatto: Anna Bianchi
```

## Leggere un file intero {#file-leggi-tutto}
sintassi: std::string testo{std::istreambuf_iterator<char>(f), {}};
cosa: Costruire la stringa da una coppia di iteratori sul buffer legge l’intero file in un colpo solo. In alternativa copi `f.rdbuf()` in uno `std::stringstream`.
cerca: leggere file intero stringa ifstream istreambuf_iterator rdbuf stringstream contenuto
concetto: file.leggi-tutto
livello: base
vedi: cpp.file-leggi-righe

```cpp
#include <fstream>
#include <iterator>
#include <print>
#include <string>

{ std::ofstream("nota.txt") << "Chiamare Anna"; }

std::ifstream f("nota.txt");
std::string testo{std::istreambuf_iterator<char>(f), {}};
std::println("{} caratteri: {}", testo.size(), testo);
```

```uscita
13 caratteri: Chiamare Anna
```

## Leggere un file riga per riga {#file-leggi-righe}
sintassi: while (std::getline(f, riga)) { … }
cosa: `std::getline` legge una riga e restituisce il flusso, che nel `while` vale falso alla fine del file. Il carattere di a capo non è incluso nella stringa.
cerca: getline righe ifstream ciclo leggere riga per riga fine file eof while
concetto: file.leggi-righe
livello: base
vedi: cpp.file-leggi-tutto, cpp.file-apertura

```cpp
#include <fstream>
#include <print>
#include <string>

{ std::ofstream("rubrica.txt") << "Anna\nMarco\nGiulia\n"; }

std::ifstream f("rubrica.txt");
std::string riga;
int n = 0;
while (std::getline(f, riga)) std::println("{}: {}", ++n, riga);
```

```uscita
1: Anna
2: Marco
3: Giulia
```

## Aggiungere in fondo a un file {#file-aggiungi}
sintassi: std::ofstream f("nome.txt", std::ios::app);
cosa: Con `std::ios::app` ogni scrittura va in fondo al file, senza cancellare il contenuto. Se il file non esiste viene creato.
cerca: append ios::app aggiungere accodare log fondo file ofstream modalità apertura
concetto: file.aggiungi
livello: base
vedi: cpp.file-scrivi

```cpp
#include <fstream>
#include <print>
#include <string>

{ std::ofstream("log.txt") << "avvio\n"; }
{ std::ofstream f("log.txt", std::ios::app); f << "lavoro\n"; }

std::ifstream lettura("log.txt");
std::string riga;
while (std::getline(lettura, riga)) std::println("{}", riga);
```

```uscita
avvio
lavoro
```

## Controllare che il file si sia aperto {#file-apertura}
sintassi: if (!f) { … } · f.is_open()
cosa: Se il file non si apre, i flussi di C++ non lanciano eccezioni: restano in stato di errore. Controlla il flusso prima di usarlo.
cerca: is_open aperto errore file non trovato ifstream stato flusso fail controllo
livello: base
vedi: cpp.file-leggi-righe, cpp.fs-eccezione

```cpp
#include <fstream>
#include <print>

std::ifstream f("manca.txt");
if (!f.is_open()) {
    std::println("impossibile aprire manca.txt");
} else {
    std::println("file aperto");
}
```

```uscita
impossibile aprire manca.txt
```

## Scrivere un file binario {#file-scrivi-binario}
sintassi: std::ofstream f(nome, std::ios::binary); f.write(const char*, byte);
cosa: Con `std::ios::binary` e `write` copi byte grezzi, senza conversioni. Il formato dipende dalla macchina: va bene per tipi semplici, non per oggetti con puntatori.
cerca: binario write ios::binary byte grezzi reinterpret_cast scrivere struttura dati file
concetto: file.scrivi-binario
livello: medio
vedi: cpp.file-leggi-binario

```cpp
#include <filesystem>
#include <fstream>
#include <print>

int numeri[] = {1, 2, 3, 4};
std::ofstream f("dati.bin", std::ios::binary);
f.write(reinterpret_cast<const char*>(numeri), sizeof(numeri));
f.close();
std::println("{} byte", std::filesystem::file_size("dati.bin"));
```

```uscita
16 byte
```

## Leggere un file binario {#file-leggi-binario}
sintassi: f.read(char*, byte);
cosa: `read` riempie un buffer con i byte del file. Dimensiona prima il contenitore e controlla `f.gcount()` se non sai quanti byte aspettarti.
cerca: binario read ios::binary byte buffer vector leggere dati grezzi gcount
concetto: file.leggi-binario
livello: medio
vedi: cpp.file-scrivi-binario

```cpp
#include <fstream>
#include <print>
#include <vector>

int numeri[] = {10, 20, 30};
{ std::ofstream f("dati.bin", std::ios::binary);
  f.write(reinterpret_cast<const char*>(numeri), sizeof(numeri)); }

std::vector<int> letti(3);
std::ifstream in("dati.bin", std::ios::binary);
in.read(reinterpret_cast<char*>(letti.data()), 3 * sizeof(int));
std::println("{}", letti);
```

```uscita
[10, 20, 30]
```

## Scrivere in un file con println {#file-println}
sintassi: std::println(flusso, "formato {}", valori…)
cosa: Dal C++23 `std::print` e `std::println` accettano un flusso come primo argomento: la stessa formattazione dello schermo, ma su un file.
cerca: println print ofstream formattare file format scrivere flusso c++23
livello: medio
da: C++23
vedi: cpp.file-scrivi

```cpp
#include <fstream>
#include <print>
#include <string>

{ std::ofstream f("rubrica.txt");
  std::println(f, "{} {}", "Anna", 34);
  std::println(f, "{} {}", "Marco", 41); }

std::ifstream in("rubrica.txt");
std::string riga;
while (std::getline(in, riga)) std::println("{}", riga);
```

```uscita
Anna 34
Marco 41
```

## Verificare se un file esiste {#fs-esiste}
sintassi: std::filesystem::exists(percorso) · is_regular_file · is_directory
cosa: `exists` risponde per qualunque voce del disco. `is_regular_file` e `is_directory` distinguono file e cartelle.
cerca: exists is_regular_file is_directory filesystem esiste controllare percorso
concetto: file.esiste
livello: base
vedi: cpp.fs-errore-codice

```cpp
#include <filesystem>
#include <fstream>
#include <print>

namespace fs = std::filesystem;

{ std::ofstream("nota.txt") << "x"; }
std::println("{}", fs::exists("nota.txt"));
std::println("{}", fs::is_regular_file("nota.txt"));
std::println("{}", fs::is_directory("."));
std::println("{}", fs::exists("manca.txt"));
```

```uscita
true
true
true
false
```

## Conoscere la dimensione di un file {#fs-dimensione}
sintassi: std::filesystem::file_size(percorso)
cosa: Restituisce i byte del file come `std::uintmax_t`. Se il file non esiste lancia `filesystem_error`, a meno che tu passi anche un `std::error_code`.
cerca: file_size dimensione byte grandezza file filesystem peso
concetto: file.dimensione
livello: base
vedi: cpp.fs-errore-codice

```cpp
#include <filesystem>
#include <fstream>
#include <print>

{ std::ofstream f("dati.bin", std::ios::binary);
  f << "abcde"; }
std::println("{} byte", std::filesystem::file_size("dati.bin"));
```

```uscita
5 byte
```

## Eliminare un file {#fs-elimina}
sintassi: std::filesystem::remove(percorso)
cosa: Elimina un file o una cartella vuota e restituisce `true` se l’ha trovato. Se non esiste restituisce `false` senza errori.
cerca: remove eliminare cancellare file filesystem delete unlink rimuovere
concetto: file.elimina
livello: base
vedi: cpp.fs-elimina-cartella

```cpp
#include <filesystem>
#include <fstream>
#include <print>

namespace fs = std::filesystem;

{ std::ofstream("temp.txt") << "x"; }
std::println("{}", fs::remove("temp.txt"));
std::println("{}", fs::exists("temp.txt"));
std::println("{}", fs::remove("temp.txt"));
```

```uscita
true
false
false
```

## Copiare un file {#fs-copia}
sintassi: std::filesystem::copy_file(origine, destinazione, opzioni)
cosa: Copia il contenuto. Se la destinazione esiste dà errore, salvo che tu passi `copy_options::overwrite_existing`.
cerca: copy_file copiare file duplicare filesystem overwrite_existing copy_options
concetto: file.copia
livello: base
vedi: cpp.fs-copia-cartella

```cpp
#include <filesystem>
#include <fstream>
#include <print>

namespace fs = std::filesystem;

{ std::ofstream("a.txt") << "originale"; }
fs::copy_file("a.txt", "b.txt", fs::copy_options::overwrite_existing);
std::println("{}", fs::file_size("b.txt"));
```

```uscita
9
```

## Spostare o rinominare un file {#fs-sposta}
sintassi: std::filesystem::rename(vecchio, nuovo)
cosa: Rinomina o sposta un file o una cartella, nello stesso volume. Se la destinazione è un file che esiste già, lo sostituisce.
cerca: rename rinominare spostare file move filesystem nome cambiare
concetto: file.sposta
livello: base
vedi: cpp.fs-copia

```cpp
#include <filesystem>
#include <fstream>
#include <print>

namespace fs = std::filesystem;

{ std::ofstream("vecchio.txt") << "x"; }
fs::rename("vecchio.txt", "nuovo.txt");
std::println("{} {}", fs::exists("vecchio.txt"), fs::exists("nuovo.txt"));
```

```uscita
false true
```

## Creare una cartella {#fs-crea-cartella}
sintassi: std::filesystem::create_directory(percorso)
cosa: Crea una sola cartella: il genitore deve già esistere. Restituisce `true` se l’ha creata e `false` se c’era già.
cerca: create_directory mkdir creare cartella directory filesystem nuova
concetto: cartella.crea
livello: base
vedi: cpp.fs-crea-annidata

```cpp
#include <filesystem>
#include <print>

namespace fs = std::filesystem;

std::println("{}", fs::create_directory("archivio"));
std::println("{}", fs::create_directory("archivio"));
std::println("{}", fs::is_directory("archivio"));
```

```uscita
true
false
true
```

## Creare cartelle annidate {#fs-crea-annidata}
sintassi: std::filesystem::create_directories(percorso)
cosa: Crea tutte le cartelle mancanti del percorso, come `mkdir -p`. Non è un errore se esistono già.
cerca: create_directories mkdir -p cartelle annidate percorso intero filesystem
concetto: cartella.crea-annidata
livello: base
vedi: cpp.fs-crea-cartella

```cpp
#include <filesystem>
#include <print>

namespace fs = std::filesystem;

fs::create_directories("dati/2026/gennaio");
std::println("{}", fs::is_directory("dati/2026/gennaio"));
```

```uscita
true
```

## Elencare il contenuto di una cartella {#fs-elenca-cartella}
sintassi: for (const auto& voce : std::filesystem::directory_iterator(cartella))
cosa: `directory_iterator` scorre le voci della cartella senza entrare nelle sottocartelle. L’ordine non è garantito: per un risultato stabile raccoglile e ordinale.
cerca: directory_iterator elencare cartella contenuto ls dir voci filename ordine
concetto: cartella.elenca
livello: base
vedi: cpp.fs-visita, cpp.fs-cerca-estensione

```cpp
#include <filesystem>
#include <fstream>
#include <print>
#include <set>
#include <string>

namespace fs = std::filesystem;
fs::create_directory("rubrica");
std::ofstream("rubrica/anna.txt");
std::ofstream("rubrica/marco.txt");
std::set<std::string> nomi;
for (const auto& voce : fs::directory_iterator("rubrica"))
    nomi.insert(voce.path().filename().string());
std::println("{}", nomi);
```

```uscita
{"anna.txt", "marco.txt"}
```

## Visitare anche le sottocartelle {#fs-visita}
sintassi: std::filesystem::recursive_directory_iterator(cartella)
cosa: Funziona come `directory_iterator`, ma scende in tutte le sottocartelle. Con `generic_string()` ottieni i percorsi con `/` su ogni sistema.
cerca: recursive_directory_iterator ricorsivo sottocartelle visitare albero generic_string walk
concetto: cartella.visita
livello: medio
vedi: cpp.fs-elenca-cartella

```cpp
#include <filesystem>
#include <fstream>
#include <print>
#include <set>
#include <string>

namespace fs = std::filesystem;
fs::create_directories("a/b");
std::ofstream("a/x.txt");
std::ofstream("a/b/y.txt");
std::set<std::string> percorsi;
for (const auto& voce : fs::recursive_directory_iterator("a"))
    percorsi.insert(voce.path().generic_string());
std::println("{}", percorsi);
```

```uscita
{"a/b", "a/b/y.txt", "a/x.txt"}
```

## Eliminare una cartella e il suo contenuto {#fs-elimina-cartella}
sintassi: std::filesystem::remove_all(percorso)
cosa: Elimina il percorso e tutto ciò che contiene, e restituisce quante voci ha cancellato. È irreversibile: controlla il percorso prima di chiamarla.
cerca: remove_all eliminare cartella ricorsivo cancellare albero rm -rf directory
concetto: cartella.elimina
livello: medio
vedi: cpp.fs-elimina

```cpp
#include <filesystem>
#include <fstream>
#include <print>

namespace fs = std::filesystem;

fs::create_directories("temp/sotto");
std::ofstream("temp/sotto/x.txt");
std::println("{} voci eliminate", fs::remove_all("temp"));
std::println("{}", fs::exists("temp"));
```

```uscita
3 voci eliminate
false
```

## Copiare una cartella con il contenuto {#fs-copia-cartella}
sintassi: std::filesystem::copy(origine, destinazione, copy_options::recursive)
cosa: Con `copy_options::recursive` copia la cartella e tutte le sottocartelle. Senza l’opzione copia solo i file del primo livello.
cerca: copy recursive copiare cartella directory albero duplicare copy_options
concetto: cartella.copia
livello: medio
vedi: cpp.fs-copia

```cpp
#include <filesystem>
#include <fstream>
#include <print>

namespace fs = std::filesystem;

fs::create_directories("origine/sotto");
std::ofstream("origine/sotto/x.txt");
fs::copy("origine", "copia", fs::copy_options::recursive);
std::println("{}", fs::exists("copia/sotto/x.txt"));
```

```uscita
true
```

## Cercare file con una certa estensione {#fs-cerca-estensione}
sintassi: voce.path().extension() == ".txt"
cosa: Non esiste un glob nella libreria standard: scorri la cartella e confronta `extension()` di ogni percorso.
cerca: estensione glob filtro extension txt cercare file pattern directory_iterator
concetto: cartella.cerca-modello
livello: medio
vedi: cpp.fs-elenca-cartella

```cpp
#include <filesystem>
#include <fstream>
#include <print>
#include <set>
#include <string>

namespace fs = std::filesystem;
fs::create_directory("note");
for (auto nome : {"a.txt", "b.md", "c.txt"}) std::ofstream(fs::path("note") / nome);
std::set<std::string> testi;
for (const auto& voce : fs::directory_iterator("note"))
    if (voce.path().extension() == ".txt") testi.insert(voce.path().filename().string());
std::println("{}", testi);
```

```uscita
{"a.txt", "c.txt"}
```

## Unire le parti di un percorso {#fs-percorso-unisci}
sintassi: std::filesystem::path(cartella) / "file.txt"
cosa: L’operatore `/` unisce i pezzi con il separatore giusto del sistema. `generic_string()` restituisce il percorso sempre con `/`.
cerca: path operatore slash unire percorso separatore concatenare cartella generic_string
concetto: percorso.unisci
livello: base
vedi: cpp.fs-percorso-scomponi

```cpp
#include <filesystem>
#include <print>

namespace fs = std::filesystem;

fs::path p = fs::path("dati") / "2026" / "rubrica.csv";
std::println("{}", p.generic_string());
```

```uscita
dati/2026/rubrica.csv
```

## Scomporre un percorso nelle parti {#fs-percorso-scomponi}
sintassi: p.filename() · p.stem() · p.extension() · p.parent_path()
cosa: `filename` è il nome con estensione, `stem` il nome senza l’ultima estensione, `extension` l’estensione con il punto, `parent_path` la cartella che contiene il file.
cerca: filename stem extension parent_path scomporre nome estensione cartella padre path
concetto: percorso.scomponi
livello: base
vedi: cpp.fs-percorso-unisci

```cpp
#include <filesystem>
#include <print>

namespace fs = std::filesystem;

fs::path p{"archivio/rubrica.tar.gz"};
std::println("{}", p.filename().generic_string());
std::println("{}", p.stem().generic_string());
std::println("{}", p.extension().generic_string());
std::println("{}", p.parent_path().generic_string());
```

```uscita
rubrica.tar.gz
rubrica.tar
.gz
archivio
```

## Pulire un percorso da . e .. {#fs-normalizza}
sintassi: p.lexically_normal()
cosa: `lexically_normal` elimina `.` e risolve `..` guardando solo il testo del percorso, senza toccare il disco. `weakly_canonical` consulta invece il disco.
cerca: lexically_normal normalizzare percorso punto doppio punto canonical weakly_canonical pulire
concetto: percorso.normalizza
livello: medio
vedi: cpp.fs-percorso-scomponi

```cpp
#include <filesystem>
#include <print>

namespace fs = std::filesystem;

fs::path p{"dati/./2026/../2025/rubrica.csv"};
std::println("{}", p.lexically_normal().generic_string());
```

```uscita
dati/2025/rubrica.csv
```

## Conoscere e cambiare la cartella corrente {#fs-cartella-corrente}
sintassi: std::filesystem::current_path() · current_path(nuova)
cosa: Senza argomenti restituisce la cartella di lavoro corrente; con un argomento la cambia per tutto il processo. I percorsi relativi partono da lì.
cerca: current_path cwd cartella corrente lavoro chdir directory di lavoro percorso relativo
concetto: cartella.corrente
livello: medio
vedi: cpp.fs-crea-cartella

```cpp
#include <filesystem>
#include <print>

namespace fs = std::filesystem;

fs::create_directory("lavoro");
fs::current_path("lavoro");
std::println("{}", fs::current_path().filename().generic_string());
std::println("{}", fs::current_path().is_absolute());
```

```uscita
lavoro
true
```

## Trovare la cartella temporanea del sistema {#fs-temporaneo}
sintassi: std::filesystem::temp_directory_path()
cosa: Restituisce la cartella dei file temporanei del sistema, dove puoi creare file di lavoro senza sporcare il progetto.
cerca: temp_directory_path temporanea tmp temp cartella sistema file temporaneo
concetto: percorso.cartella-temporanea
livello: medio
vedi: cpp.fs-percorso-unisci

```cpp
#include <filesystem>
#include <print>

namespace fs = std::filesystem;

fs::path temp = fs::temp_directory_path();
std::println("{}", fs::is_directory(temp));
```

```uscita
true
```

## Gestire gli errori del disco senza eccezioni {#fs-errore-codice}
sintassi: std::filesystem::funzione(…, std::error_code& ec)
cosa: Ogni funzione di `<filesystem>` ha un overload con `std::error_code&` che non lancia: controlli `ec` dopo la chiamata. Utile nei cicli dove un errore è normale.
cerca: error_code overload senza eccezioni filesystem errc no_such_file_or_directory ec codice errore
livello: medio
vedi: cpp.fs-eccezione, cpp.errore-error-code

```cpp
#include <filesystem>
#include <print>
#include <system_error>

namespace fs = std::filesystem;

std::error_code ec;
fs::file_size("manca.txt", ec);
std::println("{}", static_cast<bool>(ec));
std::println("{}", ec == std::errc::no_such_file_or_directory);
```

```uscita
true
true
```

## Catturare filesystem_error {#fs-eccezione}
sintassi: catch (const std::filesystem::filesystem_error& e) { e.path1(); e.code(); }
cosa: Senza `error_code`, gli errori del disco lanciano `filesystem_error`, che porta con sé il percorso coinvolto (`path1`) e il codice dell’errore.
cerca: filesystem_error eccezione path1 code catch disco errore file mancante
livello: medio
vedi: cpp.fs-errore-codice, cpp.eccezione-cattura

```cpp
#include <filesystem>
#include <print>

namespace fs = std::filesystem;

try {
    fs::file_size("manca.txt");
} catch (const fs::filesystem_error& e) {
    std::println("{}", e.path1().generic_string());
    std::println("{}", e.code() == std::errc::no_such_file_or_directory);
}
```

```uscita
manca.txt
true
```
