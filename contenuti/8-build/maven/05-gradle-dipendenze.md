---
argomento: gradle-dipendenze
titolo: Gradle: dipendenze e version catalog
intro: Dichiarare le librerie con le configurazioni di Gradle, raccogliere le versioni in un catalogo e ispezionare l’albero.
---

## Aggiungere una libreria con implementation {#gradle-implementation}
sintassi: implementation("gruppo:nome:versione")
cosa: `implementation` aggiunge la libreria al compilatore e all’esecuzione del modulo, ma non la mostra ai moduli che lo usano. È la scelta normale.
cerca: implementation dipendenza libreria aggiungere dependencies gradle coordinate gson
concetto: build.aggiungi-dipendenza
livello: base
vedi: maven.dipendenza, maven.gradle-configurazioni, maven.gradle-api
prova: doc

Le coordinate si scrivono su una riga sola, con i due punti fra gruppo, nome e versione.

```kotlin
dependencies {
    implementation("com.google.code.gson:gson:2.11.0")
}
```

## Aggiungere JUnit per i test {#gradle-test-implementation}
sintassi: testImplementation(...) · tasks.test { useJUnitPlatform() }
cosa: `testImplementation` rende la libreria disponibile solo nei test. In Gradle 9 devi dichiarare anche il launcher di JUnit e attivare la piattaforma JUnit nel task `test`.
cerca: junit jupiter test gradle testImplementation useJUnitPlatform launcher bom dipendenza sviluppo
concetto: build.dipendenze-sviluppo
livello: base
vedi: java.test-junit, maven.dipendenza-test, maven.gradle-test
prova: doc

Il BOM di JUnit porta la versione giusta anche al launcher.

```kotlin
dependencies {
    testImplementation(platform("org.junit:junit-bom:5.11.4"))
    testImplementation("org.junit.jupiter:junit-jupiter")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.test {
    useJUnitPlatform()
}
```

## Scegliere la configurazione di una dipendenza {#gradle-configurazioni}
sintassi: implementation · compileOnly · runtimeOnly · testImplementation
cosa: Ogni configurazione dice quando serve la libreria. `compileOnly` solo per compilare (come `provided` di Maven), `runtimeOnly` solo per eseguire (come `runtime`).
cerca: configurazioni compileOnly runtimeOnly testRuntimeOnly scope provided runtime classpath
livello: medio
vedi: maven.scope, maven.gradle-implementation
prova: doc

Gradle non ha uno scope `compile`: per esporre una libreria ai moduli che usano il tuo si usa `api`.

```kotlin
dependencies {
    implementation("com.google.code.gson:gson:2.11.0")
    compileOnly("jakarta.servlet:jakarta.servlet-api:6.1.0")
    runtimeOnly("org.postgresql:postgresql:42.7.4")
    testImplementation("org.junit.jupiter:junit-jupiter:5.11.4")
}
```

## Esporre una dipendenza con api {#gradle-api}
sintassi: api("gruppo:nome:versione")
cosa: Con il plugin `java-library`, `api` rende la libreria visibile anche a chi dipende dal tuo modulo. Usalo solo per tipi che compaiono nelle tue classi pubbliche.
cerca: api implementation java-library esporre transitiva visibile moduli libreria compile classpath
livello: medio
vedi: maven.gradle-java-library, maven.gradle-implementation
prova: doc

Nel dubbio scegli `implementation`: tiene i moduli più indipendenti e le compilazioni più veloci.

```kotlin
plugins {
    `java-library`
}

dependencies {
    api("com.google.code.gson:gson:2.11.0")
    implementation("org.slf4j:slf4j-api:2.0.16")
}
```

## Raccogliere le versioni in un version catalog {#gradle-version-catalog}
sintassi: gradle/libs.versions.toml con [versions] [libraries] [plugins]
cosa: Il file `gradle/libs.versions.toml` elenca versioni, librerie e plugin con un nome. Gradle lo legge da solo: nessuna configurazione da aggiungere.
cerca: version catalog libs.versions.toml toml versions libraries plugins catalogo versioni centralizzare
livello: medio
vedi: maven.gradle-catalogo-uso, maven.dependency-management
prova: sintassi

Con `version.ref` più librerie dello stesso gruppo condividono una versione.

