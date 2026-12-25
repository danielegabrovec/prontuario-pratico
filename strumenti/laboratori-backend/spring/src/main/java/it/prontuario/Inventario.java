package it.prontuario;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class Inventario {
    public static void main(String[] args) {
        var file = Path.of(System.getenv("ATLANTE_FILE")).toAbsolutePath();
        if (!Files.isRegularFile(file) || System.getenv("ATLANTE_API_KEY").length() < 32)
            throw new IllegalStateException("Prepara archivio e chiave");
        var app = new SpringApplication(Inventario.class);
        app.setDefaultProperties(Map.of(
            "server.address", "127.0.0.1",
            "server.port", System.getenv("ATLANTE_HTTP"),
            "spring.datasource.url", "jdbc:sqlite:" + file.toUri().toASCIIString()
                + "?mode=rw&busy_timeout=5000&foreign_keys=on&transaction_mode=IMMEDIATE",
            "spring.datasource.hikari.maximum-pool-size", "4",
            "spring.sql.init.mode", "never",
            "spring.main.banner-mode", "off"));
        app.run(args);
    }
}
