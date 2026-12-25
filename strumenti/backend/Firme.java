import java.io.File;
import java.lang.classfile.ClassFile;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.jar.JarFile;
import java.util.stream.Collectors;

// Analisi dei file class con JDK 25. Nessuna inizializzazione delle classi del framework.
class Firme {
    public static void main(String[] args) throws Exception {
        var classpath = Files.readString(Path.of(args[0])).strip().split(File.pathSeparator);
        var api = ClassFile.of();
        for (String file : classpath) {
            var nome = Path.of(file).getFileName().toString();
            if (!nome.startsWith("spring-")) continue;
            try (var jar = new JarFile(file)) {
                for (var entry : jar.stream().filter(e -> e.getName().endsWith(".class") &&
                        e.getName().startsWith("org/springframework/")).toList()) {
                    var c = api.parse(jar.getInputStream(entry).readAllBytes());
                    if ((c.flags().flagsMask() & 0x1001) != 1) continue;
                    String tipo = c.thisClass().asInternalName().replace('/','.');
                    if (tipo.contains("$") || tipo.contains(".internal.")) continue;
                    System.out.println(tipo+"\ttipo\t"+nome);
                    for (var m : c.methods()) {
                        if ((m.flags().flagsMask() & 0x1041) != 1) continue;
                        var metodo = m.methodName().stringValue();
                        var firma = m.methodTypeSymbol();
                        var parametri = Arrays.stream(firma.parameterArray())
                            .map(p -> p.displayName()).collect(Collectors.joining(", "));
                        var k = metodo.equals("<init>")?"new":metodo;
                        System.out.println(tipo+"."+k+"\tmetodo\t"+k+"("+parametri+") → "+
                            firma.returnType().displayName()+" · "+nome);
                    }
                }
            }
        }
    }
}
