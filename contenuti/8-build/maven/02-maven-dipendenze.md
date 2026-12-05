---
argomento: maven-dipendenze
titolo: Maven: dipendenze e repository
intro: Dichiarare le librerie, scegliere lo scope, gestire le versioni in un punto solo e vedere che cosa arriva davvero.
---

## Dichiarare una dipendenza {#dipendenza}
sintassi: <dependency> con groupId, artifactId, version
cosa: Ogni libreria è un blocco `dependency` dentro `dependencies`. Alla prima compilazione Maven la scarica da Maven Central in `~/.m2/repository`.
cerca: dependency dipendenza libreria aggiungere maven central jar scaricare gson
concetto: build.aggiungi-dipendenza
livello: base
vedi: maven.coordinate, maven.dependency-tree, maven.gradle-implementation
prova: sintassi

La riga si scrive a mano nel `pom.xml`, copiandola dal sito del pacchetto.

```xml
<dependencies>
  <dependency>
    <groupId>com.google.code.gson</groupId>
    <artifactId>gson</artifactId>
    <version>2.11.0</version>
  </dependency>
</dependencies>
```

## Scegliere lo scope di una dipendenza {#scope}
sintassi: <scope>compile | provided | runtime | test</scope>
cosa: Lo scope dice quando la libreria serve. `compile` (predefinito) sempre; `provided` solo per compilare; `runtime` solo per eseguire; `test` solo per i test.
cerca: scope compile provided runtime test import system classpath ambito dipendenza
livello: base
vedi: maven.dipendenza-test, maven.gradle-implementation
prova: sintassi

`provided` si usa per librerie che l’ambiente fornisce già, come l’API dei servlet.

```xml
<dependencies>
  <dependency>
    <groupId>jakarta.servlet</groupId>
    <artifactId>jakarta.servlet-api</artifactId>
    <version>6.1.0</version>
    <scope>provided</scope>
  </dependency>
  <dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <version>42.7.4</version>
    <scope>runtime</scope>
  </dependency>
</dependencies>
```

## Aggiungere JUnit solo per i test {#dipendenza-test}
sintassi: <scope>test</scope>
cosa: Con lo scope `test` JUnit è disponibile in `src/test/java` ma non finisce nel pacchetto finale. È la dipendenza di sviluppo di Maven.
cerca: junit jupiter test unitari scope test surefire dipendenza sviluppo
concetto: build.dipendenze-sviluppo
livello: base
vedi: java.test-junit, maven.scope, maven.test
prova: sintassi

Il plugin Surefire riconosce da solo JUnit 5: non serve configurarlo.

```xml
<dependencies>
  <dependency>
    <groupId>org.junit.jupiter</groupId>
    <artifactId>junit-jupiter</artifactId>
    <version>5.11.4</version>
    <scope>test</scope>
  </dependency>
</dependencies>
```

## Scrivere la versione una volta con una proprietà {#versione-proprieta}
sintassi: <gson.version>2.11.0</gson.version> · ${gson.version}
cosa: Una proprietà in `properties` si richiama con `${nome}` in tutto il `pom.xml`. Utile quando più dipendenze condividono la stessa versione.
cerca: property proprietà versione variabile placeholder properties centralizzare
livello: medio
vedi: maven.dependency-management
prova: sintassi

Il nome della proprietà è libero: la convenzione è `nome.version`.

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <!-- modelVersion e coordinate del progetto -->
  <properties>
    <gson.version>2.11.0</gson.version>
  </properties>
  <dependencies>
    <dependency>
      <groupId>com.google.code.gson</groupId>
      <artifactId>gson</artifactId>
      <version>${gson.version}</version>
    </dependency>
  </dependencies>
</project>
```

## Gestire le versioni con dependencyManagement {#dependency-management}
sintassi: <dependencyManagement> … </dependencyManagement>
cosa: Fissa le versioni in un punto (di solito il padre) senza aggiungere le librerie. Chi poi dichiara la dipendenza scrive solo `groupId` e `artifactId`.
cerca: dependencyManagement versioni centralizzate padre moduli gestione versione ereditata
livello: medio
vedi: maven.parent, maven.bom
prova: sintassi

Il blocco dichiara solo le versioni: le librerie entrano nel progetto solo se compaiono anche in `dependencies`.

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <!-- coordinate del progetto padre, con packaging pom -->
  <dependencyManagement>
    <dependencies>
      <dependency>
        <groupId>com.google.code.gson</groupId>
        <artifactId>gson</artifactId>
        <version>2.11.0</version>
      </dependency>
    </dependencies>
  </dependencyManagement>
</project>
```

