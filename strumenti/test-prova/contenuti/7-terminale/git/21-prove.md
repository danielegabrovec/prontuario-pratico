---
argomento: prove
titolo: Prove dell’adattatore Git
---

## Primo commit {#t-commit-ok}
cosa: Deve passare: configurazione temporanea, ramo main, autrice Anna Bianchi.
cerca: prova collaudo git commit log

```bash
git init -q
echo "# Rubrica" > LEGGIMI.md
git add LEGGIMI.md
git commit -q -m "Primo commit"
git log --format='%an <%ae> %s'
git branch --show-current
```

```uscita
Anna Bianchi <anna@example.com> Primo commit
main
```

## Fuori da un repository {#t-errore-ko}
cosa: Deve fallire: la cartella non è un repository.
cerca: prova collaudo git errore

```bash
git log
```
