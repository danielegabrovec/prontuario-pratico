---
argomento: progetti
titolo: Struttura dei progetti
intro: Come si organizza un progetto nuovo: cartelle, file di configurazione, test e script, con un esempio che gira davvero.
---

## Progetto Node con test e script {#progetto-node-test-script}
tipo: ricetta
cosa: Un progetto Node con moduli ES, `package.json` con gli script `start` e `test`, test con `node:test` e `.gitignore`. Il codice completo crea il progetto, lo prova e lo avvia.
cerca: package.json scripts node --test node:test struttura cartelle src type module progetto nuovo
livello: base
vedi: npm.scripts, npm.test, npm.type-module, node.run-script

### 1. L’albero delle cartelle
cosa: Il codice sta in `src`, i test in `test`: `node --test` trova da solo i file `*.test.js` e quelli dentro `test`.

```text
rubrica/
├── package.json
├── .gitignore
├── src/
│   ├── indice.js
│   └── rubrica.js
└── test/
    └── rubrica.test.js
```

### 2. Il package.json
cosa: `"type": "module"` attiva i moduli ES; `private` impedisce di pubblicare per sbaglio; `engines` dichiara la versione di Node.

```json
{
  "name": "rubrica",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "start": "node src/indice.js",
    "test": "node --test",
    "test:watch": "node --test --watch"
  }
}
```

### 3. Il modulo con la logica
cosa: Funzioni pure in `src/rubrica.js`, senza stampe: così si provano facilmente.

```js
export function cercaPerNome(contatti, testo) {
  const chiave = testo.trim().toLowerCase()
  return contatti.filter((c) => `${c.nome} ${c.cognome}`.toLowerCase().includes(chiave))
}
```

### 4. Il test
cosa: Un test importa il modulo con un percorso relativo e usa `assert/strict`.

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { cercaPerNome } from '../src/rubrica.js'

test('cerca ignorando le maiuscole', () => {
  assert.equal(cercaPerNome(contatti, ' ANNA ').length, 1)
})
```

### 5. Lanciare tutto
cosa: `npm test` esegue i test, `npm start` il programma. `npm run` senza argomenti elenca gli script disponibili.

```bash
npm test
npm start
npm run
```

### Completo

```js
import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const file = {
  'package.json': JSON.stringify({
    name: 'rubrica',
    version: '1.0.0',
    private: true,
    type: 'module',
    engines: { node: '>=24' },
    scripts: { start: 'node src/indice.js', test: 'node --test', 'test:watch': 'node --test --watch' },
  }, null, 2),
  '.gitignore': 'node_modules/\n.env\ncoverage/\n',
  'src/rubrica.js': [
    'export function cercaPerNome(contatti, testo) {',
    '  const chiave = testo.trim().toLowerCase()',
    '  return contatti.filter((c) => `${c.nome} ${c.cognome}`.toLowerCase().includes(chiave))',
    '}',
    '',
    'export function conEmail(contatti) {',
    '  return contatti.filter((c) => c.email)',
    '}',
  ].join('\n'),
  'src/indice.js': [
    "import { conEmail } from './rubrica.js'",
    '',
    "const contatti = [{ nome: 'Anna', cognome: 'Bianchi', email: 'anna@example.com' }, { nome: 'Davide', cognome: 'Marini' }]",
    "console.log(`Contatti con email: ${conEmail(contatti).length} su ${contatti.length}`)",
  ].join('\n'),
  'test/rubrica.test.js': [
    "import test from 'node:test'",
    "import assert from 'node:assert/strict'",
    "import { cercaPerNome, conEmail } from '../src/rubrica.js'",
    '',
    'const contatti = [',
    "  { nome: 'Anna', cognome: 'Bianchi', email: 'anna@example.com' },",
    "  { nome: 'Marco', cognome: 'Conti', email: 'marco@example.com' },",
    "  { nome: 'Davide', cognome: 'Marini' },",
    ']',
    '',
    "test('cerca ignorando maiuscole e spazi', () => {",
    "  assert.deepEqual(cercaPerNome(contatti, ' ANNA ').map((c) => c.nome), ['Anna'])",
    '})',
    '',
    "test('cerca anche nel cognome', () => {",
    "  assert.deepEqual(cercaPerNome(contatti, 'conti').map((c) => c.nome), ['Marco'])",
    '})',
    '',
    "test('tiene solo chi ha un’email', () => {",
    '  assert.equal(conEmail(contatti).length, 2)',
    '})',
  ].join('\n'),
}

const radice = path.join(process.cwd(), 'rubrica')
for (const [nome, testo] of Object.entries(file)) {
  const destinazione = path.join(radice, nome)
  mkdirSync(path.dirname(destinazione), { recursive: true })
  writeFileSync(destinazione, `${testo}\n`)
}

const test = spawnSync(process.execPath, ['--test', '--test-reporter=spec'], { cwd: radice, encoding: 'utf8' })
const riepilogo = test.stdout.split('\n').filter((riga) => /^ℹ (tests|pass|fail) /.test(riga))
console.log(riepilogo.join('\n'))
console.log('npm test, esito:', test.status === 0 ? 'riuscito' : 'fallito')

