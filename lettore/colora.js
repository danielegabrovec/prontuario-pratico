// Evidenziatore del codice scritto a mano: un piccolo lettore a tabelle per ogni linguaggio.
// JavaScript, TypeScript e JSX hanno un lettore dedicato (preso da React Pratico); gli altri
// linguaggi una lista ordinata di regole [tipo, espressione] più la classificazione delle parole.
// Tipi dei pezzi: key str num com tag fun comp var att prop op id spazio.

export const pulito = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const NOMI = {
  js: 'JavaScript', ts: 'TypeScript', jsx: 'JSX', tsx: 'TSX', html: 'HTML', css: 'CSS', python: 'Python', c: 'C', cpp: 'C++',
  csharp: 'C#', java: 'Java', go: 'Go', rust: 'Rust', kotlin: 'Kotlin', swift: 'Swift', php: 'PHP', dart: 'Dart', sql: 'SQL',
  bash: 'Bash', powershell: 'PowerShell', cmd: 'Prompt dei comandi', json: 'JSON', yaml: 'YAML', toml: 'TOML', xml: 'XML',
  ini: 'INI', cmake: 'CMake', make: 'Make', dockerfile: 'Dockerfile', http: 'HTTP', redis: 'Redis', mongo: 'MongoDB',
  slint:'Slint', qml: 'QML', cypher: 'Cypher', cuda: 'CUDA', markdown: 'Markdown', text: 'Testo',
}
const ALIAS = {
  py: 'python', mjs: 'js', cjs: 'js', node: 'js', javascript: 'js', typescript: 'ts', 'c++': 'cpp', cs: 'csharp', 'c#': 'csharp',
  rs: 'rust', golang: 'go', kt: 'kotlin', sh: 'bash', shell: 'bash', zsh: 'bash', console: 'bash', terminale: 'bash',
  ps: 'powershell', ps1: 'powershell', pwsh: 'powershell', bat: 'cmd', batch: 'cmd', yml: 'yaml', svg: 'xml',
  docker: 'dockerfile', sqlite: 'sql', pg: 'sql', postgres: 'sql', postgresql: 'sql', mysql: 'sql', mongodb: 'mongo',
  makefile: 'make', ninja: 'make', cu: 'cuda', md: 'markdown', neo4j: 'cypher', txt: 'text', testo: 'text', uscita: 'text', plaintext: 'text',
}
export const linguaDi = (l) => { const x = String(l ?? 'text').toLowerCase(); return ALIAS[x] ?? x }
export const nomeLingua = (l) => NOMI[linguaDi(l)] ?? String(l ?? '')

