import jdk.internal.org.objectweb.asm.*;
import java.nio.file.*; import java.util.*;
import static jdk.internal.org.objectweb.asm.Opcodes.*;
/** Reemplaza las lambdas (invokedynamic + LambdaMetafactory) por clases normales, para dx. */
public class Desugar {
  static Path root; static int n = 0;
  public static void main(String[] a) throws Exception {
    root = Paths.get(a[0]);
    List<Path> files = new ArrayList<>();
    try (var s = Files.walk(root)) { s.filter(p -> p.toString().endsWith(".class")).forEach(files::add); }
    for (Path p : files) {
      ClassReader r = new ClassReader(Files.readAllBytes(p));
      ClassWriter w = new ClassWriter(ClassWriter.COMPUTE_MAXS);
      String host = r.getClassName();
      r.accept(new ClassVisitor(ASM9, w) {
        int k = 0;
        @Override public MethodVisitor visitMethod(int acc, String name, String desc, String sig, String[] ex) {
          if ((acc & ACC_PRIVATE) != 0 && !name.equals("<init>")) acc &= ~ACC_PRIVATE;   // accesible desde las clases generadas
          MethodVisitor mv = super.visitMethod(acc, name, desc, sig, ex);
          return new MethodVisitor(ASM9, mv) {
            @Override public void visitMethodInsn(int op, String owner, String nm, String d, boolean itf) {
              if (op == INVOKESPECIAL && owner.equals(host) && !nm.equals("<init>")) op = INVOKEVIRTUAL;
              super.visitMethodInsn(op, owner, nm, d, itf);
            }
            @Override public void visitInvokeDynamicInsn(String nm, String d, Handle bsm, Object... args) {
              if (!bsm.getOwner().equals("java/lang/invoke/LambdaMetafactory")) throw new RuntimeException("indy desconocido en " + host + ": " + bsm);
              String cls = host + "$$Lambda$" + (k++);
              try { gen(cls, nm, d, (Type) args[0], (Handle) args[1], (Type) args[2]); } catch (Exception e) { throw new RuntimeException(e); }
              super.visitMethodInsn(INVOKESTATIC, cls, "create", d, false);
            }
          };
        }
      }, 0);
      Files.write(p, w.toByteArray());
    }
    System.out.println("lambdas: " + n);
  }
  static void gen(String cls, String sam, String indyDesc, Type samType, Handle impl, Type inst) throws Exception {
    n++;
    Type[] cap = Type.getArgumentTypes(indyDesc);
    String itf = Type.getReturnType(indyDesc).getInternalName();
    ClassWriter cw = new ClassWriter(ClassWriter.COMPUTE_MAXS);
    cw.visit(V1_8, ACC_FINAL | ACC_SYNTHETIC, cls, null, "java/lang/Object", new String[]{itf});
    for (int i = 0; i < cap.length; i++) cw.visitField(ACC_PRIVATE | ACC_FINAL, "c" + i, cap[i].getDescriptor(), null, null).visitEnd();
    // constructor
    String ctorDesc = Type.getMethodDescriptor(Type.VOID_TYPE, cap);
    MethodVisitor m = cw.visitMethod(0, "<init>", ctorDesc, null, null);
    m.visitCode(); m.visitVarInsn(ALOAD, 0); m.visitMethodInsn(INVOKESPECIAL, "java/lang/Object", "<init>", "()V", false);
    int slot = 1;
    for (int i = 0; i < cap.length; i++) { m.visitVarInsn(ALOAD, 0); m.visitVarInsn(cap[i].getOpcode(ILOAD), slot); slot += cap[i].getSize();
      m.visitFieldInsn(PUTFIELD, cls, "c" + i, cap[i].getDescriptor()); }
    m.visitInsn(RETURN); m.visitMaxs(0, 0); m.visitEnd();
    // fábrica
    m = cw.visitMethod(ACC_STATIC, "create", indyDesc, null, null);
    m.visitCode(); m.visitTypeInsn(NEW, cls); m.visitInsn(DUP); slot = 0;
    for (Type t : cap) { m.visitVarInsn(t.getOpcode(ILOAD), slot); slot += t.getSize(); }
    m.visitMethodInsn(INVOKESPECIAL, cls, "<init>", ctorDesc, false); m.visitInsn(ARETURN); m.visitMaxs(0, 0); m.visitEnd();
    // método de la interfaz
    m = cw.visitMethod(ACC_PUBLIC, sam, samType.getDescriptor(), null, null);
    m.visitCode();
    List<Type> src = new ArrayList<>(); 
    int tag = impl.getTag();
    Type implT = Type.getMethodType(impl.getDesc());
    List<Type> dst = new ArrayList<>();
    if (tag == H_NEWINVOKESPECIAL) { m.visitTypeInsn(NEW, impl.getOwner()); m.visitInsn(DUP); }
    if (tag == H_INVOKEVIRTUAL || tag == H_INVOKEINTERFACE || tag == H_INVOKESPECIAL) dst.add(Type.getObjectType(impl.getOwner()));
    dst.addAll(Arrays.asList(implT.getArgumentTypes()));
    int di = 0;
    for (int i = 0; i < cap.length; i++) { m.visitVarInsn(ALOAD, 0); m.visitFieldInsn(GETFIELD, cls, "c" + i, cap[i].getDescriptor()); conv(m, cap[i], dst.get(di++)); }
    Type[] sp = samType.getArgumentTypes(); Type[] ip = inst.getArgumentTypes(); slot = 1;
    for (int i = 0; i < sp.length; i++) { m.visitVarInsn(sp[i].getOpcode(ILOAD), slot); slot += sp[i].getSize();
      Type from = sp[i];
      if (from.getSort() >= Type.ARRAY && !ip[i].equals(from)) { m.visitTypeInsn(CHECKCAST, ip[i].getInternalName()); from = ip[i]; }
      conv(m, from, dst.get(di++)); }
    if (di != dst.size()) throw new RuntimeException("aridad " + cls);
    int op = tag == H_INVOKESTATIC ? INVOKESTATIC : tag == H_INVOKEINTERFACE ? INVOKEINTERFACE : (tag == H_NEWINVOKESPECIAL ? INVOKESPECIAL : INVOKEVIRTUAL);
    m.visitMethodInsn(op, impl.getOwner(), impl.getName(), impl.getDesc(), impl.isInterface());
    Type ret = tag == H_NEWINVOKESPECIAL ? Type.getObjectType(impl.getOwner()) : implT.getReturnType();
    Type sret = samType.getReturnType();
    if (sret.getSort() == Type.VOID) { if (ret.getSize() == 2) m.visitInsn(POP2); else if (ret.getSize() == 1) m.visitInsn(POP); m.visitInsn(RETURN); }
    else { conv(m, ret, sret); m.visitInsn(sret.getOpcode(IRETURN)); }
    m.visitMaxs(0, 0); m.visitEnd();
    cw.visitEnd();
    Files.write(root.resolve(cls + ".class"), cw.toByteArray());
  }
  static String box(Type t) { switch (t.getSort()) { case Type.BOOLEAN: return "java/lang/Boolean"; case Type.CHAR: return "java/lang/Character";
    case Type.BYTE: return "java/lang/Byte"; case Type.SHORT: return "java/lang/Short"; case Type.INT: return "java/lang/Integer";
    case Type.LONG: return "java/lang/Long"; case Type.FLOAT: return "java/lang/Float"; default: return "java/lang/Double"; } }
  static void conv(MethodVisitor m, Type from, Type to) {
    boolean fp = from.getSort() < Type.ARRAY, tp = to.getSort() < Type.ARRAY;
    if (fp && tp) { if (from.getSort() != to.getSort()) throw new RuntimeException("conv prim " + from + "->" + to); return; }
    if (fp) { m.visitMethodInsn(INVOKESTATIC, box(from), "valueOf", "(" + from.getDescriptor() + ")L" + box(from) + ";", false); return; }
    if (tp) { String b = box(to); m.visitTypeInsn(CHECKCAST, b); m.visitMethodInsn(INVOKEVIRTUAL, b, to.getClassName() + "Value", "()" + to.getDescriptor(), false); return; }
    if (!from.equals(to) && !to.getInternalName().equals("java/lang/Object")) m.visitTypeInsn(CHECKCAST, to.getInternalName());
  }
}