```toml
[versions]
gson = "2.11.0"
junit = "5.11.4"

[libraries]
gson = { module = "com.google.code.gson:gson", version.ref = "gson" }
junit-jupiter = { module = "org.junit.jupiter:junit-jupiter", version.ref = "junit" }

[plugins]
kotlin-jvm = { id = "org.jetbrains.kotlin.jvm", version = "2.2.0" }
```

## Usare il catalogo nello script {#gradle-catalogo-uso}
sintassi: implementation(libs.nome) · alias(libs.plugins.nome)
cosa: Il catalogo diventa l’oggetto `libs`: ogni libreria è una proprietà con suggerimenti dell’editor. I trattini del nome diventano punti.
cerca: libs catalogo uso alias plugins accessor typesafe libs.versions get versione
livello: medio
vedi: maven.gradle-version-catalog
prova: doc

`libs.versions.gson.get()` restituisce il numero di versione come testo.

```kotlin
plugins {
    alias(libs.plugins.kotlin.jvm)
}

dependencies {
    implementation(libs.gson)
    testImplementation(libs.junit.jupiter)
}
```

## Allineare le versioni con un BOM {#gradle-platform}
sintassi: implementation(platform("gruppo:bom:versione"))
cosa: `platform` importa un BOM: le librerie della stessa famiglia si scrivono poi senza versione. È l’equivalente di `dependencyManagement` con `import` di Maven.
cerca: platform bom bill of materials jackson spring versioni allineate enforcedPlatform
livello: avanzato
vedi: maven.bom, maven.gradle-implementation
prova: doc

Con `enforcedPlatform` le versioni del BOM prevalgono anche su quelle richieste da altre librerie.

```kotlin
dependencies {
    implementation(platform("com.fasterxml.jackson:jackson-bom:2.18.2"))
    implementation("com.fasterxml.jackson.core:jackson-databind")
}
```

## Dipendere da un altro modulo {#gradle-progetto-locale}
sintassi: implementation(project(":modulo"))
cosa: In un progetto multimodulo `project(":nome")` fa dipendere un modulo da un altro. Gradle compila prima il modulo richiesto.
cerca: project modulo dipendenza interna locale multi progetto core app sottoprogetto
concetto: build.dipendenza-locale
livello: medio
vedi: maven.gradle-multi, dotnet.add-reference
prova: doc

Il nome comincia con i due punti: indica il percorso del modulo dalla radice.

```kotlin
dependencies {
    implementation(project(":core"))
}
```

## Indicare da dove scaricare le librerie {#gradle-repositories}
sintassi: repositories { mavenCentral() }
cosa: Il blocco `repositories` elenca i server dove Gradle cerca le dipendenze, nell’ordine scritto. `mavenCentral()` è quello pubblico; con `maven { url }` ne aggiungi altri.
cerca: repositories mavenCentral maven url repository server aziendale google scaricare
livello: base
vedi: maven.repository
prova: doc

Senza `repositories` Gradle non trova nessuna libreria.

```kotlin
repositories {
    mavenCentral()
    maven {
        url = uri("https://repo.example.com/maven")
    }
}
```

## Vedere l’albero delle dipendenze con Gradle {#gradle-dependencies}
sintassi: gradle dependencies [--configuration nome]
cosa: Stampa le dipendenze del modulo come albero, con le versioni scelte. Con `--configuration runtimeClasspath` vedi solo quelle che servono a eseguire l’app.
cerca: dependencies albero tree transitive configurazione classpath runtimeClasspath versioni conflitti
concetto: build.albero-dipendenze
livello: base
vedi: maven.dependency-tree, maven.gradle-insight
prova: fermo

In un progetto con più moduli indica il modulo: `gradle :app:dependencies`.

```bash
gradle dependencies
gradle :app:dependencies --configuration runtimeClasspath
```

## Capire da dove arriva una dipendenza {#gradle-insight}
sintassi: gradle dependencyInsight --dependency nome
cosa: Mostra perché una libreria è nel progetto e quale versione vince in caso di conflitto, risalendo il percorso fino alla dipendenza che l’ha richiesta.
cerca: dependencyInsight conflitto versione perché transitiva percorso risolvere diagnosi gradle
livello: avanzato
vedi: maven.gradle-dependencies
prova: fermo

Con `runtimeClasspath` esamini ciò che serve all’esecuzione, con `compileClasspath` ciò che serve a compilare.

```bash
gradle dependencyInsight --dependency gson --configuration runtimeClasspath
```
