package it.prontuario;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
class Accesso extends OncePerRequestFilter {
    private final byte[] chiave = System.getenv("ATLANTE_API_KEY").getBytes(StandardCharsets.UTF_8);

    @Override
    protected void doFilterInternal(HttpServletRequest richiesta, HttpServletResponse risposta,
                                    FilterChain catena) throws ServletException, IOException {
        risposta.setHeader("Cache-Control", "no-store");
        var valore = richiesta.getHeader("X-Laboratorio");
        if (valore == null || !MessageDigest.isEqual(chiave, valore.getBytes(StandardCharsets.UTF_8))) {
            risposta.setStatus(401);
            return;
        }
        catena.doFilter(richiesta, risposta);
    }
}
