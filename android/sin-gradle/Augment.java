import jdk.internal.org.objectweb.asm.*;
import java.nio.file.*; import java.util.*; import java.util.zip.*; import java.io.*;
public class Augment {
  // clase -> lista de {tipo, nombre, desc, valor}
  static Map<String,List<String[]>> add = new HashMap<>();
  static void a(String c, String... m){ add.computeIfAbsent(c,k->new ArrayList<>()).add(m); }
  public static void main(String[] x) throws Exception {
    a("android/app/Notification$Builder","m","<init>","(Landroid/content/Context;Ljava/lang/String;)V");
    a("android/app/NotificationManager","m","createNotificationChannel","(Landroid/app/NotificationChannel;)V");
    a("android/app/NotificationManager","fi","IMPORTANCE_LOW","I","2");
    a("android/app/Service","m","startForeground","(ILandroid/app/Notification;I)V");
    a("android/content/Context","m","startForegroundService","(Landroid/content/Intent;)Landroid/content/ComponentName;");
    a("android/content/pm/ServiceInfo","fi","FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE","I","16");
    a("android/bluetooth/BluetoothGatt","m","writeDescriptor","(Landroid/bluetooth/BluetoothGattDescriptor;[B)I");
    a("android/bluetooth/BluetoothGatt","m","writeCharacteristic","(Landroid/bluetooth/BluetoothGattCharacteristic;[BI)I");
    a("android/bluetooth/BluetoothGattCallback","m","onCharacteristicChanged","(Landroid/bluetooth/BluetoothGatt;Landroid/bluetooth/BluetoothGattCharacteristic;[B)V");
    a("android/location/LocationManager","m","isLocationEnabled","()Z");
    a("android/Manifest$permission","fs","BLUETOOTH_SCAN","Ljava/lang/String;","android.permission.BLUETOOTH_SCAN");
    a("android/Manifest$permission","fs","BLUETOOTH_CONNECT","Ljava/lang/String;","android.permission.BLUETOOTH_CONNECT");
    a("android/Manifest$permission","fs","POST_NOTIFICATIONS","Ljava/lang/String;","android.permission.POST_NOTIFICATIONS");
    a("android/webkit/WebViewClient","m","shouldOverrideUrlLoading","(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Z");
    for (int i=2;i<x.length;i++){ String[] p=x[i].split("=",2); for(String s: p[1].split(";")) a(p[0], s.split(",")); }
    try (ZipInputStream in=new ZipInputStream(new FileInputStream(x[0])); ZipOutputStream out=new ZipOutputStream(new FileOutputStream(x[1]))) {
      ZipEntry e; while((e=in.getNextEntry())!=null){
        byte[] b=in.readAllBytes(); String n=e.getName();
        if(n.endsWith(".class")&&add.containsKey(n.substring(0,n.length()-6))){
          ClassReader r=new ClassReader(b); ClassWriter w=new ClassWriter(0); r.accept(w,0);
          for(String[] m: add.remove(n.substring(0,n.length()-6))){
            if(m[0].equals("m")){ MethodVisitor mv=w.visitMethod(Opcodes.ACC_PUBLIC,m[1],m[2],null,null); mv.visitEnd(); }
            else { Object v = m[0].equals("fi")? (Object)Integer.valueOf(m[3]) : m[3];
              w.visitField(Opcodes.ACC_PUBLIC|Opcodes.ACC_STATIC|Opcodes.ACC_FINAL,m[1],m[2],null,v).visitEnd(); }
          }
          b=w.toByteArray();
        }
        out.putNextEntry(new ZipEntry(n)); out.write(b); out.closeEntry();
      }
    }
    if(!add.isEmpty()) System.out.println("FALTAN: "+add.keySet());
  }
}
