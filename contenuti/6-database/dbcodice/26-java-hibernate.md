---
argomento: java-hibernate
titolo: Java con JPA e Hibernate
intro: Hibernate trasforma le righe in oggetti Java e li salva con le annotazioni di JPA. Gli esempi usano H2 in memoria; nei frammenti le entità sono classi annidate, quindi `@Entity(name = "Contatto")` serve per scrivere le query con il nome semplice.
---

## Configurare Hibernate e aprire il database {#java-jpa-config}
sintassi: new Configuration().setProperty("hibernate.connection.url", url).addAnnotatedClass(Entita.class).buildSessionFactory()
cosa: `Configuration` raccoglie URL, utente e classi entità; `buildSessionFactory()` crea la `SessionFactory`, costosa da creare e quindi unica. Con `create-drop` le tabelle nascono dalle entità.
cerca: SessionFactory Configuration hbm2ddl.auto create-drop buildSessionFactory addAnnotatedClass persistence.xml configurare
concetto: dbcodice.connetti
livello: medio
vedi: dbcodice.java-h2-memoria, dbcodice.java-jpa-entita

Una `SessionFactory` per tutto il programma; ogni operazione apre la sua `Session`. In produzione `hbm2ddl.auto` va tolto e lo schema si gestisce con le migrazioni.

```java prepara
@Entity(name = "Contatto")
@Table(name = "contatti")
static class Contatto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String nome;
    String citta;
}
```

```java
import jakarta.persistence.*;
import org.hibernate.*;
import org.hibernate.cfg.Configuration;

try (SessionFactory sf = new Configuration()
        .setProperty("hibernate.connection.url", "jdbc:h2:mem:prova")
        .setProperty("hibernate.connection.username", "sa")
        .setProperty("hibernate.hbm2ddl.auto", "create-drop")
        .addAnnotatedClass(Contatto.class)
        .buildSessionFactory()) {
    System.out.println(sf.getMetamodel().getEntities().size() + " entità");
}
```

```uscita
1 entità
```

## Descrivere una tabella con una entità {#java-jpa-entita}
sintassi: @Entity · @Table(name = "…") · @Id @GeneratedValue · @Column(nullable = false, length = 60) · @Transient
cosa: Una classe con `@Entity` e un campo `@Id` diventa una tabella. `@Column` ne regola le colonne, `@GeneratedValue` fa assegnare l’id al database e `@Transient` esclude un campo.
cerca: Entity Table Id GeneratedValue Column Transient annotazioni JPA tabella mapping chiave primaria
concetto: dbcodice.modello
livello: base
vedi: dbcodice.java-jpa-config, dbcodice.cs-ef-modello

Hibernate vuole un costruttore senza argomenti: se non ne scrivi nessuno, quello predefinito va bene.

```java prepara
static SessionFactory apri(Class<?> entita) {
    return new Configuration()
        .setProperty("hibernate.connection.url", "jdbc:h2:mem:prova")
        .setProperty("hibernate.connection.username", "sa")
        .setProperty("hibernate.hbm2ddl.auto", "create-drop")
        .addAnnotatedClass(entita)
        .buildSessionFactory();
}
```

```java
import jakarta.persistence.*;
import org.hibernate.*;
import org.hibernate.cfg.Configuration;

@Entity(name = "Contatto")
@Table(name = "contatti")
class Contatto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @Column(nullable = false, length = 60) String nome;
    @Transient String appunti;
}

try (SessionFactory sf = apri(Contatto.class)) {
    sf.getMetamodel().entity(Contatto.class).getAttributes().stream().map(a -> a.getName()).sorted().forEach(System.out::println);
}
```

```uscita
id
nome
```

