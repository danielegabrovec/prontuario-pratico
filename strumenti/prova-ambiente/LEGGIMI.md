# Ambiente di prova degli esempi

Qui stanno le librerie che servono **solo** a provare gli esempi del libro (`node strumenti/prova.mjs`).
Niente di questo finisce in `manuale.html`. Le cartelle pesanti sono in `.gitignore`: dopo un clone
vanno ricreate. Gli adattatori (`strumenti/adattatori/`) impostano le variabili che servono
(`NUGET_PACKAGES`, `GOMODCACHE`, `GOPATH`, `GOPROXY=off`, `CARGO_HOME`, `MPLBACKEND`…) solo nel
processo dell'esempio: niente variabili utente o di sistema.

| Cartella | Contenuto |
|---|---|
| `node_modules` | pacchetti npm (framework, servizi, librerie dei documenti) |
| `python/.venv` | Python con PySide6, librerie dei documenti, NumPy, pandas, PyTorch per CPU, SQLAlchemy… |
| `rust/`, `rust-doc/` | progetti Cargo di prova (Tokio, Axum, Tauri, Slint; formati e database) |
| `go/` | modulo Go con excelize, pdfcpu, goldmark, goquery, pgx, GORM… |
| `java/` | `pom.xml` e i jar in `lib/` (POI, PDFBox, jsoup, JDBC, Hibernate…) |
| `nuget-precarica/`, `nuget/` | pacchetti NuGet per le app C# a file singolo (`#:package`) |
| `mongo-bin/` | un `mongod` locale per gli esempi MongoDB |
| `campioni/` | i file campione copiati in ogni esempio (nel repository) |

## Ricreare da zero (in quest'ordine, da questa cartella)

1. `npm install --ignore-scripts --omit=optional --legacy-peer-deps`, poi `node scarica-mongod.mjs`.
2. `python -m venv python/.venv` e `python/.venv/Scripts/python.exe -m pip install -r python/requirements.txt`;
   PyTorch per CPU con il comando scritto in `python/requirements.txt`.
3. In `java/`: `mvn -B -Dmaven.repo.local=.m2 dependency:copy-dependencies -DoutputDirectory=lib`.
4. `dotnet restore` dei tre progetti di `nuget-precarica/`, con `NUGET_PACKAGES` che punta a `nuget/`.
5. In `go/`: `go mod tidy`.
6. In `rust-doc/`: `cargo build -p prove-formati -p prove-db -p prove-diesel`.
7. `python/.venv/Scripts/python.exe campioni/genera-campioni.py` (rifà i file campione).

Se una parte manca, i suoi esempi restano senza prova e gli altri vengono provati lo stesso.
