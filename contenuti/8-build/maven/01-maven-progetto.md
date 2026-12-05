---
argomento: maven-progetto
titolo: Maven: progetto e pom.xml
intro: Creare un progetto Maven, conoscere la struttura delle cartelle e i campi principali del pom.xml.
---

## Generare un progetto da un archetipo {#archetype}
sintassi: mvn archetype:generate -DgroupId=gruppo -DartifactId=nome -DarchetypeArtifactId=archetipo
cosa: Un archetipo è un modello di progetto. Con `maven-archetype-quickstart` ottieni una cartella con `pom.xml`, una classe `App` e un test.
cerca: archetype generate nuovo progetto scaffolding quickstart template mvn init
concetto: build.crea-progetto
livello: base
vedi: maven.struttura, maven.pom-minimo, maven.gradle-init
prova: fermo

Con `-DinteractiveMode=false` il comando non fa domande. Poi adatta il `pom.xml` generato alla tua versione di Java.

```bash
mvn archetype:generate -DgroupId=com.example -DartifactId=rubrica -DarchetypeArtifactId=maven-archetype-quickstart -DinteractiveMode=false
cd rubrica
```

## Conoscere la struttura delle cartelle {#struttura}
sintassi: src/main/java · src/test/java · target
cosa: Maven si aspetta i file in posti precisi: sorgenti in `src/main/java`, test in `src/test/java`, risorse nelle cartelle `resources`. Tutto ciò che produce va in `target`.
cerca: struttura cartelle layout convenzione src main test resources target directory standard
livello: base
vedi: maven.pom-minimo, maven.gradle-struttura
prova: doc

`target` si rigenera da solo: non va nel repository.

```text
rubrica/
  pom.xml
  src/
    main/java/        codice dell'applicazione
    main/resources/   configurazioni e risorse
    test/java/        test
    test/resources/   risorse usate dai test
  target/             file generati
```

## Scrivere un pom.xml minimo {#pom-minimo}
sintassi: <project> … </project>
cosa: Il `pom.xml` descrive il progetto. Servono `modelVersion`, le tre coordinate (`groupId`, `artifactId`, `version`) e, per Java moderno, la versione del compilatore.
cerca: pom.xml project modelVersion esempio minimo configurazione file xml maven
concetto: build.configurazione
livello: base
vedi: maven.coordinate, maven.compiler-release, java.modulo-jar
prova: sintassi

`packaging` vale `jar` se non lo scrivi.

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>rubrica</artifactId>
  <version>1.0-SNAPSHOT</version>
  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
</project>
```

## Capire le coordinate groupId, artifactId, version {#coordinate}
sintassi: <groupId> · <artifactId> · <version>
cosa: Le tre coordinate identificano un pacchetto in tutto il mondo Maven. `groupId` è il gruppo (di solito un dominio al rovescio), `artifactId` il nome, `version` la versione.
cerca: coordinate gav identificatore pacchetto dominio rovescio gruppo nome versione dipendenza
livello: base
vedi: maven.pom-minimo, maven.dipendenza
prova: sintassi

Le stesse tre voci servono per dichiarare una dipendenza da un altro pacchetto.

```xml
<dependency>
  <groupId>com.google.code.gson</groupId>
  <artifactId>gson</artifactId>
  <version>2.11.0</version>
</dependency>
```

## Scegliere la versione di Java del compilatore {#compiler-release}
sintassi: <maven.compiler.release>25</maven.compiler.release>
cosa: La proprietà `maven.compiler.release` dice a `javac` per quale versione di Java compilare. Sostituisce la coppia più vecchia `source` e `target`.
cerca: compiler release source target javac versione java 25 17 21 properties encoding
livello: base
vedi: maven.pom-minimo
prova: sintassi

Il JDK che esegue Maven deve essere uguale o più recente della versione indicata.

```xml
<properties>
  <maven.compiler.release>25</maven.compiler.release>
  <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