## Salvare un oggetto con persist {#java-jpa-persist}
sintassi: sf.inTransaction(s -> s.persist(oggetto))
cosa: `persist` segna l’oggetto come nuovo; la transazione, aperta e chiusa da `inTransaction`, lo scrive. Subito dopo il campo `@Id` è riempito con l’id assegnato.
cerca: persist inTransaction Session insert salvare oggetto nuovo id generato commit transazione
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.java-inserisci, dbcodice.cs-ef-inserisci

`inTransaction` fa il commit se il blocco termina e il rollback se lancia un’eccezione.

```java prepara
@Entity(name = "Contatto")
@Table(name = "contatti")
static class Contatto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String nome;
    String citta;

    Contatto() {}

    Contatto(String nome, String citta) {
        this.nome = nome;
        this.citta = citta;
    }
}

static SessionFactory apri() {
    SessionFactory sf = new Configuration()
        .setProperty("hibernate.connection.url", "jdbc:h2:mem:rubrica")
        .setProperty("hibernate.connection.username", "sa")
        .setProperty("hibernate.hbm2ddl.auto", "create-drop")
        .addAnnotatedClass(Contatto.class)
        .buildSessionFactory();
    sf.inTransaction(s -> {
        s.persist(new Contatto("Anna", "Roma"));
        s.persist(new Contatto("Marco", "Milano"));
        s.persist(new Contatto("Giulia", "Torino"));
        s.persist(new Contatto("Luca", "Milano"));
    });
    return sf;
}
```

```java
import jakarta.persistence.*;
import org.hibernate.*;
import org.hibernate.cfg.Configuration;

try (SessionFactory sf = apri()) {
    Contatto nuovo = new Contatto("Irene", "Genova");
    sf.inTransaction(s -> s.persist(nuovo));
    System.out.println("id nuovo: " + nuovo.id);
}
```

```uscita
id nuovo: 5
```

## Leggere un oggetto per id con find {#java-jpa-find}
sintassi: session.find(Entita.class, id)
cosa: `find` legge una riga per chiave primaria e restituisce l’oggetto, o `null` se non esiste. Una seconda `find` con lo stesso id nella stessa sessione non rilegge il database.
cerca: find getReference chiave primaria per id null non trovato cache Session
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.java-per-id, dbcodice.cs-ef-per-id

`getReference` restituisce un segnaposto senza leggere subito la riga: lancia un errore solo quando lo usi, se l’id non c’è.

```java prepara
@Entity(name = "Contatto")
@Table(name = "contatti")
static class Contatto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String nome;
    String citta;

    Contatto() {}

    Contatto(String nome, String citta) {
        this.nome = nome;
        this.citta = citta;
    }
}

static SessionFactory apri() {
    SessionFactory sf = new Configuration()
        .setProperty("hibernate.connection.url", "jdbc:h2:mem:rubrica")
        .setProperty("hibernate.connection.username", "sa")
        .setProperty("hibernate.hbm2ddl.auto", "create-drop")
        .addAnnotatedClass(Contatto.class)
        .buildSessionFactory();
    sf.inTransaction(s -> {
        s.persist(new Contatto("Anna", "Roma"));
        s.persist(new Contatto("Marco", "Milano"));
        s.persist(new Contatto("Giulia", "Torino"));
        s.persist(new Contatto("Luca", "Milano"));
    });
    return sf;
}
```

```java
import jakarta.persistence.*;
import org.hibernate.*;
import org.hibernate.cfg.Configuration;

try (SessionFactory sf = apri(); Session s = sf.openSession()) {
    Contatto giulia = s.find(Contatto.class, 3L);
    Contatto nessuno = s.find(Contatto.class, 99L);
    System.out.println(giulia.nome + " " + giulia.citta);
    System.out.println(nessuno == null);
}
```

```uscita
Giulia Torino
true
```

## Cercare con una query HQL e i parametri {#java-jpa-hql}
sintassi: session.createSelectionQuery("from Entita where campo = :nome", Entita.class).setParameter("nome", valore).getResultList()
cosa: HQL è come SQL ma parla di classi e campi invece di tabelle e colonne. I valori passano con `:nome` e `setParameter`, mai incollati nel testo.
cerca: HQL JPQL createSelectionQuery createQuery setParameter getResultList query named parameter where
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.java-per-id, dbcodice.cs-ef-tutte

