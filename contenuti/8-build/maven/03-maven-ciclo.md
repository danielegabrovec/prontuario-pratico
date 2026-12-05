---
argomento: maven-ciclo
titolo: Maven: ciclo di vita e plugin
intro: Compilare, collaudare, impacchettare, eseguire l’app e produrre un JAR eseguibile.
---

## Capire le fasi del ciclo di vita {#ciclo-vita}
sintassi: mvn fase
cosa: Maven esegue le fasi in ordine: `validate`, `compile`, `test`, `package`, `verify`, `install`, `deploy`. Lanciando una fase esegui anche tutte quelle prima.
cerca: lifecycle fasi validate compile test package verify install deploy ordine goal plugin
livello: base
vedi: maven.compile, maven.package, maven.install
prova: fermo

Per esempio `mvn package` compila, esegue i test e poi crea il JAR.

```bash
mvn validate
mvn compile
mvn test
mvn package
mvn verify
```

## Compilare il progetto {#compile}
sintassi: mvn compile
cosa: Compila i sorgenti di `src/main/java` e scrive i `.class` in `target/classes`. Alla prima esecuzione scarica dipendenze e plugin.
cerca: compilare build javac classes target errori compilazione mvn
concetto: build.compila
livello: base
vedi: maven.ciclo-vita, maven.compiler-release
prova: fermo

Con `-q` Maven stampa solo gli errori.

```bash
mvn compile
mvn -q compile
```

## Eseguire i test con mvn test {#test}
sintassi: mvn test
cosa: Compila ed esegue i test di `src/test/java` con il plugin Surefire, poi riassume quanti sono passati o falliti. Un test fallito ferma la build.
cerca: test junit surefire eseguire collaudo risultati falliti mvn test
concetto: build.esegui-test
livello: base
vedi: java.test-esegui, maven.test-uno, maven.dipendenza-test
prova: fermo

I report dettagliati sono in `target/surefire-reports`.

```bash
mvn test
```

## Eseguire un solo test con -Dtest {#test-uno}
sintassi: mvn test -Dtest=Classe#metodo
cosa: Con `-Dtest` Maven esegue solo la classe o il metodo indicato. Accetta anche caratteri jolly, come `*ContattoTest`.
cerca: dtest singolo test classe metodo filtrare surefire jolly eseguire uno
concetto: test.esegui-uno
livello: base
vedi: java.test-esegui-uno, maven.test
prova: fermo

Per più metodi della stessa classe separali con il segno più: `-Dtest=ContattoTest#crea+elimina`.

```bash
mvn test -Dtest=ContattoTest
mvn test -Dtest=ContattoTest#crea
```

## Saltare i test {#skip-tests}
sintassi: mvn package -DskipTests
cosa: `-DskipTests` compila i test ma non li esegue; `-Dmaven.test.skip=true` non li compila nemmeno. Serve quando vuoi solo il pacchetto, in fretta.
cerca: skip tests saltare test veloce package maven.test.skip senza test
livello: base
vedi: maven.package, maven.test
prova: fermo

Non lasciarlo come abitudine: nelle automazioni i test devono girare sempre.

```bash
mvn package -DskipTests
mvn package -Dmaven.test.skip=true
```

## Creare il JAR del progetto {#package}
sintassi: mvn package
cosa: Compila, collauda e impacchetta il progetto in `target/nome-versione.jar`. Quel JAR contiene solo il tuo codice, non le dipendenze.
cerca: package jar impacchettare artefatto target distribuire war build finale
concetto: build.distribuisci
livello: base
vedi: java.modulo-jar, maven.jar-mainclass, maven.shade
prova: fermo

Per avviare il JAR serve ancora il classpath con le librerie, oppure un JAR unico con il plugin Shade.

```bash
mvn package
```

## Installare il pacchetto nel repository locale {#install}
sintassi: mvn install
cosa: Esegue tutto fino a `package` e copia il JAR in `~/.m2/repository`. Altri progetti sul tuo computer possono allora dichiararlo come dipendenza.
cerca: install repository locale m2 condividere libreria progetti locali deploy
livello: medio
vedi: maven.package, maven.repo-locale
prova: fermo