const avvio = spawnSync(process.execPath, ['src/indice.js'], { cwd: radice, encoding: 'utf8' })
console.log('npm start:', avvio.stdout.trim())
```

```uscita
ℹ tests 3
ℹ pass 3
ℹ fail 0
npm test, esito: riuscito
npm start: Contatti con email: 1 su 2
```

## Progetto Python con venv, pyproject e test {#progetto-python-pyproject}
tipo: ricetta
cosa: Un pacchetto Python con layout `src`, `pyproject.toml`, ambiente virtuale, test con `unittest` e avvio con `python -m`. Il codice completo crea il progetto e lo prova.
cerca: pyproject.toml venv ambiente virtuale src layout unittest pytest pacchetto setuptools
livello: medio
vedi: py.avvio-python-m, py.avvio-script

### 1. L’albero delle cartelle
cosa: Il pacchetto sta in `src/rubrica/`; i test fuori, in `tests/`, così non finiscono nel pacchetto distribuito.

```text
rubrica/
├── pyproject.toml
├── README.md
├── .gitignore
├── src/
│   └── rubrica/
│       ├── __init__.py
│       ├── __main__.py
│       └── contatti.py
└── tests/
    └── test_contatti.py
```

### 2. L’ambiente virtuale
cosa: Un ambiente per progetto evita conflitti tra librerie. Si crea una volta, si attiva ogni volta che si lavora.

```bash
python -m venv .venv
.venv/Scripts/activate     # Windows
source .venv/bin/activate  # Linux e macOS
```

### 3. Il pyproject.toml
cosa: Descrive nome, versione, versione minima di Python e il comando da installare; `[tool.…]` configura gli strumenti.

```toml
[project]
name = "rubrica"
version = "1.0.0"
requires-python = ">=3.13"
dependencies = []

[project.scripts]
rubrica = "rubrica.__main__:main"

[build-system]
requires = ["setuptools>=75"]
build-backend = "setuptools.build_meta"

[tool.setuptools.packages.find]
where = ["src"]
```

### 4. Installare in modalità modificabile
cosa: `pip install -e .` rende il pacchetto importabile senza copiarlo: le modifiche al codice valgono subito.

```bash
python -m pip install -e .
```

### 5. I test
cosa: Con `unittest` non serve installare niente: `python -m unittest` trova `test_*.py`. Gli stessi file funzionano anche con pytest.

```python
import unittest
from rubrica.contatti import con_email


class TestContatti(unittest.TestCase):
    def test_tiene_chi_ha_email(self):
        contatti = [{"nome": "Anna", "email": "a@example.com"}, {"nome": "Davide"}]
        self.assertEqual([c["nome"] for c in con_email(contatti)], ["Anna"])
```

### Completo

```python
import os
import subprocess
import sys
import tomllib
import venv
from pathlib import Path

PYPROJECT = """[project]
name = "rubrica"
version = "1.0.0"
requires-python = ">=3.13"
dependencies = []

[project.scripts]
rubrica = "rubrica.__main__:main"

[build-system]
requires = ["setuptools>=75"]
build-backend = "setuptools.build_meta"

[tool.setuptools.packages.find]
where = ["src"]
"""

FILE = {
    ".gitignore": ".venv/\n__pycache__/\n*.egg-info/\ndist/\n",
    "README.md": "# Rubrica\n\nElenco di contatti da riga di comando.\n",
    "pyproject.toml": PYPROJECT,
    "src/rubrica/__init__.py": '"""Rubrica di contatti."""\n',
    "src/rubrica/contatti.py": (
        "def con_email(contatti):\n"
        '    return [c for c in contatti if c.get("email")]\n'
    ),
    "src/rubrica/__main__.py": (
        "from rubrica.contatti import con_email\n\n\n"
        "def main():\n"
        '    contatti = [{"nome": "Anna", "email": "anna@example.com"}, {"nome": "Davide"}]\n'
        '    print(f"Contatti con email: {len(con_email(contatti))} su {len(contatti)}")\n\n\n'
        'if __name__ == "__main__":\n'
        "    main()\n"
    ),
    "tests/test_contatti.py": (
        "import unittest\n\n"
        "from rubrica.contatti import con_email\n\n\n"
        "class TestContatti(unittest.TestCase):\n"
        "    def test_tiene_chi_ha_email(self):\n"
        '        contatti = [{"nome": "Anna", "email": "a@example.com"}, {"nome": "Davide"}]\n'
        "        self.assertEqual([c[\"nome\"] for c in con_email(contatti)], [\"Anna\"])\n\n"
        "    def test_elenco_vuoto(self):\n"
        "        self.assertEqual(con_email([]), [])\n"
    ),
}

radice = Path("rubrica")
for nome, testo in FILE.items():
    percorso = radice / nome
    percorso.parent.mkdir(parents=True, exist_ok=True)
    percorso.write_text(testo, encoding="utf-8")

configurazione = tomllib.loads((radice / "pyproject.toml").read_text(encoding="utf-8"))
print("pyproject valido:", configurazione["project"]["name"], configurazione["project"]["version"])

venv.EnvBuilder(with_pip=False).create(radice / ".venv")
print("ambiente virtuale creato:", (radice / ".venv" / "pyvenv.cfg").exists())

ambiente = {**os.environ, "PYTHONPATH": str((radice / "src").resolve())}
test = subprocess.run([sys.executable, "-X", "utf8", "-m", "unittest", "discover", "-s", "tests"],
                      cwd=radice, env=ambiente, capture_output=True, text=True)
