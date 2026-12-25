// Aree e cataloghi del Prontuario. Unica fonte di verità per l'ordine,
// i nomi, le cartelle e gli obiettivi. Solo il regista modifica questo file.
//
// catalogo: { id, titolo, sigla, lingua, obiettivo, prova, avvolgi }
//   id        → prefisso di ogni voce (`py.ordina-copia`) e nome della cartella
//   lingua    → linguaggio predefinito dei blocchi di codice
//   obiettivo → numero di voci da raggiungere (circa)
//   prova     → come si verificano per default gli esempi: esegui | compila | sintassi | doc
//   avvolgi   → per i frammenti: main | nessuno (vedi CONTRATTO §5)
//   collegati → cataloghi i cui argomenti compaiono anche nella pagina di questo catalogo
//               (es. il DOM e Node.js nella pagina di JavaScript)

import { estensioni } from './estensioni.mjs'
export const aree = [
  {
    id: 'web', n: 1, titolo: 'Web', colore: 1,
    descrizione: 'HTML, CSS, JavaScript, il DOM e le API del browser, TypeScript, Tailwind CSS, HTMX e Three.js.',
    cataloghi: [
      { id: 'html', titolo: 'HTML', sigla: 'HT', lingua: 'html', obiettivo: 350, prova: 'esegui' },
      { id: 'css', titolo: 'CSS', sigla: 'CS', lingua: 'css', obiettivo: 380, prova: 'esegui' },
      { id: 'js', titolo: 'JavaScript', sigla: 'JS', lingua: 'js', obiettivo: 720, prova: 'esegui', collegati: ['dom', 'node'] },
      { id: 'dom', titolo: 'DOM e API del browser', sigla: 'DOM', lingua: 'js', obiettivo: 620, prova: 'esegui', collegati: ['js'] },
      { id: 'ts', titolo: 'TypeScript', sigla: 'TS', lingua: 'ts', obiettivo: 480, prova: 'compila', collegati: ['dom', 'tsx'] },
      { id: 'tailwind', titolo: 'Tailwind CSS', sigla: 'Tw', lingua: 'html', obiettivo: 100, prova: 'esegui' },
      { id: 'htmx', titolo: 'HTMX', sigla: 'hx', lingua: 'html', obiettivo: 80, prova: 'esegui' },
      { id: 'threejs', titolo: 'Three.js', sigla: '3D', lingua: 'js', obiettivo: 80, prova: 'compila' },
    ],
  },
  {
    id: 'react', n: 2, titolo: 'Interfacce con React', colore: 2,
    descrizione: 'JSX, TSX, React, Next.js e React Native.',
    cataloghi: [
      { id: 'jsx', titolo: 'JSX', sigla: 'JSX', lingua: 'jsx', obiettivo: 200, prova: 'compila' },
      { id: 'tsx', titolo: 'TSX', sigla: 'TSX', lingua: 'tsx', obiettivo: 200, prova: 'compila', collegati: ['ts', 'react'] },
      { id: 'react', titolo: 'React', sigla: 'Re', lingua: 'jsx', obiettivo: 480, prova: 'compila', collegati: ['jsx', 'tsx'] },
      { id: 'next', titolo: 'Next.js', sigla: 'Nx', lingua: 'tsx', obiettivo: 380, prova: 'compila' },
      { id: 'rn', titolo: 'React Native', sigla: 'RN', lingua: 'tsx', obiettivo: 150, prova: 'compila' },
    ],
  },
  {
    id: 'desktop', n: 3, titolo: 'App desktop e interfacce', colore: 3,
    descrizione: 'Interfacce con Tkinter, QML, PySide6, PyQt6, Qt 6, GPUI, Slint, Avalonia, MAUI, WPF, Electron e altri strumenti.',
    cataloghi: [
      { id: 'electron', titolo: 'Electron', sigla: 'El', lingua: 'js', obiettivo: 260, prova: 'compila' },
      { id: 'tauri', titolo: 'Tauri', sigla: 'Ta', lingua: 'rust', obiettivo: 260, prova: 'compila' },
      { id: 'qt', collegati: ['qml'], titolo: 'Qt 6 in C++', sigla: 'Qt', lingua: 'cpp', obiettivo: 120, prova: 'esegui' },
      { id: 'pyside', collegati: ['qml'], titolo: 'PySide6', sigla: 'PyS', lingua: 'python', obiettivo: 110, prova: 'esegui' },
      { id: 'tkinter', titolo: 'Tkinter', sigla: 'Tki', lingua: 'python', obiettivo: 100, prova: 'esegui' },
      { id: 'slint', titolo: 'Slint', sigla: 'Sl', lingua: 'rust', obiettivo: 70, prova: 'compila' },
      { id: 'ftxui', titolo: 'FTXUI', sigla: 'FTX', lingua: 'cpp', obiettivo: 60, prova: 'esegui' },
    ],
  },
  {
    id: 'server', n: 4, titolo: 'Server, servizi e IA', colore: 4,
    descrizione: 'API con FastAPI, Axum, Node.js e ASP.NET Core, pagine Razor e servizi tra cui Supabase.',
    cataloghi: [
      { id: 'node', titolo: 'Node.js', sigla: 'No', lingua: 'js', obiettivo: 480, prova: 'esegui', collegati: ['js'] },
      { id: 'tokio', titolo: 'Tokio', sigla: 'Tk', lingua: 'rust', obiettivo: 110, prova: 'compila' },
      { id: 'axum', titolo: 'Axum', sigla: 'Ax', lingua: 'rust', obiettivo: 110, prova: 'compila' },
      { id: 'http', titolo: 'HTTP e REST', sigla: 'HTTP', lingua: 'http', obiettivo: 80, prova: 'doc' },
      { id: 'aspnet', collegati: ['razor','blazor'], titolo: 'ASP.NET Core', sigla: 'ASP', lingua: 'csharp', obiettivo: 130, prova: 'esegui', avvolgi: 'nessuno' },
      { id: 'supabase', titolo: 'Supabase', sigla: 'Sb', lingua: 'ts', obiettivo: 80, prova: 'compila' },
      { id: 'stripe', titolo: 'Stripe', sigla: 'St', lingua: 'ts', obiettivo: 70, prova: 'compila' },
      { id: 'resend', titolo: 'Resend', sigla: 'Rsn', lingua: 'ts', obiettivo: 40, prova: 'compila' },
      { id: 'claude', titolo: 'API di Claude', sigla: 'AI', lingua: 'ts', obiettivo: 80, prova: 'compila' },
    ],
  },
  {
    id: 'linguaggi', n: 5, titolo: 'Linguaggi', colore: 5,
    descrizione: 'C, C++, C#, Java, Rust, Python, Go e altri linguaggi.',
    cataloghi: [
      { id: 'c', titolo: 'C', sigla: 'C', lingua: 'c', obiettivo: 230, prova: 'esegui', avvolgi: 'main' },
      { id: 'cpp', collegati: ['qt','qml','cmake'], titolo: 'C++', sigla: 'C++', lingua: 'cpp', obiettivo: 320, prova: 'esegui', avvolgi: 'main' },
      { id: 'cs', collegati: ['aspnet','avalonia','maui','blazor','razor','wpf','efcore','winui'], titolo: 'C#', sigla: 'C#', lingua: 'csharp', obiettivo: 280, prova: 'esegui', avvolgi: 'nessuno' },
      { id: 'java', titolo: 'Java', sigla: 'Jv', lingua: 'java', obiettivo: 280, prova: 'esegui', avvolgi: 'main' },
      { id: 'rust', collegati: ['axum','tokio','gpui','slint','egui','iced'], titolo: 'Rust', sigla: 'Rs', lingua: 'rust', obiettivo: 330, prova: 'esegui', avvolgi: 'main' },
      { id: 'py', titolo: 'Python', sigla: 'Py', lingua: 'python', obiettivo: 750, prova: 'esegui', collegati: ['numpy', 'pandas', 'tkinter', 'pyside','pyqt','qml','fastapi','sqlite','django','flask'] },
      { id: 'go', titolo: 'Go', sigla: 'Go', lingua: 'go', obiettivo: 150, prova: 'esegui', avvolgi: 'main' },
      { id: 'kotlin', titolo: 'Kotlin', sigla: 'Kt', lingua: 'kotlin', obiettivo: 45, prova: 'doc' },
      { id: 'swift', titolo: 'Swift', sigla: 'Sw', lingua: 'swift', obiettivo: 45, prova: 'doc' },
      { id: 'php', titolo: 'PHP', sigla: 'PHP', lingua: 'php', obiettivo: 45, prova: 'doc' },
      { id: 'dart', titolo: 'Dart', sigla: 'Da', lingua: 'dart', obiettivo: 45, prova: 'doc' },
    ],
  },
  {
    id: 'database', n: 6, titolo: 'Database', colore: 6,
    descrizione: 'SQL, SQLite, MySQL, PostgreSQL, SQL Server, Redis, MongoDB, altri NoSQL e database dal codice.',
    cataloghi: [
      { id: 'sql', titolo: 'SQL', sigla: 'SQL', lingua: 'sql', obiettivo: 260, prova: 'esegui' },
      { id: 'sqlite', titolo: 'SQLite', sigla: 'SL', lingua: 'sql', obiettivo: 120, prova: 'esegui' },
      { id: 'mysql', titolo: 'MySQL e MariaDB', sigla: 'My', lingua: 'sql', obiettivo: 120, prova: 'esegui' },
      { id: 'pg', titolo: 'PostgreSQL', sigla: 'PG', lingua: 'sql', obiettivo: 200, prova: 'esegui' },
      { id: 'redis', titolo: 'Redis', sigla: 'Rd', lingua: 'redis', obiettivo: 120, prova: 'doc' },
      { id: 'mongo', titolo: 'MongoDB', sigla: 'Mg', lingua: 'mongo', obiettivo: 160, prova: 'sintassi' },
      { id: 'nosql', titolo: 'Altri NoSQL', sigla: 'NoS', lingua: 'js', obiettivo: 90, prova: 'doc' },
      { id: 'dbcodice', titolo: 'Database dal codice', sigla: 'DB', lingua: 'js', obiettivo: 450, prova: 'esegui' },
    ],
  },
  {
    id: 'terminale', n: 7, titolo: 'Terminale', colore: 7,
    descrizione: 'Bash, PowerShell, il Prompt dei comandi e Git.',
    cataloghi: [
      { id: 'bash', titolo: 'Bash', sigla: 'Sh', lingua: 'bash', obiettivo: 200, prova: 'sintassi' },
      { id: 'ps', titolo: 'PowerShell', sigla: 'PS', lingua: 'powershell', obiettivo: 200, prova: 'sintassi' },
      { id: 'cmd', titolo: 'Prompt dei comandi', sigla: 'cmd', lingua: 'cmd', obiettivo: 60, prova: 'doc' },
      { id: 'git', titolo: 'Git', sigla: 'Git', lingua: 'bash', obiettivo: 160, prova: 'esegui' },
    ],
  },
  {
    id: 'build', n: 8, titolo: 'Build, pacchetti e formati', colore: 8,
    descrizione: 'CMake, compilatori, gestori di pacchetti, JSON e gli altri formati dei dati, espressioni regolari, Docker.',
    cataloghi: [
      { id: 'cmake', titolo: 'CMake', sigla: 'CM', lingua: 'cmake', obiettivo: 120, prova: 'esegui' },
      { id: 'make', titolo: 'Make e Ninja', sigla: 'Mk', lingua: 'make', obiettivo: 40, prova: 'doc' },
      { id: 'compilatori', titolo: 'Compilatori', sigla: 'cc', lingua: 'bash', obiettivo: 60, prova: 'doc' },
      { id: 'npm', titolo: 'npm e Vite', sigla: 'npm', lingua: 'bash', obiettivo: 90, prova: 'doc' },
      { id: 'cargo', titolo: 'Cargo', sigla: 'Cg', lingua: 'bash', obiettivo: 70, prova: 'doc' },
      { id: 'dotnet', titolo: 'dotnet', sigla: '.N', lingua: 'bash', obiettivo: 60, prova: 'doc' },
      { id: 'maven', titolo: 'Maven e Gradle', sigla: 'Mv', lingua: 'bash', obiettivo: 60, prova: 'doc' },
      { id: 'json', titolo: 'JSON', sigla: '{}', lingua: 'json', obiettivo: 80, prova: 'sintassi' },
      { id: 'formati', titolo: 'YAML, TOML, XML e INI', sigla: 'YML', lingua: 'yaml', obiettivo: 60, prova: 'sintassi' },
      { id: 'regex', titolo: 'Espressioni regolari', sigla: '.*', lingua: 'js', obiettivo: 90, prova: 'esegui' },
      { id: 'docker', titolo: 'Docker', sigla: 'Dk', lingua: 'bash', obiettivo: 40, prova: 'doc' },
    ],
  },
  {
    id: 'algoritmi', n: 9, titolo: 'Algoritmi e ricette', colore: 9,
    descrizione: 'Strutture dati, algoritmi classici e ricette pratiche passo per passo.',
    cataloghi: [
      { id: 'strutture', titolo: 'Strutture dati', sigla: 'SD', lingua: 'js', obiettivo: 120, prova: 'esegui' },
      { id: 'algoritmi', titolo: 'Algoritmi', sigla: 'Alg', lingua: 'js', obiettivo: 150, prova: 'esegui' },
      { id: 'ricette', titolo: 'Ricette pratiche', sigla: 'Ric', lingua: 'js', obiettivo: 120, prova: 'esegui' },
    ],
  },
  {
    id: 'documenti', n: 10, titolo: 'File e documenti', colore: 10,
    descrizione: 'Aprire, creare e modificare PDF, fogli Excel e CSV, documenti Word e PowerPoint, XML, immagini, archivi ZIP, Markdown e altri formati, da JavaScript, Python, C#, Java, Rust e Go.',
    cataloghi: [
      { id: 'pdf', titolo: 'PDF', sigla: 'PDF', lingua: 'python', obiettivo: 160, prova: 'esegui' },
      { id: 'excel', titolo: 'Excel, CSV e fogli di calcolo', sigla: 'XLS', lingua: 'python', obiettivo: 200, prova: 'esegui' },
      { id: 'office', titolo: 'Word e PowerPoint', sigla: 'DOC', lingua: 'python', obiettivo: 130, prova: 'esegui' },
      { id: 'xml', titolo: 'XML dal codice', sigla: 'XML', lingua: 'python', obiettivo: 150, prova: 'esegui' },
      { id: 'immagini', titolo: 'Immagini', sigla: 'IMG', lingua: 'python', obiettivo: 100, prova: 'esegui' },
      { id: 'archivi', titolo: 'Archivi e compressione', sigla: 'ZIP', lingua: 'python', obiettivo: 80, prova: 'esegui' },
      { id: 'md', titolo: 'Markdown, HTML e altri formati', sigla: 'MD', lingua: 'python', obiettivo: 110, prova: 'esegui' },
    ],
  },
  {
    id: 'ia', n: 11, titolo: 'Dati e IA', colore: 11,
    descrizione: 'Calcolo numerico con NumPy, tabelle di dati con pandas e reti neurali con PyTorch.',
    cataloghi: [
      { id: 'numpy', titolo: 'NumPy', sigla: 'NP', lingua: 'python', obiettivo: 170, prova: 'esegui' },
      { id: 'pandas', titolo: 'pandas', sigla: 'pd', lingua: 'python', obiettivo: 190, prova: 'esegui' },
      { id: 'pytorch', titolo: 'PyTorch', sigla: 'PT', lingua: 'python', obiettivo: 260, prova: 'esegui', collegati: ['numpy'] },
    ],
  },
  {"id":"giochi","titolo":"Videogiochi","n":12,"colore":1,"descrizione":"Scene, animazioni, collisioni e interazione nei motori di gioco.","cataloghi":[]},
  {"id":"grafica","titolo":"Grafica 2D e 3D","n":13,"colore":2,"descrizione":"Forme vettoriali, canvas e geometria nelle scene 3D.","cataloghi":[]},
  {"id":"media","titolo":"Audio e video","n":14,"colore":3,"descrizione":"Campioni, durate, formati e conversione dei colori.","cataloghi":[]},
  {"id":"automazione","titolo":"Automazione","n":15,"colore":4,"descrizione":"Prove su pagine e controlli del browser.","cataloghi":[]},
  {"id":"reti","titolo":"Reti e messaggi","n":16,"colore":5,"descrizione":"Connessioni locali, chiamate tra processi e argomenti MQTT.","cataloghi":[]},
  {"id":"cloud","titolo":"Cloud","n":17,"colore":6,"descrizione":"Archiviazione di oggetti e gestione delle risposte dei servizi.","cataloghi":[]},
  {"id":"devops","titolo":"DevOps","n":18,"colore":7,"descrizione":"Configurazione, controlli locali e distribuzione dei servizi.","cataloghi":[]},
  {"id":"embedded","titolo":"Sistemi embedded","n":19,"colore":8,"descrizione":"Ingressi, uscite e temporizzazione sulle schede.","cataloghi":[]},
]

for (const {area, ...catalogo} of estensioni) aree.find(a=>a.id===area).cataloghi.push(catalogo)

// Cartella di un catalogo dentro contenuti/: `5-linguaggi/py`.
export const cartella = (area, cat) => `${area.n}-${area.id}/${cat.id}`

export const tuttiICataloghi = () => aree.flatMap((a) => a.cataloghi.map((c) => ({ ...c, area: a.id, avvolgi: c.avvolgi ?? 'nessuno' })))