`mvn deploy` è un altro comando: carica il pacchetto su un repository remoto.

```bash
mvn install
```

## Eliminare i file generati con mvn clean {#clean}
sintassi: mvn clean
cosa: Cancella la cartella `target`. Di solito si scrive insieme a un altro comando, per ripartire da zero: `mvn clean package`.
cerca: clean pulire cancellare target rigenerare ricompilare da capo build pulita
concetto: build.pulisci
livello: base
vedi: maven.package
prova: fermo

`clean` è un ciclo di vita a sé: non è incluso in `package`, va scritto.

```bash
mvn clean
mvn clean package
```

## Avviare l’applicazione con il plugin exec {#exec-java}
sintassi: mvn compile exec:java -Dexec.mainClass=Classe
cosa: Il plugin `exec` lancia la classe indicata con il classpath del progetto, senza creare il JAR. Con `-Dexec.args` passi gli argomenti.
cerca: exec java mainClass avviare eseguire app classe principale argomenti exec.args
concetto: build.esegui
livello: medio
vedi: maven.compile, maven.jar-mainclass
prova: fermo

Il plugin non ha bisogno di essere dichiarato nel `pom.xml` per questo uso.

```bash
mvn compile exec:java -Dexec.mainClass=com.example.App
mvn compile exec:java -Dexec.mainClass=com.example.App -Dexec.args="Anna Marco"
```

## Creare un JAR eseguibile con la classe principale {#jar-mainclass}
sintassi: maven-jar-plugin con manifest e mainClass
cosa: Il plugin `jar` scrive nel manifest la classe da avviare, così il JAR parte con `java -jar`. Funziona se le dipendenze sono già sul classpath.
cerca: jar plugin manifest mainClass Main-Class java -jar eseguibile archive classe principale
livello: medio
vedi: java.modulo-jar, maven.shade
prova: sintassi

Il JAR resta senza le librerie: per includerle usa il plugin Shade.

```xml
<build>
  <plugins>
    <plugin>
      <artifactId>maven-jar-plugin</artifactId>
      <version>3.4.2</version>
      <configuration>
        <archive>
          <manifest>
            <mainClass>com.example.App</mainClass>
          </manifest>
        </archive>
      </configuration>
    </plugin>
  </plugins>
</build>
```

## Creare un JAR unico con le dipendenze {#shade}
sintassi: maven-shade-plugin con ManifestResourceTransformer
cosa: Il plugin `shade` copia nel JAR anche le librerie (un «fat JAR») e scrive la classe principale nel manifest. Il risultato parte con `java -jar` ovunque.
cerca: shade fat jar uber jar dipendenze incluse eseguibile unico transformer mainClass
livello: avanzato
vedi: maven.jar-mainclass, maven.package
prova: sintassi

Il plugin si lega da solo alla fase `package`: `mvn package` produce già il JAR unico.

```xml
<plugin>
  <artifactId>maven-shade-plugin</artifactId>
  <version>3.6.0</version>
  <executions>
    <execution><goals><goal>shade</goal></goals></execution>
  </executions>
  <configuration>
    <transformers>
      <transformer implementation="org.apache.maven.plugins.shade.resource.ManifestResourceTransformer">
        <mainClass>com.example.App</mainClass>
      </transformer>
    </transformers>
  </configuration>
</plugin>
```

## Fissare la versione di Maven con il wrapper {#wrapper-mvnw}
sintassi: mvn wrapper:wrapper · ./mvnw comando
cosa: Il wrapper aggiunge al progetto gli script `mvnw` e `mvnw.cmd`. Chi clona il repository usa la versione di Maven scelta da te, anche senza averlo installato.
cerca: wrapper mvnw mvnw.cmd versione maven fissare senza installare clone .mvn
concetto: build.wrapper
livello: medio
vedi: maven.mvn-versione, maven.gradle-wrapper
prova: fermo

Gli script vanno nel repository, insieme alla cartella `.mvn`.

```bash
mvn wrapper:wrapper -Dmaven=3.9.9
./mvnw package
mvnw.cmd package
```