eseguiti = next(riga for riga in test.stderr.splitlines() if riga.startswith("Ran "))
print("test:", eseguiti.split(" in ")[0].lower(), "- esito:", "riuscito" if test.returncode == 0 else "fallito")

avvio = subprocess.run([sys.executable, "-X", "utf8", "-m", "rubrica"],
                       cwd=radice, env=ambiente, capture_output=True, text=True)
print("python -m rubrica:", avvio.stdout.strip())
```

```uscita
pyproject valido: rubrica 1.0.0
ambiente virtuale creato: True
test: ran 2 tests - esito: riuscito
python -m rubrica: Contatti con email: 1 su 2
```

## Progetto C++ con CMake e test {#progetto-cpp-cmake}
tipo: ricetta
cosa: Un progetto C++ diviso in libreria, programma e test, con standard C++23, avvisi attivi e CTest. Il `CMakeLists.txt` completo compila tutto e fa girare i test.
cerca: CMakeLists libreria eseguibile ctest add_test enable_testing target_link_libraries struttura cartelle src tests C++23
livello: medio
vedi: cmake.ricetta-libreria, cmake.ricetta-ctest, cmake.ricetta-avvisi, cpp.test-minimo

### 1. L’albero delle cartelle
cosa: La libreria con la logica è separata dal `main`: così il programma e i test usano lo stesso codice.

```text
rubrica/
├── CMakeLists.txt
├── src/
│   ├── rubrica.hpp
│   ├── rubrica.cpp
│   └── main.cpp
└── tests/
    └── test_rubrica.cpp
```

### 2. La libreria
cosa: `add_library` compila la logica; `target_include_directories(... PUBLIC src)` rende gli header visibili a chi la usa.

```cmake
add_library(rubrica src/rubrica.cpp)
target_include_directories(rubrica PUBLIC src)
```

### 3. Programma e test
cosa: Due eseguibili che si collegano alla stessa libreria con `target_link_libraries`.

```cmake
add_executable(app src/main.cpp)
target_link_libraries(app PRIVATE rubrica)
```

### 4. Registrare i test con CTest
cosa: Con `enable_testing()` e `add_test`, il comando `ctest` esegue il programma di test e legge il codice di uscita.

```cmake
enable_testing()
add_test(NAME rubrica COMMAND test_rubrica)
```

### 5. I comandi di tutti i giorni
cosa: Tre comandi: configura, compila, prova. La cartella `build` si può cancellare e rifare.

```bash
cmake -S . -B build
cmake --build build
ctest --test-dir build --output-on-failure
```

### Completo

```cpp prepara
// file: src/rubrica.hpp
#pragma once
#include <string>
#include <vector>

struct Contatto {
    std::string nome;
    std::string cognome;
    std::string email;
};

std::string nomeCompleto(const Contatto& contatto);
std::vector<Contatto> conEmail(const std::vector<Contatto>& contatti);
```

```cpp prepara
// file: src/rubrica.cpp
#include "rubrica.hpp"

std::string nomeCompleto(const Contatto& contatto) {
    return contatto.nome + " " + contatto.cognome;
}

std::vector<Contatto> conEmail(const std::vector<Contatto>& contatti) {
    std::vector<Contatto> risultato;
    for (const auto& contatto : contatti) {
        if (!contatto.email.empty()) risultato.push_back(contatto);
    }
    return risultato;
}
```

```cpp prepara
// file: src/main.cpp
#include <iostream>
#include "rubrica.hpp"

int main() {
    const std::vector<Contatto> contatti = {
        {"Anna", "Bianchi", "anna@example.com"},
        {"Davide", "Marini", ""},
    };
    std::cout << "Contatti con email: " << conEmail(contatti).size() << " su " << contatti.size() << "\n";
    std::cout << nomeCompleto(contatti[0]) << "\n";
}
```

```cpp prepara
// file: tests/test_rubrica.cpp
#include <cstdlib>
#include <iostream>
#include "rubrica.hpp"

static int errori = 0;

#define VERIFICA(condizione)                                          \
    do {                                                              \
        if (!(condizione)) {                                          \
            std::cerr << "fallito: " #condizione "\n";                \
            ++errori;                                                 \
        }                                                             \
    } while (false)