`createSelectionQuery` è per le `SELECT`; per `UPDATE` e `DELETE` si usa `createMutationQuery`.

```java prepara
@Entity(name = "Contatto")
@Table(name = "contatti")
static class Contatto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String nome;
    String citta;

    Contatto() {}

    Contatto(String nome, String citta) {
        this.nome = nome;
        this.citta = citta;
    }
}

static SessionFactory apri() {
    SessionFactory sf = new Configuration()
        .setProperty("hibernate.connection.url", "jdbc:h2:mem:rubrica")
        .setProperty("hibernate.connection.username", "sa")
        .setProperty("hibernate.hbm2ddl.auto", "create-drop")
        .addAnnotatedClass(Contatto.class)
        .buildSessionFactory();
    sf.inTransaction(s -> {
        s.persist(new Contatto("Anna", "Roma"));
        s.persist(new Contatto("Marco", "Milano"));
        s.persist(new Contatto("Giulia", "Torino"));
        s.persist(new Contatto("Luca", "Milano"));
    });
    return sf;
}
```

```java
import jakarta.persistence.*;
import java.util.List;
import org.hibernate.*;
import org.hibernate.cfg.Configuration;

try (SessionFactory sf = apri(); Session s = sf.openSession()) {
    List<Contatto> milano = s.createSelectionQuery("from Contatto where citta = :citta order by nome", Contatto.class)
        .setParameter("citta", "Milano")
        .getResultList();
    milano.forEach(c -> System.out.println(c.nome));
}
```

```uscita
Luca
Marco
```

## Aggiornare un oggetto senza scrivere UPDATE {#java-jpa-aggiorna}
sintassi: sf.inTransaction(s -> { Entita e = s.find(…); e.campo = valore; })
cosa: Un oggetto letto dentro la sessione è «gestito»: se cambi un campo, al commit Hibernate se ne accorge (dirty checking) e scrive l’`UPDATE` da solo. Non esiste un metodo `update`.
cerca: dirty checking UPDATE automatico entità gestita modificare campo flush commit merge aggiornare
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.java-aggiorna, dbcodice.cs-ef-aggiorna

Fuori dalla sessione (oggetto «detached») le modifiche non vengono viste: servono `merge` o una nuova `find`.

```java prepara
@Entity(name = "Contatto")
@Table(name = "contatti")
static class Contatto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String nome;
    String citta;

    Contatto() {}

    Contatto(String nome, String citta) {
        this.nome = nome;
        this.citta = citta;
    }
}

static SessionFactory apri() {
    SessionFactory sf = new Configuration()
        .setProperty("hibernate.connection.url", "jdbc:h2:mem:rubrica")
        .setProperty("hibernate.connection.username", "sa")
        .setProperty("hibernate.hbm2ddl.auto", "create-drop")
        .addAnnotatedClass(Contatto.class)
        .buildSessionFactory();
    sf.inTransaction(s -> {
        s.persist(new Contatto("Anna", "Roma"));
        s.persist(new Contatto("Marco", "Milano"));
        s.persist(new Contatto("Giulia", "Torino"));
        s.persist(new Contatto("Luca", "Milano"));
    });
    return sf;
}
```

```java
import jakarta.persistence.*;
import org.hibernate.*;
import org.hibernate.cfg.Configuration;

try (SessionFactory sf = apri()) {
    sf.inTransaction(s -> {
        Contatto anna = s.find(Contatto.class, 1L);
        anna.citta = "Firenze";
    });
    sf.inSession(s -> System.out.println(s.find(Contatto.class, 1L).citta));
}
```

```uscita
Firenze
```

