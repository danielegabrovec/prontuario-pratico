// Git: gli esempi (bash) girano come in bash.mjs, con una configurazione di Git usa e getta:
//   GIT_CONFIG_GLOBAL → casa/.gitconfig (utente Anna Bianchi <anna@example.com>,
//   init.defaultBranch=main, core.autocrlf=false, niente colori né pager),
//   GIT_CONFIG_NOSYSTEM=1, date fisse per autore e commit (gli hash restano uguali a ogni
//   prova), editor `true` (un comando che apre l’editor non resta appeso).
//   La configurazione git dell’utente non viene mai letta né toccata.
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { adattatoreBash } from './bash.mjs'
import { chiedi } from './comune.mjs'

const CONFIG = `[user]
\tname = Anna Bianchi
\temail = anna@example.com
[init]
\tdefaultBranch = main
[core]
\tautocrlf = false
\tpager = cat
\tfsmonitor = false
[color]
\tui = false
[pull]
\trebase = false
[credential]
\thelper =
`
const DATA = '2027-05-03T10:00:00+02:00'
let versioneGit

export default adattatoreBash({
  nome: 'git',
  versione: '1',
  preparaCasa: (casa) => writeFileSync(join(casa, '.gitconfig'), CONFIG),
  ambienteExtra: (casa) => ({
    GIT_CONFIG_GLOBAL: join(casa, '.gitconfig'),
    GIT_CONFIG_NOSYSTEM: '1',
    XDG_CONFIG_HOME: join(casa, '.config'),
    GIT_AUTHOR_DATE: DATA,
    GIT_COMMITTER_DATE: DATA,
    GIT_PAGER: 'cat',
    PAGER: 'cat',
    GIT_EDITOR: 'true',
    GIT_SEQUENCE_EDITOR: 'true',
    GIT_TERMINAL_PROMPT: '0',
    GCM_INTERACTIVE: 'never',
    GIT_OPTIONAL_LOCKS: '0',
  }),
  strumento: (bash) => {
    versioneGit ??= `Git ${/git version (\S+)/.exec(chiedi('git', ['--version']))?.[1] ?? '?'}`
    return `${versioneGit} + ${bash}`
  },
})
