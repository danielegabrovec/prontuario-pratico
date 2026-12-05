---
argomento: gradle-task
titolo: Gradle: task e comandi di ogni giorno
intro: Compilare, eseguire, collaudare, definire task propri e sfruttare la cache.
---

## Compilare, collaudare e impacchettare con build {#gradle-build}
sintassi: gradle build [-x task]
cosa: Esegue compilazione, test e creazione del JAR in `build/libs`. Con `-x test` escludi un task, per esempio i test, dalla catena.
cerca: build compilare impacchettare jar assemble check escludere task -x libs
concetto: build.compila
livello: base
vedi: maven.package, maven.gradle-test
prova: fermo

Gradle salta i task che non hanno nulla da rifare e li segna `UP-TO-DATE`.

```bash
gradle build
gradle build -x test
```

## Eseguire l’applicazione {#gradle-run}
sintassi: gradle run [--args="argomenti"]
cosa: Il task `run` del plugin `application` compila e avvia la classe `mainClass`. Con `--args` passi gli argomenti al programma.
cerca: run eseguire avviare app application mainClass args argomenti programma
concetto: build.esegui
livello: base
vedi: maven.exec-java, maven.gradle-build-application
prova: fermo

Il task `run` esiste solo se hai il plugin `application` e `mainClass` impostata.

```bash
gradle run
gradle run --args="Anna Marco"
```

## Eseguire i test con gradle test {#gradle-test}
sintassi: gradle test
cosa: Compila ed esegue i test del progetto con JUnit. Il rapporto in HTML sta in `build/reports/tests/test/index.html`.
cerca: test junit eseguire rapporto report html risultati rerun up-to-date
concetto: build.esegui-test
livello: base
vedi: java.test-esegui, maven.test, maven.gradle-test-implementation
prova: fermo

Se non è cambiato nulla Gradle salta i test: per rilanciarli usa `--rerun`.

```bash
gradle test
gradle test --rerun
```

## Eseguire un solo test con --tests {#gradle-test-uno}
sintassi: gradle test --tests "Classe.metodo"
cosa: L’opzione `--tests` filtra per classe o per metodo e accetta il carattere jolly `*`. Si può ripetere per più filtri.
cerca: tests filtro singolo test classe metodo jolly selezionare filtrare uno solo
concetto: test.esegui-uno
livello: base
vedi: java.test-esegui-uno, maven.test-uno
prova: fermo

Metti il filtro tra virgolette, o la shell espande l’asterisco.

```bash
gradle test --tests "ContattoTest"
gradle test --tests "ContattoTest.crea"
gradle test --tests "*Rubrica*"
```

## Eliminare i file generati con gradle clean {#gradle-clean}
sintassi: gradle clean
cosa: Cancella la cartella `build`. Si scrive insieme ad altri task per ripartire da zero, come in `gradle clean build`.
cerca: clean pulire cancellare build rigenerare da capo ricompilare cartella
concetto: build.pulisci
livello: base
vedi: maven.clean
prova: fermo

La cache di Gradle, in `.gradle`, non viene toccata da `clean`.

```bash
gradle clean
gradle clean build
```

## Elencare i task disponibili {#gradle-tasks}
sintassi: gradle tasks [--all]
cosa: Mostra i task del progetto raggruppati per tema (Build, Verification, Application…) con una descrizione. Con `--all` compaiono anche quelli interni.
cerca: tasks elenco task disponibili help gruppi descrizione scoprire progetto
livello: base
vedi: maven.ciclo-vita, maven.gradle-task-definisci
prova: fermo

Per sapere che cosa fa un task e le sue opzioni: `gradle help --task nome`.

```bash
gradle tasks
gradle tasks --all
gradle help --task test
```

## Definire un task personalizzato {#gradle-task-definisci}
sintassi: tasks.register("nome") { doLast { … } }
cosa: `register` crea un task; il codice in `doLast` gira quando il task viene eseguito. Con `group` e `description` compare in `gradle tasks`.
cerca: task personalizzato register doLast definire script comando custom group description
concetto: build.script
livello: medio
vedi: maven.gradle-task-dipende, maven.gradle-tasks
prova: doc

Il codice fuori da `doLast` gira già durante la configurazione, non quando lanci il task.

```kotlin
tasks.register("saluta") {
    group = "rubrica"
    description = "Stampa un saluto"
    doLast {
        println("Ciao dalla rubrica")
    }
}
```

## Far dipendere un task da un altro {#gradle-task-dipende}
sintassi: dependsOn("task") · finalizedBy("task")
cosa: `dependsOn` costringe Gradle a eseguire prima il task indicato. `finalizedBy` fa il contrario: lo esegue dopo, anche se il primo fallisce.
cerca: dependsOn finalizedBy mustRunAfter ordine task dipendenza Copy tipo task catena
livello: medio
vedi: maven.gradle-task-definisci
prova: doc

Un task con tipo, come `Copy`, evita di scrivere a mano la logica.

```kotlin
tasks.register<Copy>("copiaJar") {
    dependsOn("jar")
    from(layout.buildDirectory.dir("libs"))
    into(layout.projectDirectory.dir("dist"))
}
```

## Rilanciare un task a ogni modifica {#gradle-continuous}
sintassi: gradle task --continuous
cosa: Con `--continuous` (o `-t`) Gradle resta in attesa e ripete il task ogni volta che salvi un file sorgente. Utile per i test mentre sviluppi.
cerca: continuous watch -t ricompila automatico osserva modifiche test live sviluppo
concetto: build.osserva
livello: medio
vedi: dotnet.watch
prova: fermo

Si ferma con `Ctrl+C`.

```bash
gradle test --continuous
gradle -t build
```

## Attivare la cache e la build parallela {#gradle-cache}
sintassi: org.gradle.caching=true in gradle.properties
cosa: Il file `gradle.properties` contiene le opzioni di Gradle. Con la cache attiva, un task con gli stessi ingressi riusa il risultato già calcolato invece di rieseguirsi.
cerca: cache build cache gradle.properties caching parallel jvmargs prestazioni velocità daemon
livello: avanzato
vedi: maven.gradle-build
prova: doc

`--rerun-tasks` ignora cache e stato aggiornato e rifà tutto.

```ini
org.gradle.caching=true
org.gradle.parallel=true
org.gradle.jvmargs=-Xmx2g
```

## Creare uno zip con gli script di avvio {#gradle-installdist}
sintassi: gradle installDist · gradle distZip
cosa: Con il plugin `application`, `installDist` crea in `build/install` una cartella con le librerie e gli script di avvio per Windows e Linux. `distZip` la impacchetta in uno zip.
cerca: installDist distZip distribuzione script avvio bin zip application distribuire app librerie
concetto: build.distribuisci
livello: medio
vedi: maven.package, maven.shade
prova: fermo

Gli script si trovano in `build/install/<nome>/bin`.

```bash
gradle installDist
gradle distZip
```
