---
argomento: 04-java
titolo: Prova 04-java
---

## sqlite-jdbc {#v-sqlite}
cosa: SQLite.
cerca: jdbc sqlite

```java
import java.sql.DriverManager;

try (var c = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
     var rs = c.createStatement().executeQuery("SELECT COUNT(*) FROM contatti")) {
    rs.next();
    System.out.println(rs.getInt(1));
}
```

## postgresql JDBC {#v-pg}
cosa: PG.
cerca: jdbc postgresql

```java
import java.sql.DriverManager;

try (var c = DriverManager.getConnection(System.getenv("PG_JDBC_URL"));
     var rs = c.createStatement().executeQuery("SELECT COUNT(*) FROM contatti")) {
    rs.next();
    System.out.println(rs.getInt(1));
}
```

## MariaDB JDBC {#v-maria}
cosa: Maria.
cerca: jdbc mariadb

```java
import java.sql.DriverManager;

try (var c = DriverManager.getConnection(System.getenv("MARIADB_JDBC_URL"));
     var rs = c.createStatement().executeQuery("SELECT COUNT(*) FROM contatti")) {
    rs.next();
    System.out.println(rs.getInt(1));
}
```

## H2 {#v-h2}
cosa: H2.
cerca: h2

```java
import java.sql.DriverManager;

try (var c = DriverManager.getConnection("jdbc:h2:mem:prova");
     var rs = c.createStatement().executeQuery("SELECT 1 + 1")) {
    rs.next();
    System.out.println(rs.getInt(1));
}
```

## Hibernate {#v-hibernate}
cosa: JPA.
cerca: hibernate jpa

```java
import jakarta.persistence.*;
import java.util.List;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity(name = "Contatto")
@Table(name = "contatti")
class Contatto {
    @Id Long id;
    String nome;
    Contatto() {}
}

var sf = new Configuration()
    .setProperty("hibernate.connection.url", "jdbc:h2:mem:h")
    .setProperty("hibernate.connection.username", "sa")
    .setProperty("hibernate.hbm2ddl.auto", "create-drop")
    .addAnnotatedClass(Contatto.class)
    .buildSessionFactory();
try (var s = sf.openSession()) {
    var t = s.beginTransaction();
    var c = new Contatto();
    c.id = 1L;
    c.nome = "Anna";
    s.persist(c);
    t.commit();
    List<Contatto> l = s.createSelectionQuery("from Contatto order by id", Contatto.class).getResultList();
    System.out.println(l.size() + " " + l.get(0).nome);
}
sf.close();
```

## MongoDB sync {#v-mongo}
cosa: Mongo.
cerca: mongodb java

```java
import com.mongodb.client.MongoClients;
import org.bson.Document;

try (var cl = MongoClients.create(System.getenv("MONGODB_URI"))) {
    var col = cl.getDatabase("prova").getCollection("c");
    col.insertOne(new Document("nome", "Anna"));
    System.out.println(col.countDocuments());
}
```

## Jedis compila {#v-jedis}
cosa: Solo compila.
cerca: jedis
prova: compila

```java
import redis.clients.jedis.Jedis;

try (var j = new Jedis("localhost", 6379)) {
    j.set("a", "1");
}
```
