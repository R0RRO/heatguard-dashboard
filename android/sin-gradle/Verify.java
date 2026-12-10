import jdk.internal.org.objectweb.asm.*; import jdk.internal.org.objectweb.asm.util.*;
import java.nio.file.*; import java.io.*; import java.net.*;
public class Verify { public static void main(String[] a) throws Exception {
  URLClassLoader cl = new URLClassLoader(new URL[]{Paths.get(a[0]).toUri().toURL(), Paths.get(a[1]).toUri().toURL()}, null);
  try (var s = Files.walk(Paths.get(a[0]))) { for (Path p : (Iterable<Path>) s.filter(x -> x.toString().endsWith(".class"))::iterator) {
    StringWriter sw = new StringWriter(); 
    CheckClassAdapter.verify(new ClassReader(Files.readAllBytes(p)), cl, false, new PrintWriter(sw));
    if (sw.toString().length() > 0) System.out.println(p + "\n" + sw.toString().lines().limit(8).reduce("", (x, y) -> x + y + "\n"));
  } } } }