</properties>
```

## Scegliere il tipo di pacchetto con packaging {#packaging}
sintassi: <packaging>jar</packaging>
cosa: Dice che cosa produce il progetto: `jar` (predefinito) per applicazioni e librerie, `war` per applicazioni web, `pom` per progetti che raggruppano altri moduli.
cerca: packaging jar war pom tipo artefatto pacchetto produce modulo aggregatore
livello: medio
vedi: maven.multimodulo
prova: sintassi

Un `pom` non contiene codice: serve da contenitore o da genitore.

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>rubrica-web</artifactId>
  <version>1.0.0</version>
  <packaging>war</packaging>
</project>
```

## Distinguere versioni SNAPSHOT e release {#snapshot}
sintassi: <version>1.0-SNAPSHOT</version>
cosa: Il suffisso `-SNAPSHOT` indica una versione in sviluppo, che può cambiare. Una versione senza suffisso è una release: una volta pubblicata non si modifica più.
cerca: snapshot release versione sviluppo instabile numero versione semver pubblicare
livello: medio
vedi: maven.coordinate
prova: sintassi

Maven riscarica gli `SNAPSHOT` ogni giorno; con `-U` forzi il controllo subito.

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>rubrica</artifactId>
  <version>1.2.0-SNAPSHOT</version>
</project>
```

## Controllare la versione di Maven e di Java {#mvn-versione}
sintassi: mvn -v
cosa: Stampa la versione di Maven, la cartella dove è installato e il JDK che sta usando. È il primo controllo quando la compilazione si comporta in modo strano.
cerca: versione mvn version java home jdk installazione verificare ambiente
livello: base
vedi: maven.wrapper-mvnw
prova: fermo

Se Maven usa un JDK sbagliato, controlla la variabile `JAVA_HOME`.

```bash
mvn -v
mvn --version
```

## Vedere il POM effettivo {#effective-pom}
sintassi: mvn help:effective-pom
cosa: Stampa il POM completo che Maven usa davvero, con le impostazioni ereditate dal genitore e dai valori predefiniti. Serve a capire da dove arriva una configurazione.
cerca: effective pom ereditarietà configurazione risultante help plugin debug output
livello: avanzato
vedi: maven.parent
prova: fermo

Con `-Doutput=file.xml` lo scrivi in un file invece che a video.

```bash
mvn help:effective-pom
mvn help:effective-pom -Doutput=effective.xml
```

## Raggruppare più moduli in un progetto Maven {#multimodulo}
sintassi: <packaging>pom</packaging> + <modules>
cosa: Il progetto padre ha `packaging` `pom` e l’elenco dei moduli. Con un solo `mvn package` dalla cartella padre compili tutti i moduli, nell’ordine giusto.
cerca: multimodulo modules aggregatore reactor più moduli progetto padre sottoprogetti
concetto: build.workspace
livello: medio
vedi: maven.parent, maven.pl-modulo, maven.gradle-multi
prova: sintassi

I moduli sono sottocartelle, ognuna con un proprio `pom.xml`.

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>rubrica-parent</artifactId>
  <version>1.0-SNAPSHOT</version>
  <packaging>pom</packaging>
  <modules>
    <module>core</module>
    <module>app</module>
  </modules>
</project>
```

## Ereditare le impostazioni dal progetto padre {#parent}
sintassi: <parent> … </parent>
cosa: Un modulo dichiara il padre con `parent` e ne eredita proprietà, dipendenze gestite e plugin. Gli resta da scrivere solo l’`artifactId`.
cerca: parent ereditare figlio modulo pom genitore groupId version ereditarietà
livello: medio
vedi: maven.multimodulo, maven.dependency-management
prova: sintassi

`groupId` e `version` del modulo, se non li scrivi, sono quelli del padre.

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>com.example</groupId>
    <artifactId>rubrica-parent</artifactId>
    <version>1.0-SNAPSHOT</version>
  </parent>
  <artifactId>core</artifactId>
</project>
```

## Compilare un solo modulo {#pl-modulo}
sintassi: mvn -pl modulo [-am] comando
cosa: Con `-pl` (projects list) agisci solo sul modulo indicato. Con `-am` Maven costruisce anche i moduli da cui dipende; con `-amd` quelli che dipendono da lui.
cerca: pl am amd modulo singolo progetto selezionare reactor multimodulo compilare solo
livello: medio
vedi: maven.multimodulo, maven.package
prova: fermo

Il comando va lanciato dalla cartella del progetto padre.

```bash
mvn -pl app -am package
mvn -pl core test
```