// ---------- JavaScript, TypeScript, JSX (da React Pratico) ----------
const PAROLE_JS = new Set('async await break case catch class const continue default delete do else export extends finally for from function if import in instanceof let new of return static super switch this throw try typeof var void while yield'.split(' '))
const VALORI_JS = new Set('true false null undefined NaN Infinity'.split(' '))
const PAROLE_TS = /^(?:type|interface|enum|namespace|declare|abstract|readonly|implements|keyof|infer|is|as|satisfies|private|public|protected|override|unique|asserts)(?=\s+[\w{['"$(])/
const TIPI_TS = new Set('string number boolean unknown any never void object bigint symbol'.split(' '))
const OPERATORI_JS = ['===', '!==', '...', '??=', '=>', '?.', '??', '&&', '||', '==', '!=', '<=', '>=', '+=', '-=', '*=', '++', '--', '**']

export function pezziJs(codice, ts = false) {
  const pezzi = []
  let i = 0
  const n = codice.length
  const metti = (t, fine) => {
    if (fine > i) pezzi.push({ t, v: codice.slice(i, fine) })
    i = Math.max(fine, i)
  }
  const ultimo = () => {
    for (let k = pezzi.length - 1; k >= 0; k--) if (pezzi[k].t !== 'spazio' && pezzi[k].t !== 'com') return pezzi[k]
  }
  const primaDiEspressione = () => {
    const u = ultimo()
    if (!u) return true
    if (u.t === 'key') return u.v !== 'this' && u.v !== 'super'
    if (u.t === 'op') return u.v !== ')' && u.v !== ']' && u.v !== '}'
    return u.t === 'testo'
  }
  function js(dentro) {
    let graffe = 0
    while (i < n) {
      const c = codice[i]
      const due = codice.slice(i, i + 2)
      if (/\s/.test(c)) { let f = i; while (f < n && /\s/.test(codice[f])) f++; metti('spazio', f) }
      else if (due === '//') { const f = codice.indexOf('\n', i); metti('com', f < 0 ? n : f) }
      else if (due === '/*') { const f = codice.indexOf('*/', i + 2); metti('com', f < 0 ? n : f + 2) }
      else if (c === "'" || c === '"') {
        let f = i + 1
        while (f < n && codice[f] !== c && codice[f] !== '\n') f += codice[f] === '\\' ? 2 : 1
        metti('str', Math.min(f + 1, n))
      } else if (c === '`') modello()
      else if (/\d/.test(c)) { let f = i; while (f < n && /[\d._a-fA-FxXen]/.test(codice[f])) f++; metti('num', f) }
      else if (/[\p{L}_$]/u.test(c)) {
        let f = i
        while (f < n && /[\p{L}\p{N}_$]/u.test(codice[f])) f++
        const v = codice.slice(i, f)
        const dopoPunto = ultimo()?.v === '.' || ultimo()?.v === '?.'
        const diTs = ts && !dopoPunto && (PAROLE_TS.test(codice.slice(i, f + 30)) ? 'key' : TIPI_TS.has(v) ? 'tag' : '')
        let t = dopoPunto ? 'prop' : PAROLE_JS.has(v) ? 'key' : VALORI_JS.has(v) ? 'num' : diTs || 'id'
        if ((t === 'id' || t === 'prop') && /^\s*\(/.test(codice.slice(f, f + 6))) t = 'fun'
        else if (t === 'id' && /^[A-Z]/.test(v) && /[a-z]/.test(v)) t = 'comp'
        metti(t, f)
      } else if (c === '<' && /[\p{L}>]/u.test(codice[i + 1] ?? '') && primaDiEspressione()) elemento()
      else if (c === '/' && primaDiEspressione()) {
        let f = i + 1, classe = false
        while (f < n && codice[f] !== '\n' && (codice[f] !== '/' || classe)) {
          if (codice[f] === '\\') f++
          else if (codice[f] === '[') classe = true
          else if (codice[f] === ']') classe = false
          f++
        }
        f++
        while (f < n && /[a-z]/.test(codice[f])) f++
        metti('str', Math.min(f, n))
      } else {
        if (c === '{') graffe++
        if (c === '}') {
          if (dentro && graffe === 0) return
          graffe--
        }
        const op = OPERATORI_JS.find((o) => codice.startsWith(o, i))
        metti('op', i + (op ? op.length : 1))
      }
    }
  }
  function modello() {
    let f = i + 1
    while (f < n) {
      if (codice[f] === '\\') { f += 2; continue }
      if (codice[f] === '`') { metti('str', f + 1); return }
      if (codice[f] === '$' && codice[f + 1] === '{') {
        metti('str', f)
        metti('op', f + 2)
        js(true)
        if (i < n) metti('op', i + 1)
        f = i
        continue
      }
      f++
    }
    metti('str', n)
  }
  function elemento() {
    metti('op', i + 1)
    const nome = /^[\p{L}\p{N}_.$-]*/u.exec(codice.slice(i))[0]
    metti(/^\p{Lu}/u.test(nome) ? 'comp' : 'tag', i + nome.length)
    while (i < n) {
      const c = codice[i]
      if (/\s/.test(c)) { let f = i; while (f < n && /\s/.test(codice[f])) f++; metti('spazio', f) }
      else if (c === '/' && codice[i + 1] === '>') { metti('op', i + 2); return }
      else if (c === '>') { metti('op', i + 1); break }
      else if (c === '{') { metti('op', i + 1); js(true); if (i < n) metti('op', i + 1) }
      else if (c === '"' || c === "'") { const f = codice.indexOf(c, i + 1); metti('str', f < 0 ? n : f + 1) }
      else if (c === '=') metti('op', i + 1)
      else { const a = /^[\p{L}\p{N}_:-]+/u.exec(codice.slice(i))?.[0] ?? c; metti('att', i + a.length) }
    }
    while (i < n) {
      if (codice.startsWith('</', i)) {
        metti('op', i + 2)
        const chiuso = /^[\p{L}\p{N}_.$-]*/u.exec(codice.slice(i))[0]
        metti(/^\p{Lu}/u.test(chiuso) ? 'comp' : 'tag', i + chiuso.length)
        const f = codice.indexOf('>', i)
        metti('op', f < 0 ? n : f + 1)
        return
      }
      if (codice[i] === '<') elemento()
      else if (codice[i] === '{') { metti('op', i + 1); js(true); if (i < n) metti('op', i + 1) }
      else { let f = i; while (f < n && codice[f] !== '<' && codice[f] !== '{') f++; metti('testo', f) }
    }
  }
  js(false)
  return pezzi
}

// ---------- gli altri linguaggi: regole a tabella ----------
const S2 = /"(?:[^"\\\n]|\\.)*"?/y
const S1 = /'(?:[^'\\\n]|\\.)*'?/y
const C_RIGA = /\/\/[^\n]*/y
const C_BLOCCO = /\/\*[\s\S]*?(?:\*\/|$)/y
const C_CANCELLETTO = /#[^\n]*/y
const NUMERO = /(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)[a-zA-Z]*/y
const ID = /[A-Za-z_][\w]*/y
const insieme = (s) => new Set(s.split(/\s+/).filter(Boolean))

const C_CHIAVI = 'auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while bool _Bool constexpr typeof alignas alignof static_assert thread_local'

const LINGUE = {
  python: {
    regole: [['com', C_CANCELLETTO], ['str', /[rRbBuUfF]{0,2}"""[\s\S]*?(?:"""|$)/y], ['str', /[rRbBuUfF]{0,2}'''[\s\S]*?(?:'''|$)/y],
      ['str', /[rRbBuUfF]{0,2}"(?:[^"\\\n]|\\.)*"?/y], ['str', /[rRbBuUfF]{0,2}'(?:[^'\\\n]|\\.)*'?/y], ['tag', /@[\w.]+/y], ['num', NUMERO]],
    key: insieme('and as assert async await break class continue def del elif else except finally for from global if import in is lambda match case nonlocal not or pass raise return try while with yield type'),
    val: insieme('True False None self cls'),
    tipo: insieme('int float str bool list dict set tuple bytes object'),
    fun: true, maiuscole: true,
  },
  c: {
    regole: [['com', C_RIGA], ['com', C_BLOCCO], ['str', /(?<=#\s*include\s*)<[^>\n]*>/y], ['key', /#\s*[a-z]+/y], ['str', S2], ['str', S1], ['num', NUMERO]],
    key: insieme(C_CHIAVI), val: insieme('true false NULL nullptr EOF stdin stdout stderr'),
    tipo: insieme('size_t ptrdiff_t int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t FILE'), fun: true,
  },
  cpp: {
    regole: [['com', C_RIGA], ['com', C_BLOCCO], ['str', /(?<=#\s*(?:include|import)\s*)<[^>\n]*>/y], ['key', /#\s*[a-z]+/y],
      ['str', /R"\([\s\S]*?\)"/y], ['str', S2], ['str', S1], ['num', NUMERO]],
    key: insieme(`${C_CHIAVI} and or not class namespace template typename using public private protected virtual override final new delete this throw try catch noexcept explicit friend mutable operator consteval constinit concept requires co_await co_return co_yield decltype export import module static_cast dynamic_cast const_cast reinterpret_cast`),
    val: insieme('true false nullptr'),
    tipo: insieme('std string vector map unordered_map set unordered_set array pair tuple optional variant unique_ptr shared_ptr string_view span size_t cout cin cerr endl ifstream ofstream'),
    fun: true, maiuscole: true,
  },
  csharp: {
    regole: [['com', C_RIGA], ['com', C_BLOCCO], ['key', /#(?:region|endregion|if|else|elif|endif|define|nullable|pragma)\b/y],
      ['str', /\$*"""[\s\S]*?(?:"""|$)/y], ['str', /(?:\$@|@\$|\$|@)"(?:[^"\\]|\\.|"")*"?/y], ['str', S2], ['str', S1], ['num', NUMERO]],
    key: insieme('abstract as async await base break case catch checked class const continue default delegate do else enum event explicit extern finally fixed for foreach goto if implicit in interface internal is lock namespace new operator out override params private protected public readonly record ref required return sealed sizeof stackalloc static struct switch this throw try typeof unchecked unsafe using virtual volatile while yield var get set init when where with select from let orderby group by into join on equals ascending descending nameof partial global'),
    val: insieme('true false null value'),
    tipo: insieme('bool byte sbyte char decimal double float int uint long ulong short ushort object string void dynamic nint nuint'),
    fun: true, maiuscole: true,
  },
  java: {
    regole: [['com', C_RIGA], ['com', C_BLOCCO], ['str', /"""[\s\S]*?(?:"""|$)/y], ['str', S2], ['str', S1], ['tag', /@\w+/y], ['num', NUMERO]],
    key: insieme('abstract assert break case catch class const continue default do else enum extends final finally for goto if implements import instanceof interface native new package private protected public return static strictfp super switch synchronized this throw throws transient try volatile while var record sealed permits yield module requires exports'),
    val: insieme('true false null'),
    tipo: insieme('boolean byte char double float int long short void'),
    fun: true, maiuscole: true,
  },
  go: {
    regole: [['com', C_RIGA], ['com', C_BLOCCO], ['str', /`[^`]*`?/y], ['str', S2], ['str', S1], ['num', NUMERO]],
    key: insieme('break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var'),
    val: insieme('true false nil iota'),
    tipo: insieme('bool byte complex64 complex128 error float32 float64 int int8 int16 int32 int64 rune string uint uint8 uint16 uint32 uint64 uintptr any comparable'),
    fun: true, maiuscole: true,
  },
  rust: {
    regole: [['com', C_RIGA], ['com', C_BLOCCO], ['str', /b?r(#*)"[\s\S]*?"\1/y], ['str', /b?"(?:[^"\\]|\\.)*"?/y], ['str', /b?'(?:[^'\\\n]|\\.)'/y],
      ['tag', /'[a-zA-Z_]\w*/y], ['tag', /#!?\[[^\]\n]*\]/y], ['num', NUMERO]],
    key: insieme('as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return static struct super trait type unsafe use where while'),
    val: insieme('true false self Self None Some Ok Err'),
    tipo: insieme('i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f32 f64 bool char str'),
    fun: true, maiuscole: true, macro: true,
  },
  kotlin: {
    regole: [['com', C_RIGA], ['com', C_BLOCCO], ['str', /"""[\s\S]*?(?:"""|$)/y], ['str', S2], ['str', S1], ['tag', /@\w+/y], ['num', NUMERO]],
    key: insieme('as break class continue do else for fun if in interface is object package return super this throw try typealias typeof val var when while by catch constructor finally get import init set where data sealed open override private public protected internal abstract companion lateinit suspend inline enum const vararg reified operator infix'),
    val: insieme('true false null it'),
    fun: true, maiuscole: true,
  },
  swift: {
    regole: [['com', C_RIGA], ['com', C_BLOCCO], ['str', /"""[\s\S]*?(?:"""|$)/y], ['str', S2], ['tag', /@\w+/y], ['key', /#\w+/y], ['num', NUMERO]],
    key: insieme('associatedtype class deinit enum extension fileprivate func import init inout internal let open operator private protocol public rethrows static struct subscript typealias var break case continue default defer do else fallthrough for guard if in repeat return switch where while as catch is throw throws try async await actor some any mutating override final lazy weak'),
    val: insieme('true false nil self Self super'),
    fun: true, maiuscole: true,
  },
  php: {
    regole: [['key', /<\?php|\?>/y], ['com', C_RIGA], ['com', C_BLOCCO], ['com', /#(?!\[)[^\n]*/y], ['var', /\$\w+/y], ['str', S2], ['str', S1], ['num', NUMERO]],
    key: insieme('abstract and array as break callable case catch class clone const continue declare default do echo else elseif empty enddeclare endfor endforeach endif endswitch endwhile enum extends final finally fn for foreach function global goto if implements include include_once instanceof insteadof interface isset list match namespace new or print private protected public readonly require require_once return static switch throw trait try unset use var while xor yield'),
    val: insieme('true false null TRUE FALSE NULL'),
    fun: true, maiuscole: true,
  },
  dart: {
    regole: [['com', C_RIGA], ['com', C_BLOCCO], ['str', /r?'''[\s\S]*?(?:'''|$)/y], ['str', /r?"""[\s\S]*?(?:"""|$)/y], ['str', S2], ['str', S1], ['tag', /@\w+/y], ['num', NUMERO]],
    key: insieme('abstract as assert async await base break case catch class const continue covariant default deferred do dynamic else enum export extends extension external factory final finally for get hide if implements import in interface is late library mixin new on operator part required rethrow return sealed set show static super switch sync this throw try typedef var void when while with yield'),
    val: insieme('true false null'),
    tipo: insieme('int double num bool'),
    fun: true, maiuscole: true,
  },
  bash: {
    regole: [['com', /(?<![\w$#{])#[^\n]*/y], ['str', /"(?:[^"\\]|\\.)*"?/y], ['str', /'[^']*'?/y],
      ['var', /\$(?:\{[^}\n]*\}|[A-Za-z_]\w*|[@#?*!$0-9-])/y], ['att', /(?<=\s)--?[A-Za-z][\w-]*/y], ['num', /\d+(?![\w.])/y]],
    id: /[A-Za-z_][\w.\-/]*/y,
    key: insieme('if then else elif fi case esac for while until do done in function select time return exit break continue local export readonly declare unset set shift source alias trap eval exec'),
    val: insieme('true false'), comando: true,
  },
  powershell: {
    regole: [['com', /<#[\s\S]*?(?:#>|$)/y], ['com', C_CANCELLETTO], ['str', /@"[\s\S]*?(?:"@|$)/y], ['str', /@'[\s\S]*?(?:'@|$)/y],
      ['str', /"(?:[^"`]|`.)*"?/y], ['str', /'(?:[^']|'')*'?/y], ['var', /\$(?:\{[^}]*\}|[\w:]+)/y],
      ['key', /-(?:eq|ne|gt|ge|lt|le|like|notlike|match|notmatch|contains|notcontains|in|notin|and|or|not|xor|replace|split|join|is|isnot|as|f)\b/iy],
      ['att', /-[A-Za-z]\w*/y], ['tag', /\[[\w.]+(?:\[\])?\]/y], ['num', /\d+(?:\.\d+)?(?:kb|mb|gb)?\b/iy]],
    id: /[A-Za-z_][\w-]*/y,
    key: insieme('begin break catch class continue data do dynamicparam else elseif end enum exit filter finally for foreach from function if in param process return switch throw trap try until using while'),
    ci: true, cmdlet: true,
  },
  cmd: {
    regole: [['com', /(?<=(?:^|\n)[ \t]*)(?:rem\b|::)[^\n]*/iy], ['str', /"[^"\n]*"?/y], ['var', /%%~?\w|%~?[\w:~,-]*%|![\w]+!/y],
      ['tag', /(?<=^|\n):\w+/y], ['att', /(?<=\s)\/[A-Za-z?][\w:]*/y], ['num', /\d+(?![\w.])/y]],
    id: /[A-Za-z_][\w.-]*/y,
    key: insieme('if else for in do goto call exit set setlocal endlocal echo not exist defined errorlevel equ neq lss leq gtr geq cd chdir dir copy xcopy robocopy move del erase mkdir md rmdir rd type pushd popd start cls pause title ren rename where findstr find sort more tasklist taskkill ping ipconfig'),
    ci: true,
  },
  sql: {
    regole: [['com', /--[^\n]*/y], ['com', C_BLOCCO], ['str', /'(?:[^']|'')*'?/y], ['num', /\d+(?:\.\d+)?|\$\d+/y], ['id', /"[^"\n]*"/y]],
    key: insieme('select from where insert into values update set delete create table drop alter add column index unique primary key foreign references not null default check join left inner cross right full on using group by order having limit offset as and or in is like ilike between exists distinct union all except intersect case when then else end with recursive returning conflict do nothing begin commit rollback asc desc nulls first last if view over partition cascade generated always identity integer int text boolean real numeric date timestamp timestamptz interval cast explain query plan pragma rename to collate nocase filter strict true false extract jsonb json database type enum domain materialized refresh concurrently lateral window rows range preceding following current row unbounded grant revoke role user password schema extension function procedure trigger language returns return declare execute before after each for lock skip locked vacuum analyze reindex attach detach virtual stored without rowid replace glob match escape serial bigint smallint varchar char uuid bytea blob any array comment temporary temp excluded savepoint release show copy isolation level transaction serializable rollup cube grouping sets constraint deferrable natural outer merge matched autoincrement'),
    ci: true, fun: true,
  },
  cypher: {
    regole: [['com', C_RIGA], ['com', C_BLOCCO], ['str', S2], ['str', S1], ['tag', /:[A-Z_]\w*/y], ['var', /\$\w+/y], ['num', /\d+(?:\.\d+)?/y]],
    key: insieme('match optional where return create merge delete detach set remove with unwind order by skip limit call yield as and or xor not in is null distinct case when then else end exists starts ends contains union all asc desc foreach load csv from headers index constraint unique on'),
    val: insieme('true false'), ci: true, fun: true,
  },
  redis: {
    regole: [['com', /(?<=(?:^|\n)[ \t]*)#[^\n]*/y], ['key', /(?<=(?:^|\n)[ \t]*)[A-Za-z][A-Za-z.]*/y], ['str', S2], ['str', S1], ['num', /-?\d+(?:\.\d+)?(?![\w:])/y]],
    id: /[A-Za-z_][\w:.-]*/y,
  },
  json: {
    regole: [['prop', /"(?:[^"\\\n]|\\.)*"(?=\s*:)/y], ['str', /"(?:[^"\\\n]|\\.)*"?/y], ['num', /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/y], ['com', C_RIGA]],
  },
  yaml: {
    regole: [['com', /(?<=^|\s)#[^\n]*/y], ['key', /(?<=^|\n)(?:---|\.\.\.)(?=\s|$)/y],
      ['prop', /(?<=(?:^|\n)[ \t]*(?:- )?)(?!-\s)[\w.$/-][\w .$/-]*?(?=[ \t]*:(?:\s|$))/y],
      ['str', /"(?:[^"\\\n]|\\.)*"?/y], ['str', /'(?:[^'\n]|'')*'?/y], ['tag', /[&*][\w-]+/y], ['tag', /![\w!]+/y], ['num', /-?\d+(?:\.\d+)?(?![\w.])/y]],
    id: /[A-Za-z_][\w.-]*/y,
    val: insieme('true false null yes no on off True False'),
  },
  toml: {
    regole: [['com', C_CANCELLETTO], ['tag', /(?<=(?:^|\n)[ \t]*)\[\[?[^\]\n]*\]\]?/y], ['prop', /(?<=(?:^|\n|\{|,)[ \t]*)[\w."-]+(?=[ \t]*=)/y],
      ['str', /"""[\s\S]*?(?:"""|$)/y], ['str', /'''[\s\S]*?(?:'''|$)/y], ['str', S2], ['str', /'[^'\n]*'?/y],
      ['num', /\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?)?|[+-]?\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?/y]],
    val: insieme('true false'),
  },
  ini: {
    regole: [['com', /(?<=(?:^|\n)[ \t]*)[;#][^\n]*/y], ['tag', /(?<=(?:^|\n)[ \t]*)\[[^\]\n]*\]/y], ['prop', /(?<=(?:^|\n)[ \t]*)[^=\n;#[\s][^=\n]*?(?=[ \t]*=)/y],
      ['str', /"[^"\n]*"?/y], ['num', /\d+(?:\.\d+)?(?![\w.])/y]],
    val: insieme('true false yes no on off'), ci: true,
  },
  cmake: {
    regole: [['com', /#\[\[[\s\S]*?(?:\]\]|$)/y], ['com', C_CANCELLETTO], ['str', /"(?:[^"\\]|\\.)*"?/y], ['var', /\$(?:ENV)?\{[^}\n]*\}|\$<[^>\n]*>/y],
      ['fun', /[A-Za-z_]\w*(?=\s*\()/y], ['key', /[A-Z][A-Z0-9_]+(?![\w])/y], ['num', /\d+(?:\.\d+)*(?![\w])/y]],
  },
  make: {
    regole: [['com', C_CANCELLETTO], ['var', /\$\([^)\n]*\)|\$\{[^}\n]*\}|\$[@<^*?%+]/y],
      ['key', /(?<=^|\n)(?:ifeq|ifneq|ifdef|ifndef|else|endif|-?include|define|endef|export|override|vpath)(?![\w-])/y],
      ['tag', /(?<=^|\n)\.?[\w./%-]+(?=[ \t]*::?(?!=))/y], ['prop', /(?<=^|\n)[\w.]+(?=[ \t]*(?::|\+|\?)?=)/y], ['str', /"[^"\n]*"?|'[^'\n]*'?/y]],
    id: /[A-Za-z_][\w.-]*/y,
  },
  dockerfile: {
    regole: [['com', /(?<=(?:^|\n)[ \t]*)#[^\n]*/y],
      ['key', /(?<=(?:^|\n)[ \t]*)(?:FROM|RUN|CMD|LABEL|MAINTAINER|EXPOSE|ENV|ADD|COPY|ENTRYPOINT|VOLUME|USER|WORKDIR|ARG|ONBUILD|STOPSIGNAL|HEALTHCHECK|SHELL)(?![\w])/iy],
      ['key', /(?<=\s)AS(?=\s)/iy], ['str', S2], ['str', S1], ['var', /\$\{[^}\n]*\}|\$\w+/y], ['att', /(?<=\s)--[\w-]+(?:=\S*)?/y], ['num', /\d+(?![\w.])/y]],
    id: /[A-Za-z_][\w.-]*/y,
  },
  http: {
    regole: [['com', /(?<=^|\n)#[^\n]*/y], ['key', /(?<=^|\n)(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS|CONNECT|TRACE)(?![\w])/y], ['key', /HTTP\/\d(?:\.\d)?/y],
      ['num', /(?<=HTTP\/\d(?:\.\d)? )\d{3}/y], ['prop', /(?<=^|\n)[\w-]+(?=:[ \t])/y], ['prop', /"[^"\n]*"(?=\s*:)/y], ['str', S2],
      ['num', /-?\d+(?:\.\d+)?(?![\w.])|true|false|null/y]],
    id: /[A-Za-z_][\w.-]*/y,
  },
  css: {
    regole: [['com', C_BLOCCO], ['str', /'[^'\n]*'?|"[^"\n]*"?/y], ['key', /@[\w-]+/y], ['num', /#[0-9a-fA-F]{3,8}(?![\w])|-?\d*\.?\d+(?:px|rem|em|%|vh|vw|dvh|svh|ch|deg|s|ms|fr|ex|vmin|vmax)?/y],
      ['prop', /--?[\w-]+(?=\s*:)|[a-z-]+(?=\s*:\s)/y], ['comp', /[.#][A-Za-z_][\w-]*/y], ['tag', /::?[\w-]+/y], ['fun', /[\w-]+(?=\()/y]],
    id: /[\w-]+/y,
  },
  html: {
    regole: [['com', /<!--[\s\S]*?(?:-->|$)/y], ['key', /<!doctype[^>]*>/iy], ['tag', /<\/?[\w:-]+|\/?>/y], ['att', /[\w:@.-]+(?==)/y], ['str', /"[^"]*"?|'[^']*'?/y]],
    id: /[^<>"'=\s]+/y,
  },
  slint: {
    regole: [['com', C_RIGA], ['com', C_BLOCCO], ['str', /"(?:[^"\\\n]|\\.)*"?/y],
      ['num', /#[0-9a-fA-F]{3,8}\b/y], ['num', NUMERO], ['att', /[a-z][\w-]*(?=\s*:)/y], ['tag', /[A-Z]\w*/y]],
    key: insieme('import export component inherits from in out in-out property callback function public private for if changed animate'),
    val: insieme('true false self root parent'),
  },
  qml: {
    regole: [['com', C_RIGA], ['com', C_BLOCCO], ['str', /"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?/y],
      ['num', NUMERO], ['att', /[a-z][\w.]*\s*(?=:)/y], ['tag', /[A-Z]\w*/y]],
    key: insieme('import property signal function required readonly component id as alias var string int real bool'),
    val: insieme('true false null undefined parent'),
  },
  xml: {
    regole: [['key', /<\?[\s\S]*?(?:\?>|$)/y], ['com', /<!--[\s\S]*?(?:-->|$)/y], ['str', /<!\[CDATA\[[\s\S]*?(?:\]\]>|$)/y], ['key', /<!\w+[^>]*>/y],
      ['tag', /<\/?[\w:.-]+|\/?>/y], ['att', /[\w:.-]+(?==)/y], ['str', /"[^"]*"?|'[^']*'?/y]],
    id: /[^<>"'=\s]+/y,
  },
  markdown: {
    regole: [['tag', /^#{1,6} [^\n]*/my], ['str', /```[\s\S]*?(?:```|$)/y], ['str', /`[^`\n]*`?/y], ['att', /\[[^\]\n]*\]\([^)\n]*\)?/y],
      ['key', /\*\*[^*\n]+\*\*|__[^_\n]+__/y], ['key', /^\s*(?:[-*+]|\d+\.) /my], ['com', /^> [^\n]*/my]],
    id: /[^\s`*_[#>]+/y,
  },
}
// CUDA: le regole del C++ più le parole chiave e le variabili predefinite dei kernel.
LINGUE.cuda = {
  ...LINGUE.cpp,
  key: new Set([...LINGUE.cpp.key, ...insieme('__global__ __device__ __host__ __shared__ __constant__ __managed__ __restrict__ __syncthreads __forceinline__ __launch_bounds__')]),
  tipo: new Set([...LINGUE.cpp.tipo, ...insieme('dim3 cudaError_t cudaStream_t cudaEvent_t float2 float3 float4 int2 int3 int4 half threadIdx blockIdx blockDim gridDim warpSize')]),
}

const COMANDO_DOPO = /[|;&(`]$/

function classifica(parola, cfg, codice, fine, prec) {
  const k = cfg.ci ? parola.toLowerCase() : parola
  if (cfg.key?.has(k)) return 'key'
  if (cfg.val?.has(k)) return 'num'
  if (cfg.tipo?.has(parola)) return 'tag'
  if (cfg.cmdlet && /^[A-Za-z]+-[A-Za-z]\w*$/.test(parola)) return 'fun'
  if (cfg.comando && (!prec || prec.nuovaRiga || COMANDO_DOPO.test(prec.v) || (prec.t === 'key' && /^(then|do|else|sudo|time|exec)$/.test(prec.v)))) return 'fun'
  if (cfg.macro && codice[fine] === '!' && codice[fine + 1] !== '=') return 'fun'
  if (cfg.fun) { let j = fine; while (codice[j] === ' ') j++; if (codice[j] === '(') return 'fun' }
  if (cfg.maiuscole && /^[A-Z]/.test(parola) && /[a-z]/.test(parola)) return 'comp'
  return 'id'
}

function pezziTabella(codice, cfg) {
  const pezzi = []
  const n = codice.length
  const idRe = cfg.id ?? ID
  let i = 0, libero = '', prec = null, aCapo = true
  const butta = () => { if (libero) { pezzi.push({ t: 'op', v: libero }); prec = { t: 'op', v: libero, nuovaRiga: false }; libero = '' } }
  const metti = (t, v) => {
    butta()
    pezzi.push({ t, v })
    if (t === 'spazio') { if (v.includes('\n')) aCapo = true; return }
    if (t !== 'com') { prec = { t, v, nuovaRiga: aCapo }; aCapo = false }
  }
  esterno: while (i < n) {
    const c = codice[i]
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') {
      let f = i
      while (f < n && /\s/.test(codice[f])) f++
      metti('spazio', codice.slice(i, f))
      i = f
      continue
    }
    for (const [t, r] of cfg.regole) {
      r.lastIndex = i
      const m = r.exec(codice)
      if (m && m[0]) { metti(t, m[0]); i += m[0].length; continue esterno }
    }
    idRe.lastIndex = i
    const m = idRe.exec(codice)
    if (m && m[0]) {
      const anteriore = prec ? { ...prec, nuovaRiga: aCapo && !libero } : null
      const pr = libero ? { t: 'op', v: libero, nuovaRiga: false } : anteriore
      const t = classifica(m[0], cfg, codice, i + m[0].length, pr)
      metti(t, m[0])
      i += m[0].length
      continue
    }
    libero += c
    i++
  }
  butta()
  return pezzi
}

export function pezzi(codice, lingua) {
  const l = linguaDi(lingua)
  const testo = String(codice ?? '')
  if (l === 'js' || l === 'jsx') return pezziJs(testo)
  if (l === 'ts' || l === 'tsx') return pezziJs(testo, true)
  if (l === 'mongo') return pezziJs(testo).map((p) => (/^\$\w/.test(p.v) && (p.t === 'id' || p.t === 'prop') ? { ...p, t: 'key' } : p))
  const cfg = LINGUE[l]
  return cfg ? pezziTabella(testo, cfg) : [{ t: 'id', v: testo }]
}

const SENZA_CLASSE = new Set(['id', 'op', 'spazio', 'testo', 'prop'])

// HTML colorato, pronto per <code>.
export function coloraHtml(codice, lingua) {
  let h = ''
  for (const p of pezzi(codice, lingua)) h += SENZA_CLASSE.has(p.t) ? pulito(p.v) : `<span class="k-${p.t}">${pulito(p.v)}</span>`
  return h
}

export const lingueNote = () => [...Object.keys(LINGUE), 'js', 'ts', 'jsx', 'tsx', 'mongo']