## Eliminare un oggetto con remove {#java-jpa-elimina}
sintassi: s.remove(oggetto)
cosa: `remove` segna l’oggetto gestito per l’eliminazione: la riga sparisce al commit. Per eliminare per id senza leggere prima, si usa una query HQL `delete`.
cerca: remove delete elimina entità createMutationQuery cancellare riga oggetto gestito
concetto: dbcodice.elimina
livello: base
vedi: dbcodice.java-elimina, dbcodice.cs-ef-elimina

`remove` vuole un oggetto gestito: si fa prima una `find`, a meno di usare `getReference`.

```java prepara
@Entity(name = "Contatto")
@Table(name = "contatti")
static class Contatto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String nome;
    String citta;

    Contatto() {}

    Contatto(String nome, String citta) {
        this.nome = nome;
        this.citta = citta;
    }
}

static SessionFactory apri() {
    SessionFactory sf = new Configuration()
        .setProperty("hibernate.connection.url", "jdbc:h2:mem:rubrica")
        .setProperty("hibernate.connection.username", "sa")
        .setProperty("hibernate.hbm2ddl.auto", "create-drop")
        .addAnnotatedClass(Contatto.class)
        .buildSessionFactory();
    sf.inTransaction(s -> {
        s.persist(new Contatto("Anna", "Roma"));
        s.persist(new Contatto("Marco", "Milano"));
        s.persist(new Contatto("Giulia", "Torino"));
        s.persist(new Contatto("Luca", "Milano"));
    });
    return sf;
}
```

```java
import jakarta.persistence.*;
import org.hibernate.*;
import org.hibernate.cfg.Configuration;

try (SessionFactory sf = apri()) {
    sf.inTransaction(s -> s.remove(s.find(Contatto.class, 4L)));
    sf.inSession(s -> System.out.println(s.createSelectionQuery("select count(c) from Contatto c", Long.class).getSingleResult()));
}
```

```uscita
3
```

## Fare più scritture tutto o niente {#java-jpa-transazione}
sintassi: sf.inTransaction(s -> { … }) · session.beginTransaction() · tx.commit() · tx.rollback()
cosa: Dentro `inTransaction` tutte le scritture sono un blocco unico: se il codice lancia un’eccezione Hibernate fa il rollback e rilancia l’eccezione. Niente resta a metà.
cerca: inTransaction beginTransaction commit rollback transazione atomica eccezione annulla Hibernate
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.java-transazione, dbcodice.cs-ef-transazione

Con la `Session` aperta a mano usi `beginTransaction()`, `commit()` e, in un `catch`, `rollback()`.

```java prepara
@Entity(name = "Contatto")
@Table(name = "contatti")
static class Contatto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String nome;
    String citta;

    Contatto() {}

    Contatto(String nome, String citta) {
        this.nome = nome;
        this.citta = citta;
    }
}

static SessionFactory apri() {
    SessionFactory sf = new Configuration()
        .setProperty("hibernate.connection.url", "jdbc:h2:mem:rubrica")
        .setProperty("hibernate.connection.username", "sa")
        .setProperty("hibernate.hbm2ddl.auto", "create-drop")
        .addAnnotatedClass(Contatto.class)
        .buildSessionFactory();
    sf.inTransaction(s -> {
        s.persist(new Contatto("Anna", "Roma"));
        s.persist(new Contatto("Marco", "Milano"));
        s.persist(new Contatto("Giulia", "Torino"));
        s.persist(new Contatto("Luca", "Milano"));
    });
    return sf;
}
```

```java
import jakarta.persistence.*;
import org.hibernate.*;
import org.hibernate.cfg.Configuration;

try (SessionFactory sf = apri()) {
    try {
        sf.inTransaction(s -> {
            s.persist(new Contatto("Provvisorio", "Roma"));
            throw new IllegalStateException("errore a metà");
        });
    } catch (IllegalStateException e) {
        System.out.println("annullata: " + e.getMessage());
    }
    sf.inSession(s -> System.out.println(s.createSelectionQuery("select count(c) from Contatto c", Long.class).getSingleResult()));
}
```

