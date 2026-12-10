#!/bin/bash
# Compila el APK sin Gradle ni descargas (Ubuntu 24.04):
#   sudo apt install android-sdk-platform-23 aapt android-framework-res dalvik-exchange apksigner zipalign
# - recursos y manifiesto: aapt contra framework-res.apk de Android 14 (conoce los atributos nuevos)
# - Java: android.jar de API 23 + los métodos nuevos que usa la app (Augment.java, solo para compilar)
# - lambdas: Desugar.java las convierte en clases normales, porque dx no las soporta
# Uso: android/sin-gradle/build.sh [salida.apk]
set -e
H=$(cd "$(dirname "$0")" && pwd); M=$H/../app/src/main; B=$(mktemp -d); OUT=${1:-$H/HeatGuard_Clip.apk}
J="--add-exports java.base/jdk.internal.org.objectweb.asm=ALL-UNNAMED --add-exports java.base/jdk.internal.org.objectweb.asm.util=ALL-UNNAMED --add-exports java.base/jdk.internal.org.objectweb.asm.tree=ALL-UNNAMED --add-exports java.base/jdk.internal.org.objectweb.asm.tree.analysis=ALL-UNNAMED"
BT=/usr/lib/android-sdk/build-tools/debian; A23=/usr/lib/android-sdk/platforms/android-23/android.jar
VC=$(grep -oP "versionCode \K\d+" $H/../app/build.gradle); VN=$(grep -oP "versionName '\K[^']+" $H/../app/build.gradle)
mkdir -p $B/t $B/gen $B/cls $B/stub
javac $J -d $B/t $H/Augment.java $H/Desugar.java $H/Verify.java
java $J -cp $B/t Augment $A23 $B/android-aug.jar
javac --release 8 -cp $B/android-aug.jar -d $B/stub $H/stub/android/app/NotificationChannel.java
(cd $B/stub && zip -q $B/android-aug.jar android/app/NotificationChannel.class); cp $A23 $B/verify.jar; (cd $B/stub && zip -q $B/verify.jar android/app/NotificationChannel.class)
sed 's#<manifest xmlns:android="http://schemas.android.com/apk/res/android">#<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="cl.heatguard.clip">#' $M/AndroidManifest.xml > $B/AndroidManifest.xml
aapt package -f -m -J $B/gen -M $B/AndroidManifest.xml -S $M/res -I /usr/share/android-framework-res/framework-res.apk \
  --min-sdk-version 26 --target-sdk-version 34 --version-code $VC --version-name $VN -F $B/app.apk
javac --release 8 -nowarn -cp $B/android-aug.jar -d $B/cls $(find $M/java $B/gen -name '*.java')
java $J -cp $B/t Desugar $B/cls
java $J -cp $B/t Verify $B/cls $B/verify.jar | tee $B/verify.txt; [ ! -s $B/verify.txt ]
$BT/dx --dex --min-sdk-version=26 --output=$B/classes.dex $B/cls
(cd $B && zip -q app.apk classes.dex) && $BT/zipalign -f -p 4 $B/app.apk $B/aligned.apk
apksigner sign --ks $H/../heatguard-debug.keystore --ks-pass pass:heatguard --ks-key-alias heatguard --out "$OUT" $B/aligned.apk
echo "APK: $OUT ($VN)"