int main() {
    const std::vector<Contatto> contatti = {{"Anna", "Bianchi", "anna@example.com"}, {"Davide", "Marini", ""}};
    VERIFICA(nomeCompleto(contatti[0]) == "Anna Bianchi");
    VERIFICA(conEmail(contatti).size() == 1);
    VERIFICA(conEmail({}).empty());
    return errori == 0 ? EXIT_SUCCESS : EXIT_FAILURE;
}
```

```cmake
cmake_minimum_required(VERSION 3.28)
project(rubrica VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_library(rubrica src/rubrica.cpp)
target_include_directories(rubrica PUBLIC src)
if(MSVC)
  target_compile_options(rubrica PRIVATE /W4)
else()
  target_compile_options(rubrica PRIVATE -Wall -Wextra)
endif()

add_executable(app src/main.cpp)
target_link_libraries(app PRIVATE rubrica)

enable_testing()
add_executable(test_rubrica tests/test_rubrica.cpp)
target_link_libraries(test_rubrica PRIVATE rubrica)
add_test(NAME rubrica COMMAND test_rubrica)

# facoltativo: fa girare i test anche a ogni build
add_custom_command(TARGET test_rubrica POST_BUILD COMMAND test_rubrica)

message(STATUS "Progetto ${PROJECT_NAME} ${PROJECT_VERSION}, C++${CMAKE_CXX_STANDARD}")
```

```uscita
-- Progetto rubrica 1.0.0, C++23
```

## Progetto React con Vite: componenti e pagine {#progetto-react-vite}
tipo: ricetta
cosa: L’organizzazione tipica di un’app React con Vite e TypeScript: dati, componenti riusabili, pagine e punto d’ingresso. Il codice completo mostra come si collegano.
cerca: vite react typescript struttura cartelle components pages src main.tsx App.tsx index.html progetto
livello: base
vedi: react.vite-crea, react.vite-avvia, ts.vite-ts

### 1. L’albero delle cartelle
cosa: `components` ha i pezzi riusabili, `pages` le schermate intere, `dati` i tipi e i dati.

```text
rubrica-web/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── public/
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── components/
    │   └── SchedaContatto.tsx
    ├── pages/
    │   ├── ElencoPage.tsx
    │   └── DettaglioPage.tsx
    └── dati/
        └── contatti.ts
```

### 2. Il punto d’ingresso
cosa: `index.html` contiene un elemento con `id="radice"` e carica `main.tsx` come modulo.

```html
<div id="radice"></div>
<script type="module" src="/src/main.tsx"></script>
```

### 3. Collegare React alla pagina
cosa: `main.tsx` crea la radice, disegna `App` e attiva `StrictMode` per scoprire i problemi in sviluppo.

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

createRoot(document.getElementById('radice')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

### 4. Gli script
cosa: `dev` avvia il server con ricarica istantanea, `build` produce la cartella `dist`, `preview` la prova in locale.

```json
{
  "scripts": { "dev": "vite", "build": "tsc --noEmit && vite build", "preview": "vite preview" },
  "dependencies": { "react": "^19.0.0", "react-dom": "^19.0.0" },
  "devDependencies": { "@vitejs/plugin-react": "^6.0.0", "typescript": "^7.0.0", "vite": "^8.0.0" }
}
```

### 5. La configurazione di Vite
cosa: Il plugin React attiva JSX e il ricaricamento dei componenti.

```ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [react()] })
```

### Completo

```tsx prepara
// file: dati/contatti.ts
export interface Contatto {
  id: number
  nome: string
  cognome: string
  citta: string | null
  preferito: boolean
}

export const contatti: Contatto[] = [
  { id: 1, nome: 'Anna', cognome: 'Bianchi', citta: 'Roma', preferito: true },
  { id: 2, nome: 'Marco', cognome: 'Conti', citta: 'Milano', preferito: false },
  { id: 5, nome: 'Sara', cognome: 'Bruni', citta: null, preferito: false },
]
```

```tsx prepara
// file: components/SchedaContatto.tsx
import type { Contatto } from '../dati/contatti'

interface Props {
  contatto: Contatto
  alClick: (id: number) => void
}

export function SchedaContatto({ contatto, alClick }: Props) {
  return (
    <li>
      <button onClick={() => alClick(contatto.id)}>
        {contatto.nome} {contatto.cognome}
      </button>
      {contatto.preferito && <span> (preferito)</span>}
    </li>
  )
}
```

```tsx prepara
// file: pages/ElencoPage.tsx
import { SchedaContatto } from '../components/SchedaContatto'
import type { Contatto } from '../dati/contatti'

interface Props {
  contatti: Contatto[]
  scegli: (id: number) => void
}

export function ElencoPage({ contatti, scegli }: Props) {
  return (
    <section>
      <h2>Elenco</h2>
      <ul>
        {contatti.map((c) => (
          <SchedaContatto key={c.id} contatto={c} alClick={scegli} />
        ))}
      </ul>
    </section>
  )
}
```

```tsx prepara
// file: pages/DettaglioPage.tsx
import type { Contatto } from '../dati/contatti'

interface Props {
  contatto: Contatto
  indietro: () => void
}

export function DettaglioPage({ contatto, indietro }: Props) {
  return (
    <section>
      <h2>{contatto.nome} {contatto.cognome}</h2>
      <p>Città: {contatto.citta ?? 'non indicata'}</p>
      <button onClick={indietro}>Torna all’elenco</button>
    </section>
  )
}
```

```tsx
// src/App.tsx
import { useState } from 'react'
import { contatti } from './dati/contatti'
import { DettaglioPage } from './pages/DettaglioPage'
import { ElencoPage } from './pages/ElencoPage'

