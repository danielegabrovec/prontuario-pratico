// FTXUI (catalogo ftxui): come cpp.mjs — `g++ -std=c++23 -Wall -Wextra` di MSYS2 UCRT64, frammenti
// avvolti in `int main() { … }` — più `-lftxui-component -lftxui-dom -lftxui-screen` (FTXUI del
// pacchetto mingw-w64-ucrt-x86_64-ftxui: intestazioni in ucrt64/include/ftxui, DLL in ucrt64/bin).
//   esegui  → l’esempio disegna su uno Screen e stampa screen.ToString() (o screen.Print()):
//             l’uscita è quel testo, senza colori né codici di controllo (normalizza li toglie).
//             ToString() separa le righe con \r\n e std::cout in modo testo aggiunge un altro \r:
//             le sequenze \r+\n diventano un solo a capo.
//   compila → le interfacce interattive (ScreenInteractive::Loop, App): aspetterebbero i tasti.
import { existsSync, readdirSync } from 'node:fs'
import { adattatoreC } from './c.mjs'

const PACMAN = 'C:\\msys64\\var\\lib\\pacman\\local'
function versioneFtxui() {
  try {
    const d = existsSync(PACMAN) ? readdirSync(PACMAN).find((n) => /^mingw-w64-ucrt-x86_64-ftxui-/.test(n)) : null
    return `FTXUI ${d ? d.replace(/^mingw-w64-ucrt-x86_64-ftxui-/, '').replace(/-\d+$/, '') : '?'}`
  } catch { return 'FTXUI ?' }
}

export default adattatoreC({
  nome: 'ftxui', compilatore: 'g++', standard: 'c++23', estensione: 'cpp', cpp: true,
  librerie: ['-lftxui-component', '-lftxui-dom', '-lftxui-screen'],
  versione: '1',
  extra: versioneFtxui,
  pulisci: (s) => s.replace(/\r+\n/g, '\n'),
})
