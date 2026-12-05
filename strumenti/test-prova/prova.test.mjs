// Collaudo di strumenti/prova.mjs e degli adattatori.
// Uso (dalla cartella del libro): node --test strumenti/test-prova/
//
// 1. Funzioni pure degli adattatori (avvolgimenti, divisione SQL, normalizzazione…).
// 2. Giro completo su strumenti/test-prova/contenuti/: per ogni adattatore c’è almeno un esempio
//    che deve passare (id che finisce in `-ok`) e uno che deve fallire (`-ko`); più un algoritmo
//    con una variante discorde. Gli esiti vanno in una cartella temporanea, mai in verifiche/.
//    Ci sono anche i cataloghi dei framework (tailwind, htmx, threejs, qt, pyside, tkinter,
//    slint, ftxui, aspnet, claude, stripe): regole in _lavoro/PROVE-FRAMEWORK.md.
// 3. Secondo giro: tutto ciò che è passato deve essere saltato grazie alla cache.
import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { prova } from '../prova.mjs'
import { avvolgiC } from '../adattatori/c.mjs'
import { normalizza, separaDichiarazioni } from '../adattatori/comune.mjs'
import { separa } from '../adattatori/csharp.mjs'
import { dichiarazioniCss } from '../adattatori/browser.mjs'
import { avvolgiGo } from '../adattatori/go.mjs'
import { scegli } from '../adattatori/indice.mjs'
import { avvolgiJava } from '../adattatori/java.mjs'
import { senzaComandiShell } from '../adattatori/mongo.mjs'
import { avvolgiRust } from '../adattatori/rust.mjs'
import { dividiSql, mostra } from '../adattatori/sql.mjs'
import { filePrepara } from '../adattatori/comune.mjs'
import { avvolgiQt, erroriPerEsempio } from '../adattatori/qt.mjs'
import { iniettaProva } from '../adattatori/slint.mjs'
import { risposta } from '../adattatori/htmx.mjs'
import { classiDefinite, classiUsate } from '../adattatori/tailwind.mjs'
import { modiGui } from '../adattatori/python.mjs'
import { componiPagina } from '../adattatori/browser.mjs'

const qui = dirname(fileURLToPath(import.meta.url))
const el = (x) => ({ chiave: 'x.y', catalogo: 'x', prova: 'esegui', prepara: [], testo: '', ...x })

