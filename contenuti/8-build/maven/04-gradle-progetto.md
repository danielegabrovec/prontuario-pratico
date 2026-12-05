---
argomento: gradle-progetto
titolo: Gradle: progetto e script Kotlin
intro: Creare un progetto Gradle, leggere build.gradle.kts e settings.gradle.kts, scegliere la versione di Java e usare il wrapper.
---

## Creare un progetto con gradle init {#gradle-init}
sintassi: gradle init --type tipo --dsl kotlin
cosa: Genera un progetto Gradle completo: script di build, wrapper, una classe di esempio e un test. Senza opzioni il comando ti fa le domande a una a una.
cerca: init nuovo progetto scaffolding java-application kotlin dsl junit-jupiter generare
concetto: build.crea-progetto
livello: base
vedi: maven.archetype, maven.gradle-struttura
prova: fermo

Con `--type java-library` ottieni una libreria invece di un’applicazione.

```bash
mkdir rubrica
cd rubrica
gradle init --type java-application --dsl kotlin --test-framework junit-jupiter --project-name rubrica --package com.example.rubrica
```

## Conoscere la struttura di un progetto Gradle {#gradle-struttura}
sintassi: settings.gradle.kts · app/build.gradle.kts · gradle/
cosa: `settings.gradle.kts` dà il nome al progetto ed elenca i moduli; ogni modulo ha il suo `build.gradle.kts` e la stessa struttura `src` di Maven. Il wrapper sta in `gradlew` e `gradle/wrapper`.
cerca: struttura cartelle layout settings build.gradle.kts src main test gradlew libs.versions.toml
livello: base
vedi: maven.struttura, maven.gradle-settings
prova: doc

Le cartelle `build` e `.gradle` sono generate: non vanno nel repository.

```text
rubrica/
  settings.gradle.kts
  gradlew
  gradlew.bat
  gradle/
    libs.versions.toml
    wrapper/
  app/
    build.gradle.kts
    src/main/java/
    src/test/java/
```

## Scrivere un build.gradle.kts per un’applicazione {#gradle-build-application}
sintassi: plugins { application } · application { mainClass = "…" }
cosa: Il plugin `application` aggiunge i task `run` e `installDist` e vuole la classe di partenza in `mainClass`. `repositories` dice da dove scaricare le librerie.
cerca: build.gradle.kts plugins application mainClass repositories mavenCentral kotlin dsl script
concetto: build.configurazione
livello: base
vedi: maven.pom-minimo, maven.gradle-run
prova: doc

Per il tipo `java` serve il solo plugin `java`; con `application` ottieni anche l’avvio da terminale.

```kotlin
plugins {
    application
}

repositories {
    mavenCentral()
}

application {
    mainClass = "com.example.rubrica.App"
}
```

## Scegliere la versione di Java con il toolchain {#gradle-toolchain}
sintassi: java { toolchain { languageVersion = JavaLanguageVersion.of(25) } }
cosa: Il toolchain dice a Gradle con quale JDK compilare ed eseguire, indipendentemente dal JDK che avvia Gradle. Gradle cerca un JDK adatto fra quelli installati.
cerca: toolchain java version jdk languageVersion compilare 25 21 17 foojay
livello: medio
vedi: maven.compiler-release
prova: doc

Se non c’è un JDK adatto, Gradle può scaricarlo solo con un plugin resolver (come foojay) in `settings.gradle.kts`.

```kotlin
java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(25)
    }
}
```

## Dare un nome al progetto in settings.gradle.kts {#gradle-settings}
sintassi: rootProject.name = "nome" · include("modulo")
cosa: `settings.gradle.kts` è il primo file che Gradle legge. Dà il nome al progetto radice e con `include` elenca i sottoprogetti.
cerca: settings rootProject name include sottoprogetti modulo radice gradle settings.gradle.kts
livello: base
vedi: maven.gradle-multi, maven.gradle-struttura
prova: doc

Senza `settings.gradle.kts` Gradle non riconosce la cartella come progetto radice.

```kotlin
rootProject.name = "rubrica"
include("app")
```

## Impostare gruppo e versione del progetto {#gradle-group-version}
sintassi: group = "gruppo" · version = "x.y.z"
cosa: `group` e `version` entrano nel nome del JAR e nelle coordinate del pacchetto se lo pubblichi. Sono l’equivalente di `groupId` e `version` di Maven.
cerca: group version coordinate jar nome artefatto groupId pubblicare numero versione
livello: base
vedi: maven.coordinate
prova: doc

Il nome dell’artefatto viene dal nome del progetto in `settings.gradle.kts`.

```kotlin
group = "com.example"
version = "1.0.0"
```

## Creare una libreria con il plugin java-library {#gradle-java-library}
sintassi: plugins { `java-library` }
cosa: Il plugin `java-library` produce un JAR senza punto di avvio e aggiunge la configurazione `api`, per esporre le dipendenze a chi usa la libreria.
cerca: java-library plugin libreria jar api riusabile modulo condiviso plugin
livello: medio
vedi: maven.gradle-api, maven.gradle-implementation
prova: doc

Un progetto che deve solo avviarsi usa `application`; uno che offre classi ad altri usa `java-library`.

```kotlin
plugins {
    `java-library`
}

repositories {
    mavenCentral()
}
```

## Usare il wrapper di Gradle {#gradle-wrapper}
sintassi: gradle wrapper --gradle-version versione · ./gradlew comando
cosa: Il wrapper fissa la versione di Gradle nel progetto: `gradlew` la scarica la prima volta e poi la riusa. Chi clona il repository non deve installare Gradle.
cerca: wrapper gradlew gradlew.bat versione gradle fissare senza installare gradle-wrapper.properties
concetto: build.wrapper
livello: base
vedi: maven.wrapper-mvnw, maven.gradle-versione
prova: fermo

I file del wrapper vanno nel repository; per cambiare versione rilancia `gradle wrapper` con quella nuova.

```bash
gradle wrapper --gradle-version 9.0.0
./gradlew build
gradlew.bat build
```

## Controllare la versione di Gradle e di Java {#gradle-versione}
sintassi: ./gradlew --version
cosa: Stampa la versione di Gradle, quelle di Kotlin e Groovy usate dagli script e il JVM che avvia Gradle. Serve quando una build si comporta in modo diverso su due computer.
cerca: versione gradle version jvm launcher kotlin verificare ambiente java home
livello: base
vedi: maven.mvn-versione, maven.gradle-wrapper
prova: fermo

Il JVM che avvia Gradle può essere diverso da quello del toolchain usato per compilare.

```bash
./gradlew --version
gradle --version
```

## Raggruppare più moduli in un progetto Gradle {#gradle-multi}
sintassi: include(":modulo1", ":modulo2") in settings.gradle.kts
cosa: Ogni modulo elencato in `include` è una cartella con il suo `build.gradle.kts`. Un modulo usa l’altro con `implementation(project(":nome"))`.
cerca: multi progetto sottoprogetti include project moduli monorepo core app dipendenza interna
concetto: build.workspace
livello: medio
vedi: maven.multimodulo, maven.gradle-progetto-locale
prova: doc

Il comando `gradle :app:run` lancia un task solo in un modulo.

```kotlin
rootProject.name = "rubrica"
include(":core", ":app")
```