```uscita
annullata: errore a metà
4
```

## Collegare due entità con una relazione {#java-jpa-relazioni}
sintassi: @ManyToOne Gruppo gruppo · @OneToMany(mappedBy = "gruppo") List<Contatto> contatti · join fetch
cosa: `@ManyToOne` sta dalla parte della chiave esterna, `@OneToMany(mappedBy = …)` dall’altra. Le liste si caricano solo quando le usi: con `join fetch` le porti con la query, in un solo `JOIN`.
cerca: ManyToOne OneToMany mappedBy join fetch LAZY relazione uno a molti LazyInitializationException N+1
concetto: dbcodice.relazione
livello: medio
vedi: dbcodice.java-join, dbcodice.cs-ef-include

Leggere la lista fuori dalla sessione dà `LazyInitializationException`: caricala con `join fetch` prima di chiudere.

```java prepara
@Entity(name = "Gruppo")
@Table(name = "gruppi")
static class Gruppo {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String nome;
    @OneToMany(mappedBy = "gruppo") List<Contatto> contatti = new ArrayList<>();

    Gruppo() {}

    Gruppo(String nome) { this.nome = nome; }
}

@Entity(name = "Contatto")
@Table(name = "contatti")
static class Contatto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String nome;
    @ManyToOne Gruppo gruppo;

    Contatto() {}

    Contatto(String nome, Gruppo gruppo) {
        this.nome = nome;
        this.gruppo = gruppo;
    }
}

static SessionFactory apri() {
    SessionFactory sf = new Configuration()
        .setProperty("hibernate.connection.url", "jdbc:h2:mem:rubrica")
        .setProperty("hibernate.connection.username", "sa")
        .setProperty("hibernate.hbm2ddl.auto", "create-drop")
        .addAnnotatedClass(Gruppo.class)
        .addAnnotatedClass(Contatto.class)
        .buildSessionFactory();
    sf.inTransaction(s -> {
        Gruppo famiglia = new Gruppo("Famiglia");
        Gruppo lavoro = new Gruppo("Lavoro");
        s.persist(famiglia);
        s.persist(lavoro);
        s.persist(new Contatto("Anna", famiglia));
        s.persist(new Contatto("Marco", lavoro));
        s.persist(new Contatto("Luca", lavoro));
    });
    return sf;
}
```

```java
import jakarta.persistence.*;
import java.util.*;
import org.hibernate.*;
import org.hibernate.cfg.Configuration;

try (SessionFactory sf = apri(); Session s = sf.openSession()) {
    var gruppi = s.createSelectionQuery("select distinct g from Gruppo g join fetch g.contatti order by g.nome", Gruppo.class).getResultList();
    for (Gruppo g : gruppi) {
        System.out.println(g.nome + ": " + g.contatti.stream().map(c -> c.nome).sorted().toList());
    }
}
```

```uscita
Famiglia: [Anna]
Lavoro: [Luca, Marco]
```

## Leggere i risultati a pagine {#java-jpa-pagina}
sintassi: query.setFirstResult(salto).setMaxResults(dimensione)
cosa: `setFirstResult` salta le righe delle pagine precedenti e `setMaxResults` ne prende una pagina: Hibernate scrive `LIMIT` e `OFFSET` (o l’equivalente del database). Serve sempre un `order by`.
cerca: setFirstResult setMaxResults paginazione pagina LIMIT OFFSET order by elenco lungo Hibernate
concetto: dbcodice.pagina
livello: base
vedi: dbcodice.java-pagina, dbcodice.cs-ef-pagina

Con una `join fetch` su una lista Hibernate pagina in memoria e lo segnala nel log: pagina prima gli id e poi carica i figli.