describe('funzioni degli adattatori', () => {
  test('dividiSql: stringhe, commenti, trigger, $$ e DELIMITER', () => {
    assert.deepEqual(dividiSql("SELECT 'a;b'; -- commento; \nSELECT 2;"), ["SELECT 'a;b';", '-- commento; \nSELECT 2;'])
    assert.equal(dividiSql('CREATE TRIGGER t AFTER INSERT ON x BEGIN INSERT INTO y VALUES (1); END;\nSELECT 1;').length, 2)
    assert.equal(dividiSql("DO $$ BEGIN RAISE NOTICE 'x;y'; END $$;\nSELECT 1;").length, 2)
    assert.deepEqual(dividiSql('DELIMITER //\nCREATE PROCEDURE p() BEGIN SELECT 1; END //\nDELIMITER ;\nCALL p();'), ['CREATE PROCEDURE p() BEGIN SELECT 1; END', 'CALL p();'])
  })
  test('mostra: colonne allineate, NULL, risultato vuoto', () => {
    assert.equal(mostra(['nome', 'citta'], [['Anna', 'Roma'], ['Davide', null]]), 'nome   | citta\nAnna   | Roma\nDavide | NULL')
    assert.equal(mostra(['nome'], []), 'nome\n(nessuna riga)')
  })
  test('avvolgiC: #include in cima, #line verso voce.c', () => {
    const c = avvolgiC('#include <stdio.h>\nint x = 1;\nprintf("%d", x);')
    assert.match(c, /^#line 1 "voce.c"\n#include <stdio.h>\nint main\(void\) \{\n#line 2 "voce.c"\nint x = 1;/)
    assert.match(c, /return 0;\n\}$/)
    assert.doesNotMatch(avvolgiC('int main(void) { return 0; }'), /int main\(void\) \{\n#line/)
  })
  test('avvolgiJava: record annidato statico dopo main, numeri di riga', () => {
    const { codice, mappa } = avvolgiJava('import java.util.List;\nrecord P(int x) {}\nSystem.out.println(new P(1));')
    assert.match(codice, /^import java.util.List;\npublic class Voce \{/)
    assert.match(codice, /static record P\(int x\) \{\}/)
    assert.equal(mappa[codice.split('\n').findIndex((r) => r.includes('println'))], 3)
  })
  test('avvolgiGo: func e type fuori da main, //line', () => {
    const g = avvolgiGo('import "fmt"\n\ntype T struct{}\nfunc (T) F() {}\nfmt.Println(1)')
    assert.match(g, /^package main/)
    assert.match(g, /func main\(\) \{\n[\s\S]*\/\/line voce.go:5\nfmt.Println\(1\)\n\}/)
    assert.match(g, /\}\n\/\/line voce.go:3\ntype T struct\{\}\n\/\/line voce.go:4\nfunc \(T\) F\(\) \{\}$/)
  })
  test('avvolgiRust: use in cima, ? → Result, .await → tokio::main', () => {
    const a = avvolgiRust('use std::fs;\nlet n: i32 = "1".parse()?;\nprintln!("{n}")').codice
    assert.match(a, /^use std::fs;\nfn main\(\) -> Result<\(\), Box<dyn std::error::Error>> \{/)
    assert.match(a, /println!\("\{n\}"\)\n;\nOk\(\(\)\)\n\}$/)
    assert.match(avvolgiRust('let x = f().await;').codice, /#\[tokio::main\]\nasync fn main\(\)/)
  })
  test('separaDichiarazioni: blocchi su più righe', () => {
    const { dichiarazioni, istruzioni } = separaDichiarazioni('class A {\n  int x;\n}\nint y = 1;\nrecord B(\n  int z\n) {}', /^\s*(class|record)\s/)
    assert.deepEqual(dichiarazioni, [[0, 1, 2], [4, 5, 6]])
    assert.deepEqual(istruzioni, [3])
  })
  test('normalizza: CRLF, spazi finali, percorsi temporanei', () => {
    const dir = join(tmpdir(), 'prontuario-prove', 'giro-1', '0001-x')
    assert.equal(normalizza(`a  \r\nfile ${dir}\\voce.py\r\n/tmp/prontuario-prove/giro-1/0001-x/z\n\n`, [dir]), 'a\nfile <tmp>\\voce.py\n<tmp>/z')
  })
  test('csharp separa: diagnostica e uscita del programma', () => {
    const s = separa('C:\\t\\voce.cs(2,5): warning CS0219: La variabile\nCiao\n')
    assert.deepEqual(s.avvisi, ['voce.cs(2,5): warning CS0219: La variabile'])
    assert.equal(s.programma, 'Ciao\n')
  })
  test('dichiarazioniCss: annidamento, @media sì, @font-face no', () => {
    const d = dichiarazioniCss('.a { color: red; &:hover { gap: 1px } }\n@media (width > 1px) { .b { padding: 0 } }\n@font-face { src: url(x.woff2) }')
    assert.deepEqual(d.map((x) => x.proprieta), ['color', 'gap', 'padding'])
  })
  test('mongo: comandi della shell commentati', () => {
    assert.equal(senzaComandiShell('use rubrica\ndb.x.find()'), '// use rubrica\ndb.x.find()')
  })
  test('filePrepara: nome dalla prima riga o predefinito', () => {
    assert.deepEqual(filePrepara({ lingua: 'json', testo: 'file: dati/contatti.json\n[]' }), { nome: 'dati/contatti.json', testo: '[]' })
    assert.equal(filePrepara({ lingua: 'cpp', testo: 'int main() {}' }).nome, 'main.cpp')
  })
  test('scegli: lingua e catalogo', () => {
    assert.equal(scegli(el({ lingua: 'js', catalogo: 'js', testo: 'console.log(1)' })), 'js')
    assert.equal(scegli(el({ lingua: 'js', catalogo: 'js', testo: 'document.title = 1' })), 'browser')
    assert.equal(scegli(el({ lingua: 'js', catalogo: 'js', testo: '// legge il document\nconsole.log(1)' })), 'js')
    assert.equal(scegli(el({ lingua: 'js', catalogo: 'electron', testo: 'x' })), 'tipi')
    assert.equal(scegli(el({ lingua: 'bash', catalogo: 'git' })), 'git')
    assert.equal(scegli(el({ lingua: 'redis' })), null)
  })
  test('scegli: cataloghi dei framework', () => {
    assert.equal(scegli(el({ lingua: 'html', catalogo: 'tailwind' })), 'tailwind')
    assert.equal(scegli(el({ lingua: 'css', catalogo: 'tailwind' })), 'tailwind')
    assert.equal(scegli(el({ lingua: 'js', catalogo: 'htmx', testo: 'htmx.ajax()' })), 'htmx')
    assert.equal(scegli(el({ lingua: 'html', catalogo: 'html' })), 'browser')
    assert.equal(scegli(el({ lingua: 'cpp', catalogo: 'qt' })), 'qt')
    assert.equal(scegli(el({ lingua: 'cpp', catalogo: 'ftxui' })), 'ftxui')
    assert.equal(scegli(el({ lingua: 'cpp', catalogo: 'cpp' })), 'cpp')
    assert.equal(scegli(el({ lingua: 'rust', catalogo: 'slint' })), 'slint')
    assert.equal(scegli(el({ lingua: 'js', catalogo: 'threejs', prova: 'compila' })), 'tipi')
    assert.equal(scegli(el({ lingua: 'js', catalogo: 'threejs', testo: 'document.body.append(x)' })), 'browser')
  })
  test('avvolgiQt: frammento con funzione fuori da main, app, main.moc', () => {
    const q = avvolgiQt('#include <QDebug>\nint doppio(int x) {\n  return 2 * x;\n}\nqDebug() << doppio(2);')
    assert.match(q, /^#line 1 "voce.cpp"\n#include <QDebug>\n#include <QtWidgets>\n#line 2 "voce.cpp"\nint doppio\(int x\) \{/)
    assert.match(q, /QApplication app\(argc, argv\);\n#line 5 "voce.cpp"\nqDebug\(\) << doppio\(2\);\nreturn 0;\n\}$/)
    assert.match(avvolgiQt('class A : public QObject {\n  Q_OBJECT\n};\nint main() {}'), /#include "main.moc"$/)
    assert.doesNotMatch(avvolgiQt('int main() {}\n#include "main.moc"'), /main\.moc"\n#include "main\.moc/)
  })
  test('erroriPerEsempio: blocchi FAILED di ninja', () => {
    const m = erroriPerEsempio('[3/9] Building\nFAILED: CMakeFiles/e0002.dir/e0002/main.cpp.obj\nC:\\Qt\\Tools\\mingw1310_64\\bin\\g++.exe -c x\nvoce.cpp:7:5: error: \'x\' was not declared\n[4/9] Linking\nninja: build stopped')
    assert.deepEqual([...m.keys()], ['e0002'])
    assert.match(m.get('e0002'), /^voce.cpp:7:5: error/)
  })
  test('iniettaProva (slint): stessa riga di fn main', () => {
    const c = 'slint::slint! {}\nfn main() -> Result<(), slint::PlatformError> {\n    Ok(())\n}'
    const n = iniettaProva(c)
    assert.equal(n.split('\n').length, 4)
    assert.equal(n.split('\n')[1], 'fn main() -> Result<(), slint::PlatformError> { prove_slint::prova();')
  })
  test('htmx: risposta del server finto da un blocco prepara', () => {
    const r = risposta({ lingua: 'html', testo: '<!-- file: POST /contatti -->\nHX-Trigger: salvato\nStato: 201\n<p>ok</p>' })
    assert.deepEqual(r, { metodo: 'POST', percorso: '/contatti', stato: 201, intestazioni: { 'hx-trigger': 'salvato' }, tipo: 'text/html; charset=utf-8', corpo: '<p>ok</p>' })
    assert.equal(risposta({ lingua: 'json', testo: 'file: dati.json\n[]' }).percorso, '/dati.json')
    assert.equal(risposta({ lingua: 'html', testo: '<p>pagina</p>' }), null)
  })
  test('tailwind: classi usate e classi definite nel CSS', () => {
    assert.deepEqual(classiUsate('<p class="p-4 text-[#fff]">\n<b data-class="x" class=\'font-bold\'>', "el.classList.add('hidden')").map((c) => `${c.classe}@${c.riga}`), ['p-4@1', 'text-[#fff]@1', 'font-bold@2', 'hidden@0'])
    assert.deepEqual([...classiDefinite('.scheda, .btn:hover { margin: .5rem; background: url(a.png) }')], ['scheda', 'btn'])
  })
  test('python: preludio per tkinter e PySide6', () => {
    assert.equal(modiGui(el({ testo: 'import tkinter as tk' })), 'tk')
    assert.equal(modiGui(el({ testo: 'from PySide6.QtWidgets import QApplication' })), 'qt')
    assert.equal(modiGui(el({ testo: 'print(1)' })), '')
  })
  test('browser: mappa di import solo per chi importa three', () => {
    assert.match(componiPagina(el({ lingua: 'js', testo: "import * as THREE from 'three'" })).html, /type="importmap"/)
    assert.doesNotMatch(componiPagina(el({ lingua: 'js', testo: 'console.log(1)' })).html, /importmap/)
  })
})

describe('giro completo sulle voci di prova', () => {
  const esiti = mkdtempSync(join(tmpdir(), 'prontuario-test-esiti-'))
  const radice = join(qui, 'contenuti')
  after(() => rmSync(esiti, { recursive: true, force: true }))
  let primo

  test('ogni adattatore: gli -ok passano, i -ko falliscono', { timeout: 15 * 60_000 }, async () => {
    primo = await prova({ tutti: true, radice, esiti, scrivi: () => {} })
    const tutti = Object.assign({}, ...readdirSync(esiti).map((f) => JSON.parse(readFileSync(join(esiti, f), 'utf8'))))
    const sbagliati = []
    for (const [chiave, e] of Object.entries(tutti)) {
      const deveFallire = /-ko($|@)/.test(chiave) || chiave === 'algoritmi.t-discordi@go'
      if ((e.stato === 'fallito') !== deveFallire) sbagliati.push(`${chiave}: ${e.stato} ${e.errore ?? ''}`)
      assert.ok(e.impronta && e.adattatore && e.strumento && e.quando, `${chiave}: campi mancanti`)
    }
    assert.deepEqual(sbagliati, [])
    // tutti gli adattatori sono stati usati
    const usati = new Set(Object.values(tutti).map((e) => e.adattatore.split('/')[0]))
    for (const a of ['python', 'js', 'tipi', 'browser', 'c', 'cpp', 'csharp', 'java', 'go', 'rust', 'sql', 'bash', 'git', 'powershell', 'cmd', 'cmake', 'dati', 'mongo', 'tailwind', 'htmx', 'qt', 'ftxui', 'slint'])
      assert.ok(usati.has(a), `adattatore ${a} mai usato`)
    assert.ok(Object.keys(tutti).length >= 70)
    assert.equal(primo.senza.length, 0)
  })

  test('secondo giro: tutto ciò che è passato resta in cache', { timeout: 10 * 60_000 }, async () => {
    const secondo = await prova({ tutti: true, radice, esiti, scrivi: () => {} })
    for (const [chiave, r] of secondo.risultati) {
      if (r.esito.stato === 'fallito') continue
      assert.equal(r.cache, true, `${chiave} non è stato preso dalla cache`)
    }
    assert.equal(secondo.falliti.length, primo.falliti.length)
  })
})