export default function App() {
  const [selezionato, setSelezionato] = useState<number | null>(null)
  const contatto = contatti.find((c) => c.id === selezionato)

  return (
    <main>
      <h1>Rubrica</h1>
      {contatto ? (
        <DettaglioPage contatto={contatto} indietro={() => setSelezionato(null)} />
      ) : (
        <ElencoPage contatti={contatti} scegli={setSelezionato} />
      )}
    </main>
  )
}
```

```uscita
<main><h1>Rubrica</h1><section><h2>Elenco</h2><ul><li><button>Anna Bianchi</button><span> (preferito)</span></li><li><button>Marco Conti</button></li><li><button>Sara Bruni</button></li></ul></section></main>
```

## .gitignore e README minimi {#progetto-gitignore-readme}
tipo: ricetta
cosa: I due file da creare in ogni progetto nuovo: un `.gitignore` che esclude dipendenze, build, segreti e file dell’editor, e un `README.md` che dice cos’è, come si avvia e come si prova.
cerca: gitignore README ignorare node_modules .env dist check-ignore repository nuovo progetto documentazione markdown
livello: base
vedi: git.gitignore, git.gitignore-pattern, git.check-ignore

### 1. Cosa ignorare
cosa: Quattro gruppi: dipendenze scaricabili, risultati di build, segreti locali, file dell’editor e del sistema.

```text
node_modules/
dist/
.env
.env.*
!.env.example
.vscode/
.DS_Store
*.log
```

### 2. La regola delle eccezioni
cosa: `!` ripristina un file escluso da un modello più ampio: qui `.env.example` resta nel repository, `.env` no.

```text
.env.*
!.env.example
```

### 3. Un README utile
cosa: Tre cose bastano: che cosa fa il progetto, come si avvia, come si lanciano i test.

```text
# Rubrica

Elenco di contatti da riga di comando.

## Avvio
    npm install
    npm start

## Test
    npm test
```

### 4. Verificare le regole
cosa: `git check-ignore -v` dice quale riga del `.gitignore` esclude un file; `git status` mostra cosa rimane da aggiungere.

```bash
git check-ignore -v .env
git status --short
```

### 5. Se il file era già tracciato
cosa: `.gitignore` non toglie un file già versionato: va prima rimosso dall’indice senza cancellarlo dal disco.

```bash
git rm --cached .env
```

### Completo

```bash
git init -q -b main rubrica
cd rubrica

cat > .gitignore <<'FINE'
# dipendenze
node_modules/

# risultati di build
dist/
build/
coverage/

# segreti e configurazione locale
.env
.env.*
!.env.example

# editor e sistema
.vscode/
.idea/
.DS_Store
Thumbs.db

# log
*.log
FINE

cat > README.md <<'FINE'
# Rubrica

Elenco di contatti da riga di comando.

## Avvio

    npm install
    npm start

## Test

    npm test
FINE

mkdir -p src dist node_modules/x
touch src/app.js dist/app.js node_modules/x/indice.js .env .env.example debug.log

echo "--- da aggiungere ---"
git status --short
echo "--- ignorati ---"
git check-ignore .env dist/app.js debug.log node_modules/x/indice.js
echo "--- regola che esclude .env ---"
git check-ignore -v .env | cut -f1
```

```uscita
--- da aggiungere ---
?? .env.example
?? .gitignore
?? README.md
?? src/
--- ignorati ---
.env
dist/app.js
debug.log
node_modules/x/indice.js
--- regola che esclude .env ---
.gitignore:10:.env
```

## Configurare formatter e linter in JavaScript {#progetto-formatter-linter}
tipo: ricetta
cosa: I file di configurazione per mantenere il codice uniforme: `.editorconfig` per l’editor, Prettier per la formattazione, ESLint per gli errori, e gli script `lint`, `format` e `check`.
cerca: eslint prettier editorconfig lint format flat config stile codice scripts uniformare
livello: medio
vedi: npm.scripts, npm.install-dev

### 1. L’editor: .editorconfig
cosa: Lo leggono quasi tutti gli editor: stessa codifica, rientro e fine riga per tutta la squadra.

```ini
root = true

[*]
charset = utf-8
end_of_line = lf
indent_style = space
indent_size = 2
insert_final_newline = true
trim_trailing_whitespace = true
```

### 2. Il formatter: Prettier
cosa: Decide da solo come scrivere il codice: si fissano solo poche preferenze, tutto il resto non si discute.

```json
{ "semi": false, "singleQuote": true, "printWidth": 100, "trailingComma": "all" }
```

### 3. Il linter: ESLint
cosa: Il file `eslint.config.js` esporta un elenco di configurazioni; le regole segnalano errori reali, non lo stile (a quello pensa Prettier).

```js
export default [
  { ignores: ['dist/', 'coverage/'] },
  { files: ['**/*.js'], rules: { 'no-unused-vars': 'error', eqeqeq: 'error', 'prefer-const': 'error' } },
]
```

### 4. Gli script
cosa: Uno script per ogni compito e uno, `check`, che li unisce: è quello che lancerà il controllo automatico.

```json
{
  "scripts": {
    "lint": "eslint .",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "check": "npm run lint && npm run format:check"
  }
}
```

### 5. Installare gli strumenti
cosa: Sono dipendenze di sviluppo: servono a chi scrive il codice, non a chi lo esegue.

```bash
npm install --save-dev eslint prettier
```

### Completo

```js
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const radice = path.join(process.cwd(), 'progetto')
mkdirSync(radice, { recursive: true })
const scrivi = (nome, testo) => writeFileSync(path.join(radice, nome), `${testo}\n`)

scrivi('.editorconfig', [
  'root = true',
  '',
  '[*]',
  'charset = utf-8',
  'end_of_line = lf',
  'indent_style = space',
  'indent_size = 2',
  'insert_final_newline = true',
  'trim_trailing_whitespace = true',
].join('\n'))

scrivi('.prettierrc.json', JSON.stringify({ semi: false, singleQuote: true, printWidth: 100, trailingComma: 'all' }, null, 2))