```java prepara
@Entity(name = "Contatto")
@Table(name = "contatti")
static class Contatto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String nome;
    String citta;

    Contatto() {}

    Contatto(String nome, String citta) {
        this.nome = nome;
        this.citta = citta;
    }
}

static SessionFactory apri() {
    SessionFactory sf = new Configuration()
        .setProperty("hibernate.connection.url", "jdbc:h2:mem:rubrica")
        .setProperty("hibernate.connection.username", "sa")
        .setProperty("hibernate.hbm2ddl.auto", "create-drop")
        .addAnnotatedClass(Contatto.class)
        .buildSessionFactory();
    sf.inTransaction(s -> {
        s.persist(new Contatto("Anna", "Roma"));
        s.persist(new Contatto("Marco", "Milano"));
        s.persist(new Contatto("Giulia", "Torino"));
        s.persist(new Contatto("Luca", "Milano"));
    });
    return sf;
}
```

```java
import jakarta.persistence.*;
import org.hibernate.*;
import org.hibernate.cfg.Configuration;

int pagina = 2, dimensione = 2;
try (SessionFactory sf = apri(); Session s = sf.openSession()) {
    s.createSelectionQuery("from Contatto order by nome", Contatto.class)
        .setFirstResult((pagina - 1) * dimensione)
        .setMaxResults(dimensione)
        .getResultList()
        .forEach(c -> System.out.println(c.nome));
}
```

```uscita
Luca
Marco
```

## Contare e raggruppare in HQL {#java-jpa-aggregazione}
sintassi: select c.campo, count(c) from Entita c group by c.campo having count(c) > 1
cosa: HQL ha `count`, `sum`, `avg`, `max` e `group by` come SQL. Con più colonne nel `select` ogni riga del risultato è un array `Object[]`; per una sola colonna ottieni direttamente il valore.
cerca: HQL group by having count sum avg max Object[] aggregazione raggruppare createSelectionQuery
concetto: dbcodice.aggregazione
livello: medio
vedi: dbcodice.java-conta, dbcodice.cs-ef-raggruppa

Con Java 16 o più puoi scrivere `select new Riepilogo(c.citta, count(c))` e ricevere un `record` al posto di `Object[]`.

```java prepara
@Entity(name = "Contatto")
@Table(name = "contatti")
static class Contatto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String nome;
    String citta;

    Contatto() {}

    Contatto(String nome, String citta) {
        this.nome = nome;
        this.citta = citta;
    }
}

static SessionFactory apri() {
    SessionFactory sf = new Configuration()
        .setProperty("hibernate.connection.url", "jdbc:h2:mem:rubrica")
        .setProperty("hibernate.connection.username", "sa")
        .setProperty("hibernate.hbm2ddl.auto", "create-drop")
        .addAnnotatedClass(Contatto.class)
        .buildSessionFactory();
    sf.inTransaction(s -> {
        s.persist(new Contatto("Anna", "Roma"));
        s.persist(new Contatto("Marco", "Milano"));
        s.persist(new Contatto("Giulia", "Torino"));
        s.persist(new Contatto("Luca", "Milano"));
    });
    return sf;
}
```

```java
import jakarta.persistence.*;
import org.hibernate.*;
import org.hibernate.cfg.Configuration;

try (SessionFactory sf = apri(); Session s = sf.openSession()) {
    var righe = s.createSelectionQuery("select c.citta, count(c) from Contatto c group by c.citta having count(c) > 1", Object[].class).getResultList();
    for (Object[] riga : righe) {
        System.out.println(riga[0] + ": " + riga[1]);
    }
}
```

```uscita
Milano: 2
```

## Accorgersi di una modifica concorrente {#java-jpa-versione}
sintassi: @Version int versione · catch (PersistenceException e)
cosa: Un campo `@Version` aumenta a ogni modifica e finisce nel `WHERE` dell’`UPDATE`. Se un altro ha già salvato, nessuna riga cambia e Hibernate lancia un’eccezione: niente modifiche perse in silenzio.
cerca: Version OptimisticLockException lock ottimistico StaleObjectStateException conflitto modifica concorrente
concetto: dbcodice.concorrenza
livello: avanzato
vedi: dbcodice.cs-ef-concorrenza

