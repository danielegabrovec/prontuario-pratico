// Evidenziatore: nessun linguaggio perde testo, e i pezzi tipici prendono il colore giusto.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { coloraHtml, linguaDi, lingueNote, nomeLingua, pezzi, pulito } from '../colora.js'

const ESEMPI = {
  python: ['# commento\ndef saluta(nome):\n    return f"Ciao, {nome}!"  # fine\nprint(saluta(\'Anna\'), 42, None)', [['key', 'def'], ['com', '# commento'], ['str', 'f"Ciao, {nome}!"'], ['num', '42'], ['num', 'None'], ['fun', 'print']]],
  c: ['#include <stdio.h>\nint main(void) {\n  printf("%d\\n", 42); /* fine */\n  return 0;\n}', [['key', '#include'], ['str', '<stdio.h>'], ['key', 'int'], ['str', '"%d\\n"'], ['com', '/* fine */'], ['fun', 'printf']]],
  cpp: ['#include <vector>\nstd::vector<int> v{1, 2};\nauto x = R"(grezza)"; // c', [['str', '<vector>'], ['tag', 'vector'], ['key', 'auto'], ['str', 'R"(grezza)"'], ['com', '// c']]],
  csharp: ['var nome = $"Ciao {x}";\nforeach (var r in File.ReadLines("a.txt")) Console.WriteLine(r);', [['key', 'var'], ['str', '$"Ciao {x}"'], ['key', 'foreach'], ['fun', 'WriteLine'], ['comp', 'Console']]],
  java: ['@Override\npublic String toString() { return "x" + 1; }', [['tag', '@Override'], ['key', 'public'], ['str', '"x"'], ['num', '1']]],
  go: ['import "fmt"\nfunc main() {\n\tfmt.Println(`grezza`, nil)\n}', [['key', 'func'], ['str', '`grezza`'], ['num', 'nil'], ['fun', 'Println']]],
  rust: ["fn main() {\n    let c = 'a';\n    let s: &'static str = \"x\";\n    println!(\"{c}\");\n}", [['key', 'fn'], ['str', "'a'"], ['tag', "'static"], ['fun', 'println'], ['tag', 'str']]],
  kotlin: ['fun main() { val x = "k"; println(x) }', [['key', 'fun'], ['key', 'val'], ['str', '"k"']]],
  swift: ['let nome: String = "Anna"\nguard nome.isEmpty else { return }', [['key', 'let'], ['key', 'guard'], ['str', '"Anna"']]],
  php: ['<?php\n$nome = "Anna"; // c\necho strtoupper($nome);', [['key', '<?php'], ['var', '$nome'], ['key', 'echo'], ['fun', 'strtoupper']]],
  dart: ["void main() {\n  final nome = 'Anna';\n  print(nome);\n}", [['key', 'void'], ['key', 'final'], ['str', "'Anna'"], ['fun', 'print']]],
  bash: ['# conta\nfor f in *.txt; do\n  wc -l "$f" --total=never\ndone | sort', [['com', '# conta'], ['key', 'for'], ['fun', 'wc'], ['att', '-l'], ['str', '"$f"'], ['fun', 'sort']]],
  powershell: ['Get-ChildItem -Recurse | Where-Object { $_.Length -gt 0 } # c', [['fun', 'Get-ChildItem'], ['att', '-Recurse'], ['var', '$_'], ['key', '-gt'], ['com', '# c']]],
  cmd: ['@echo off\nREM commento\nset NOME=Anna\necho %NOME% /?', [['key', 'echo'], ['com', 'REM commento'], ['key', 'set'], ['var', '%NOME%']]],
  sql: ["SELECT nome, COUNT(*) FROM contatti -- c\nWHERE citta = 'Roma' AND id > 2;", [['key', 'SELECT'], ['fun', 'COUNT'], ['com', '-- c'], ['str', "'Roma'"], ['num', '2']]],
  json: ['{ "nome": "Anna", "eta": 34, "ok": true, "x": null }', [['prop', '"nome"'], ['str', '"Anna"'], ['num', '34'], ['num', 'true']]],
  yaml: ['# rubrica\ncontatti:\n  - nome: Anna\n    preferito: true', [['com', '# rubrica'], ['prop', 'contatti'], ['prop', 'nome'], ['num', 'true']]],
  toml: ['[rubrica]\nnome = "Casa" # c\nversione = 2', [['tag', '[rubrica]'], ['prop', 'nome'], ['str', '"Casa"'], ['num', '2'], ['com', '# c']]],
  xml: ['<?xml version="1.0"?>\n<!-- c -->\n<rubrica id="1">Anna</rubrica>', [['key', '<?xml version="1.0"?>'], ['com', '<!-- c -->'], ['tag', '<rubrica'], ['att', 'id'], ['str', '"1"']]],
  ini: ['; commento\n[server]\nporta = 8080', [['com', '; commento'], ['tag', '[server]'], ['prop', 'porta'], ['num', '8080']]],
  cmake: ['cmake_minimum_required(VERSION 4.0)\nadd_executable(app ${SORGENTI}) # c', [['fun', 'cmake_minimum_required'], ['key', 'VERSION'], ['var', '${SORGENTI}'], ['com', '# c']]],
  make: ['CC = gcc\napp: main.o\n\t$(CC) -o $@ $^\n.PHONY: pulisci', [['prop', 'CC'], ['tag', 'app'], ['var', '$(CC)'], ['var', '$@']]],
  dockerfile: ['# immagine\nFROM node:24 AS base\nRUN npm ci --omit=dev\nENV PORTA=3000', [['com', '# immagine'], ['key', 'FROM'], ['key', 'RUN'], ['att', '--omit=dev'], ['key', 'ENV']]],
  http: ['POST /api/contatti HTTP/1.1\nContent-Type: application/json\n\n{"nome": "Anna"}', [['key', 'POST'], ['key', 'HTTP/1.1'], ['prop', 'Content-Type'], ['prop', '"nome"'], ['str', '"Anna"']]],
  redis: ['# c\nSET utente:1 "Anna"\nEXPIRE utente:1 60', [['com', '# c'], ['key', 'SET'], ['str', '"Anna"'], ['key', 'EXPIRE'], ['num', '60']]],
  mongo: ['db.contatti.find({ eta: { $gt: 30 } }).sort({ nome: 1 })', [['key', '$gt'], ['num', '30'], ['fun', 'find']]],
  cypher: ['MATCH (p:Persona)-[:CONOSCE]->(q) WHERE p.nome = $nome RETURN q // c', [['key', 'MATCH'], ['tag', ':Persona'], ['tag', ':CONOSCE'], ['var', '$nome'], ['com', '// c']]],
  css: ['.contenitore {\n  display: grid; /* c */\n  gap: 16px;\n  color: #2c6285;\n}', [['comp', '.contenitore'], ['prop', 'display'], ['com', '/* c */'], ['num', '16px'], ['num', '#2c6285']]],
  html: ['<!doctype html>\n<p class="nota">Ciao</p><!-- c -->', [['key', '<!doctype html>'], ['tag', '<p'], ['att', 'class'], ['str', '"nota"'], ['com', '<!-- c -->']]],
  js: ["const nome = 'Anna' // c\nconsole.log(`Ciao, ${nome}`, 42)", [['key', 'const'], ['str', "'Anna'"], ['com', '// c'], ['num', '42'], ['fun', 'log']]],
  ts: ['type Contatto = { nome: string }\nconst c: Contatto = { nome: "Anna" }', [['key', 'type'], ['tag', 'string'], ['str', '"Anna"']]],
  jsx: ['export default function App() { return <Scheda nome="Anna" /> }', [['key', 'export'], ['comp', 'Scheda'], ['att', 'nome']]],
}