scrivi('package.json', JSON.stringify({
  name: 'progetto',
  private: true,
  type: 'module',
  scripts: {
    lint: 'eslint .',
    'lint:fix': 'eslint . --fix',
    format: 'prettier --write .',
    'format:check': 'prettier --check .',
    check: 'npm run lint && npm run format:check',
  },
}, null, 2))

scrivi('eslint.config.js', [
  'export default [',
  "  { ignores: ['dist/', 'coverage/'] },",
  '  {',
  "    files: ['**/*.js'],",
  "    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },",
  '    rules: {',
  "      'no-unused-vars': 'error',",
  "      'no-undef': 'error',",
  "      eqeqeq: 'error',",
  "      'prefer-const': 'error',",
  '    },',
  '  },',
  ']',
].join('\n'))

const pacchetto = JSON.parse(readFileSync(path.join(radice, 'package.json'), 'utf8'))
const prettier = JSON.parse(readFileSync(path.join(radice, '.prettierrc.json'), 'utf8'))
const { default: eslint } = await import(pathToFileURL(path.join(radice, 'eslint.config.js')).href)

console.log('script:', Object.keys(pacchetto.scripts).join(', '))
console.log('prettier:', Object.entries(prettier).map(([k, v]) => `${k}=${v}`).join(' '))
console.log('eslint: configurazioni', eslint.length, '- regole', Object.keys(eslint[1].rules).length)
console.log('editorconfig, righe:', readFileSync(path.join(radice, '.editorconfig'), 'utf8').trim().split('\n').length)
```

```uscita
script: lint, lint:fix, format, format:check, check
prettier: semi=false singleQuote=true printWidth=100 trailingComma=all
eslint: configurazioni 2 - regole 4
editorconfig, righe: 9
```

## Progetto TypeScript su Node senza compilare {#progetto-typescript-node}
tipo: ricetta
cosa: Un progetto TypeScript che Node 24 esegue direttamente, con `tsc --noEmit` per controllare i tipi, `tsconfig.json` rigoroso e test con `node:test`.
cerca: typescript tsconfig strict node strip types erasableSyntaxOnly nodenext tsc noEmit
livello: medio
uscita: varia
vedi: node.typescript-strip, ts.tsconfig-minimo, ts.tsc-progetto

### 1. L’albero delle cartelle
cosa: Nessuna cartella `dist`: Node legge i file `.ts`, `tsc` serve solo a controllare i tipi.

```text
rubrica/
├── package.json
├── tsconfig.json
├── src/
│   ├── indice.ts
│   └── rubrica.ts
└── test/
    └── rubrica.test.ts
```

### 2. Il tsconfig per Node
cosa: `nodenext` imita come Node risolve i moduli; `erasableSyntaxOnly` vieta ciò che Node non saprebbe togliere (enum, parametri di costruttore).

```json
{
  "compilerOptions": {
    "target": "ES2024",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true
  },
  "include": ["src", "test"]
}
```

### 3. Importare con l’estensione .ts
cosa: Node vuole il nome vero del file; i tipi si importano con `import type`.

```ts
import { raggruppaPerCitta, type Contatto } from './rubrica.ts'
```

### 4. Gli script
cosa: `check` per i tipi, `test` per i test, `start` per avviare: nessuna compilazione in mezzo.

```json
{
  "type": "module",
  "scripts": {
    "check": "tsc",
    "test": "node --test",
    "start": "node src/indice.ts"
  },
  "devDependencies": { "typescript": "^7.0.0", "@types/node": "^24.0.0" }
}
```

### 5. Provare il tipo, non solo il valore
cosa: Una funzione tipizzata con un’unione espressiva descrive i casi possibili; il compilatore controlla che tutti siano gestiti.

```ts
type Esito = { ok: true; citta: string } | { ok: false; motivo: string }
```

### Completo

```ts
import assert from 'node:assert/strict'
import { test } from 'node:test'

export interface Contatto {
  id: number
  nome: string
  citta: string | null
}

export function raggruppaPerCitta(contatti: Contatto[]): Map<string, string[]> {
  const gruppi = new Map<string, string[]>()
  for (const contatto of contatti) {
    const citta = contatto.citta ?? 'sconosciuta'
    gruppi.set(citta, [...(gruppi.get(citta) ?? []), contatto.nome])
  }
  return gruppi
}

const contatti: Contatto[] = [
  { id: 1, nome: 'Anna', citta: 'Roma' },
  { id: 2, nome: 'Marco', citta: 'Milano' },
  { id: 4, nome: 'Luca', citta: 'Milano' },
  { id: 5, nome: 'Sara', citta: null },
]

test('raggruppa i nomi per città', () => {
  const gruppi = raggruppaPerCitta(contatti)
  assert.deepEqual(gruppi.get('Milano'), ['Marco', 'Luca'])
  assert.deepEqual(gruppi.get('Roma'), ['Anna'])
})

