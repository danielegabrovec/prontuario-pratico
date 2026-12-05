---
catalogo: maven
titolo: Maven e Gradle
descrizione: I due strumenti di build più usati per Java: Maven con il file pom.xml e Gradle con gli script in Kotlin.
---

## Scheda

| Voce | Valore |
|---|---|
| Che cos’è | strumenti che compilano, collaudano e impacchettano progetti Java e gestiscono le dipendenze |
| File di Maven | `pom.xml`, cartella `~/.m2/repository` per i pacchetti scaricati |
| File di Gradle | `build.gradle.kts`, `settings.gradle.kts`, `gradle/libs.versions.toml` |
| Collaudare e impacchettare | `mvn test` · `mvn package` · `gradle build` |
| Wrapper nel progetto | `mvnw` per Maven, `gradlew` per Gradle |
| Registro dei pacchetti | Maven Central (`mavenCentral()` in Gradle) |
| Versioni di riferimento | Maven 3.9, Gradle 9 con Kotlin DSL, Java 25 |
| Prova degli esempi | `pom.xml` e file TOML controllati nella sintassi; comandi e script Gradle da documentazione |

## Fonti

- [Documentazione di Maven](https://maven.apache.org/guides/)
- [Introduzione al ciclo di vita](https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html)
- [Riferimento del POM](https://maven.apache.org/pom.html)
- [Maven Wrapper](https://maven.apache.org/wrapper/)
- [Documentazione di Gradle](https://docs.gradle.org/current/userguide/userguide.html)
- [Gradle: costruire progetti Java](https://docs.gradle.org/current/userguide/building_java_projects.html)
- [Gradle: version catalog](https://docs.gradle.org/current/userguide/version_catalogs.html)
- [Maven Central](https://central.sonatype.com/)