test('ogni linguaggio ammesso dal contratto ha un lettore e non perde testo', () => {
  const ammessi = 'js ts jsx tsx html css python c cpp csharp java go rust kotlin swift php dart sql bash powershell cmd json yaml toml xml ini cmake make dockerfile http redis mongo cypher text'.split(' ')
  for (const l of ammessi) assert.ok(l === 'text' || lingueNote().includes(l), `manca ${l}`)
  for (const [l, [codice]] of Object.entries(ESEMPI)) {
    assert.equal(pezzi(codice, l).map((p) => p.v).join(''), codice, `${l}: il testo non torna uguale`)
  }
})

test('i pezzi tipici prendono il colore giusto', () => {
  for (const [l, [codice, attesi]] of Object.entries(ESEMPI)) {
    const p = pezzi(codice, l)
    for (const [t, v] of attesi) assert.ok(p.some((x) => x.t === t && x.v === v), `${l}: «${v}» dovrebbe essere ${t}, trovato ${JSON.stringify(p.filter((x) => x.v.includes(v.slice(0, 3))).map((x) => [x.t, x.v]))}`)
  }
})

test('tutti gli esempi dei dati di prova si colorano senza perdere testo', () => {
  const dati = JSON.parse(readFileSync(new URL('../prova/esempio.json', import.meta.url), 'utf8'))
  let n = 0
  for (const v of dati.voci) {
    for (const k of [v.k, v.cm, ...(v.p ?? []), ...(v.va ?? []), ...(v.ps ?? []).map((x) => x.k)].filter(Boolean)) {
      assert.equal(pezzi(k.t, k.l).map((p) => p.v).join(''), k.t, `${v.id} (${k.l})`)
      n++
    }
  }
  assert.ok(n > 150)
})

test('l’HTML colorato è sicuro e i nomi dei linguaggi sono in italiano', () => {
  const h = coloraHtml('<script>alert("x")</script>', 'text')
  assert.ok(!h.includes('<script'))
  assert.equal(pulito('a<b>&"'), 'a&lt;b&gt;&amp;&quot;')
  assert.ok(coloraHtml('if x < 1:\n  pass', 'python').includes('&lt;'))
  assert.equal(linguaDi('py'), 'python')
  assert.equal(linguaDi('ps1'), 'powershell')
  assert.equal(nomeLingua('cs'), 'C#')
  assert.equal(nomeLingua('cmd'), 'Prompt dei comandi')
  assert.equal(pezzi('qualsiasi cosa', 'sconosciuto').map((p) => p.v).join(''), 'qualsiasi cosa')
})