## Importare le versioni di un BOM {#bom}
sintassi: <type>pom</type> <scope>import</scope> in dependencyManagement
cosa: Un BOM è un POM che elenca versioni compatibili di molte librerie. Importandolo scrivi poi le dipendenze senza versione, e restano allineate fra loro.
cerca: bom bill of materials import scope pom jackson spring boot versioni allineate
livello: avanzato
vedi: maven.dependency-management, maven.gradle-platform
prova: sintassi

Per Spring Boot, Jackson e simili il BOM evita incompatibilità fra versioni diverse della stessa famiglia.

```xml
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>com.fasterxml.jackson</groupId>
      <artifactId>jackson-bom</artifactId>
      <version>2.18.2</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>
```

## Vedere l’albero delle dipendenze con Maven {#dependency-tree}
sintassi: mvn dependency:tree
cosa: Stampa tutte le dipendenze del progetto, anche quelle transitive, a livelli. Serve per capire da dove arriva una libreria e per trovare i conflitti di versione.
cerca: tree albero dipendenze transitive conflitti includes plugin dependency
concetto: build.albero-dipendenze
livello: base
vedi: maven.exclusions, maven.gradle-dependencies
prova: fermo

Con `-Dincludes=gruppo:nome` filtri l’albero su una sola libreria.

```bash
mvn dependency:tree
mvn dependency:tree -Dincludes=com.google.code.gson
```

## Trovare dipendenze inutili o mancanti {#dependency-analyze}
sintassi: mvn dependency:analyze
cosa: Confronta il bytecode con il `pom.xml` e segnala le librerie usate ma non dichiarate e quelle dichiarate ma mai usate. Aiuta a tenere il progetto pulito.
cerca: analyze inutilizzate non usate dichiarate mancanti pulizia dipendenze plugin
livello: avanzato
vedi: maven.dependency-tree
prova: fermo

Alcune librerie usate solo a runtime compaiono come inutilizzate: controlla prima di toglierle.

```bash
mvn dependency:analyze
```

## Escludere una dipendenza transitiva {#exclusions}
sintassi: <exclusions><exclusion> … </exclusion></exclusions>
cosa: Dentro una dipendenza, `exclusions` toglie una libreria che arriverebbe per via transitiva. Serve a evitare duplicati o versioni in conflitto.
cerca: exclusions exclude escludere transitiva conflitto duplicato logging commons
livello: avanzato
vedi: maven.dependency-tree
prova: sintassi

Dopo l’esclusione rilancia `mvn dependency:tree` per controllare il risultato.

```xml
<dependency>
  <groupId>com.example</groupId>
  <artifactId>libreria-vecchia</artifactId>
  <version>1.0.0</version>
  <exclusions>
    <exclusion>
      <groupId>commons-logging</groupId>
      <artifactId>commons-logging</artifactId>
    </exclusion>
  </exclusions>
</dependency>
```

## Aggiungere un repository oltre a Maven Central {#repository}
sintassi: <repositories><repository> … </repository></repositories>
cosa: Maven Central è sempre incluso. Se un pacchetto sta altrove, per esempio in un server aziendale, lo indichi con `id` e `url` del repository.
cerca: repository repo url server aziendale nexus artifactory maven central mirror
livello: medio
vedi: maven.repo-locale, maven.gradle-repositories
prova: sintassi

Le credenziali non vanno nel `pom.xml`: stanno in `~/.m2/settings.xml`, alla voce `servers`.

```xml
<repositories>
  <repository>
    <id>repo-aziendale</id>
    <url>https://repo.example.com/maven</url>
  </repository>
</repositories>
```

## Usare il repository locale e lavorare offline {#repo-locale}
sintassi: mvn -o · mvn -U · mvn dependency:go-offline
cosa: I pacchetti scaricati stanno in `~/.m2/repository`. `-o` lavora senza rete, `-U` forza il controllo degli aggiornamenti, `go-offline` scarica prima tutto ciò che serve.
cerca: offline repository locale m2 cache scaricare aggiornare forzare go-offline
livello: medio
vedi: maven.repository
prova: fermo

Se un download resta corrotto, cancella la cartella del pacchetto in `~/.m2/repository` e riprova.

```bash
mvn dependency:go-offline
mvn -o test
mvn -U compile
```

## Vedere gli aggiornamenti disponibili {#versions-updates}
sintassi: mvn versions:display-dependency-updates
cosa: Il plugin `versions` confronta le versioni dichiarate con quelle presenti sul repository e le elenca. Non modifica il `pom.xml`.
cerca: aggiornamenti obsolete versions plugin nuove versioni dipendenze update outdated
concetto: build.dipendenze-obsolete
livello: medio
vedi: maven.dependency-tree
prova: fermo

Per i plugin di build esiste `versions:display-plugin-updates`.

```bash
mvn versions:display-dependency-updates
mvn versions:display-plugin-updates
```