Se ricevi l’eccezione, rileggi l’oggetto e riprova l’operazione o chiedi all’utente.

```java prepara
@Entity(name = "Contatto")
@Table(name = "contatti")
static class Contatto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @Version int versione;
    String nome;
    String citta;

    Contatto() {}

    Contatto(String nome, String citta) {
        this.nome = nome;
        this.citta = citta;
    }
}

static SessionFactory apri() {
    SessionFactory sf = new Configuration()
        .setProperty("hibernate.connection.url", "jdbc:h2:mem:rubrica")
        .setProperty("hibernate.connection.username", "sa")
        .setProperty("hibernate.hbm2ddl.auto", "create-drop")
        .addAnnotatedClass(Contatto.class)
        .buildSessionFactory();
    sf.inTransaction(s -> s.persist(new Contatto("Anna", "Roma")));
    return sf;
}
```

```java
import jakarta.persistence.*;
import jakarta.persistence.Version;
import org.hibernate.*;
import org.hibernate.cfg.Configuration;

try (SessionFactory sf = apri(); Session a = sf.openSession(); Session b = sf.openSession()) {
    Contatto daA = a.find(Contatto.class, 1L);
    Contatto daB = b.find(Contatto.class, 1L);
    a.beginTransaction(); daA.citta = "Firenze"; a.getTransaction().commit();
    b.beginTransaction(); daB.citta = "Pisa";
    try { b.getTransaction().commit(); }
    catch (PersistenceException e) { System.out.println("modificato da un altro"); }
}
```

```uscita
modificato da un altro
```

## Inserire molte righe con flush e clear {#java-jpa-blocchi}
sintassi: hibernate.jdbc.batch_size · if (i % 50 == 0) { s.flush(); s.clear(); }
cosa: Ogni oggetto salvato resta in memoria nella sessione. Ogni tanto `flush` scrive i comandi e `clear` svuota la sessione; con `hibernate.jdbc.batch_size` Hibernate raggruppa gli `INSERT` in batch JDBC.
cerca: batch_size flush clear bulk insert inserimento massivo StatelessSession memoria OutOfMemory migliaia
concetto: dbcodice.inserisci-blocchi
livello: avanzato
vedi: dbcodice.java-blocchi, dbcodice.cs-ef-blocchi

Il batch JDBC non funziona con `GenerationType.IDENTITY`: usa una sequenza (`@GeneratedValue` senza strategia), come qui.

```java prepara
@Entity(name = "Prova")
@Table(name = "prove")
static class Prova {
    @Id @GeneratedValue Long id;
    String nome;

    Prova() {}

    Prova(String nome) { this.nome = nome; }
}

static SessionFactory apri() {
    return new Configuration()
        .setProperty("hibernate.connection.url", "jdbc:h2:mem:rubrica")
        .setProperty("hibernate.connection.username", "sa")
        .setProperty("hibernate.hbm2ddl.auto", "create-drop")
        .setProperty("hibernate.jdbc.batch_size", "50")
        .addAnnotatedClass(Prova.class)
        .buildSessionFactory();
}
```

```java
import jakarta.persistence.*;
import org.hibernate.*;
import org.hibernate.cfg.Configuration;

try (SessionFactory sf = apri()) {
    sf.inTransaction(s -> {
        for (int i = 1; i <= 1000; i++) {
            s.persist(new Prova("Prova " + i));
            if (i % 50 == 0) { s.flush(); s.clear(); }
        }
    });
    sf.inSession(s -> System.out.println(s.createSelectionQuery("select count(p) from Prova p", Long.class).getSingleResult()));
}
```

```uscita
1000
```