test('chi non ha città finisce in «sconosciuta»', () => {
  assert.deepEqual(raggruppaPerCitta(contatti).get('sconosciuta'), ['Sara'])
})
```

## Progetto API con node:http e test {#progetto-api-node-http}
tipo: ricetta
cosa: Una piccola API JSON senza framework: un modulo crea il server, le rotte restano separate dall’avvio, e i test la chiamano su una porta libera con `fetch`.
cerca: api rest node http createServer fetch porta test json rotte server listen
livello: medio
vedi: node.server-json, node.fetch-api, js.node-test-esegui

### 1. L’albero delle cartelle
cosa: `server.js` crea il server senza avviarlo, `indice.js` lo avvia: i test possono usare il primo senza occupare una porta fissa.

```text
rubrica-api/
├── package.json
├── src/
│   ├── indice.js
│   ├── server.js
│   └── rotte.js
└── test/
    └── api.test.js
```

### 2. Creare il server senza avviarlo
cosa: Una funzione `creaServer` restituisce il server; chi la chiama decide su quale porta ascoltare.

```js
export function creaServer(contatti) {
  return http.createServer((richiesta, risposta) => gestisci(richiesta, risposta, contatti))
}
```

### 3. Rispondere sempre in JSON
cosa: Una funzione comune imposta codice e intestazione: nessuna rotta dimentica il tipo del contenuto.

```js
risposta.writeHead(codice, { 'Content-Type': 'application/json; charset=utf-8' })
risposta.end(JSON.stringify(dati))
```

### 4. Validare e limitare il corpo
cosa: Il corpo di una POST si legge a pezzi con un limite di dimensione e si valida prima di usarlo.

```js
if (dimensione > 10_000) throw new Error('corpo troppo grande')
```

### 5. Provare su una porta libera
cosa: `listen(0)` fa scegliere la porta al sistema: i test non si scontrano con altri programmi.

```js
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const { port } = server.address()
```

### Completo

```js
import http from 'node:http'

function inviaJson(risposta, codice, dati) {
  risposta.writeHead(codice, { 'Content-Type': 'application/json; charset=utf-8' })
  risposta.end(JSON.stringify(dati))
}

async function leggiCorpo(richiesta, massimo = 10_000) {
  let testo = ''
  for await (const pezzo of richiesta) {
    testo += pezzo
    if (testo.length > massimo) throw new Error('corpo troppo grande')
  }
  return JSON.parse(testo)
}

function creaServer(contatti) {
  return http.createServer(async (richiesta, risposta) => {
    const { pathname } = new URL(richiesta.url, 'http://localhost')
    const parti = pathname.split('/').filter(Boolean)
    try {
      if (richiesta.method === 'GET' && pathname === '/contatti') return inviaJson(risposta, 200, contatti)
      if (richiesta.method === 'GET' && parti[0] === 'contatti' && parti.length === 2) {
        const contatto = contatti.find((c) => c.id === Number(parti[1]))
        return contatto ? inviaJson(risposta, 200, contatto) : inviaJson(risposta, 404, { errore: 'contatto non trovato' })
      }
      if (richiesta.method === 'POST' && pathname === '/contatti') {
        const { nome } = await leggiCorpo(richiesta)
        if (typeof nome !== 'string' || !nome.trim()) return inviaJson(risposta, 400, { errore: 'nome obbligatorio' })
        const nuovo = { id: contatti.length + 1, nome: nome.trim() }
        contatti.push(nuovo)
        return inviaJson(risposta, 201, nuovo)
      }
      return inviaJson(risposta, 404, { errore: 'percorso sconosciuto' })
    } catch {
      return inviaJson(risposta, 400, { errore: 'richiesta non valida' })
    }
  })
}

const server = creaServer([{ id: 1, nome: 'Anna' }, { id: 2, nome: 'Marco' }])
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const base = `http://127.0.0.1:${server.address().port}`

async function chiama(percorso, opzioni) {
  const risposta = await fetch(base + percorso, opzioni)
  console.log(opzioni?.method ?? 'GET', percorso, risposta.status, JSON.stringify(await risposta.json()))
}

await chiama('/contatti')
await chiama('/contatti/2')
await chiama('/contatti/9')
await chiama('/contatti', { method: 'POST', body: JSON.stringify({ nome: ' Giulia ' }) })
await chiama('/contatti', { method: 'POST', body: JSON.stringify({ nome: '' }) })
await chiama('/contatti', { method: 'POST', body: 'non json' })
await chiama('/altro')
server.close()
```

```uscita
GET /contatti 200 [{"id":1,"nome":"Anna"},{"id":2,"nome":"Marco"}]
GET /contatti/2 200 {"id":2,"nome":"Marco"}
GET /contatti/9 404 {"errore":"contatto non trovato"}
POST /contatti 201 {"id":3,"nome":"Giulia"}
POST /contatti 400 {"errore":"nome obbligatorio"}
POST /contatti 400 {"errore":"richiesta non valida"}
GET /altro 404 {"errore":"percorso sconosciuto"}
```

## Progetto con Docker: Dockerfile e Compose {#progetto-docker-compose}
tipo: ricetta
cosa: Il necessario per far girare un’app Node e il suo database con un solo comando: `Dockerfile`, `.dockerignore` e `compose.yaml` con controllo di salute e volume per i dati.
cerca: docker compose Dockerfile dockerignore volume healthcheck depends_on postgres container servizi ambiente
livello: medio
prova: sintassi
vedi: npm.ci

### 1. L’albero delle cartelle
cosa: I file Docker stanno nella radice del progetto, accanto al codice.

```text
rubrica-api/
├── Dockerfile
├── .dockerignore
├── compose.yaml
├── package.json
└── src/
```

### 2. Il Dockerfile
cosa: Prima si copiano solo i file delle dipendenze, poi il codice: se il codice cambia ma le dipendenze no, Docker riusa lo strato già pronto.

```dockerfile
FROM node:24-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "src/indice.js"]
```

### 3. Escludere il superfluo
cosa: `.dockerignore` tiene fuori dall’immagine dipendenze locali, segreti e controllo versione.

```text
node_modules
.git
.env
*.log
```

### 4. Compose: app e database
cosa: Due servizi, un volume per i dati del database, e `depends_on` con `service_healthy` per avviare l’app solo quando il database risponde.

```yaml
services:
  db:
    image: postgres:18
```

### 5. Avviare e fermare
cosa: `up --build` costruisce e avvia; `down` ferma e rimuove i container, `down -v` anche il volume.

```bash
docker compose up --build
docker compose down
```

### Completo

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://rubrica:${DB_PASSWORD}@db:5432/rubrica
      NODE_ENV: production
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped

  db:
    image: postgres:18
    environment:
      POSTGRES_USER: rubrica
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: rubrica
    volumes:
      - dati-db:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U rubrica"]
      interval: 5s
      timeout: 3s
      retries: 10

volumes:
  dati-db:
```

## Configurazione per sviluppo, test e produzione {#progetto-config-ambienti}
tipo: ricetta
cosa: Una cartella `config` con i valori comuni e un file per ogni ambiente; le variabili d’ambiente hanno l’ultima parola. Un modulo li unisce e controlla i valori.
cerca: ambienti NODE_ENV config default json sviluppo produzione override merge variabili
livello: medio
vedi: node.config-riserva, node.dotenv, npm.cross-env

### 1. L’albero delle cartelle
cosa: Un file di base e uno per ambiente: contengono solo ciò che cambia.

```text
config/
├── default.json
├── test.json
├── production.json
└── indice.js
```

### 2. Le priorità
cosa: Dal meno al più forte: valori predefiniti, file dell’ambiente, variabili d’ambiente. Chi gestisce la produzione può cambiare tutto senza toccare il codice.

```text
default.json  <  <ambiente>.json  <  variabili d’ambiente
```

### 3. Unire gli oggetti in profondità
cosa: Un’unione piatta cancellerebbe gli oggetti annidati: serve una funzione che unisce anche i livelli interni.

```js
const unisci = (base, extra) =>
  Object.fromEntries(Object.entries({ ...base, ...extra }).map(([k, v]) =>
    [k, v && typeof v === 'object' && !Array.isArray(v) ? unisci(base?.[k], extra?.[k]) : v]))
```

### 4. Variabili d’ambiente
cosa: Hanno sempre tipo testo: si convertono una volta sola e solo se presenti.

```js
if (env.PORTA) configurazione.porta = Number(env.PORTA)
```

### 5. Controllare i valori
cosa: Meglio un errore all’avvio che un comportamento strano dopo: la porta dev’essere un intero valido.

```js
if (!Number.isInteger(configurazione.porta) || configurazione.porta < 0) throw new Error('porta non valida')
```

### Completo

```js
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

mkdirSync('config', { recursive: true })
writeFileSync('config/default.json', JSON.stringify({ porta: 3000, database: { host: 'localhost', nome: 'rubrica' }, log: 'info' }))
writeFileSync('config/test.json', JSON.stringify({ porta: 0, database: { nome: 'rubrica_test' }, log: 'silenzioso' }))
writeFileSync('config/production.json', JSON.stringify({ database: { host: 'db.interno' }, log: 'avvisi' }))

const unisci = (base = {}, extra = {}) =>
  Object.fromEntries(
    Object.entries({ ...base, ...extra }).map(([chiave, valore]) => [
      chiave,
      valore && typeof valore === 'object' && !Array.isArray(valore) ? unisci(base[chiave], extra[chiave]) : valore,
    ]),
  )

function leggiFile(nome) {
  try {
    return JSON.parse(readFileSync(`config/${nome}.json`, 'utf8'))
  } catch (errore) {
    if (errore.code === 'ENOENT') return {}
    throw errore
  }
}

function caricaConfigurazione(ambiente = 'development', env = {}) {
  const configurazione = unisci(leggiFile('default'), leggiFile(ambiente))
  if (env.PORTA) configurazione.porta = Number(env.PORTA)
  if (env.DB_HOST) configurazione.database.host = env.DB_HOST
  if (!Number.isInteger(configurazione.porta) || configurazione.porta < 0) throw new Error('porta non valida')
  return { ambiente, ...configurazione }
}

console.log(caricaConfigurazione('development'))
console.log(caricaConfigurazione('test'))
console.log(caricaConfigurazione('production', { PORTA: '8080', DB_HOST: 'db-esterno' }))

try {
  caricaConfigurazione('production', { PORTA: 'otto' })
} catch (errore) {
  console.log('errore:', errore.message)
}
```

```uscita
{
  ambiente: 'development',
  porta: 3000,
  database: { host: 'localhost', nome: 'rubrica' },
  log: 'info'
}
{
  ambiente: 'test',
  porta: 0,
  database: { host: 'localhost', nome: 'rubrica_test' },
  log: 'silenzioso'
}
{
  ambiente: 'production',
  porta: 8080,
  database: { host: 'db-esterno', nome: 'rubrica' },
  log: 'avvisi'
}
errore: porta non valida
```
