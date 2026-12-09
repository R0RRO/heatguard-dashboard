# App Android del trabajador (HeatGuard Clip)

App nativa (Java, sin librerías externas) que vincula el clip por Bluetooth y sube cada lectura al servidor
aunque la app no esté en pantalla: un servicio en primer plano mantiene el enlace (notificación fija
«HeatGuard Clip»). También recibe del servidor las solicitudes de pausa del supervisor, los umbrales y el
factor personal, y se los pasa al clip.

## Instalar en el celular

1. Abre la carpeta `android/` en Android Studio (File → Open). La primera vez descarga Gradle y el SDK.
2. En el celular: Ajustes → Acerca del teléfono → toca 7 veces «Versión de MIUI/HyperOS» o «Número de compilación»
   para activar las opciones de desarrollador; ahí activa «Depuración USB» (en Xiaomi también «Instalar vía USB»).
3. Conecta el celular por USB, elígelo arriba en Android Studio y presiona Run (▶).

Sin cable: Build → Build APK(s) y copia `app/build/outputs/apk/debug/app-debug.apk` al celular.

## Desde el rediseño (diciembre 2026)

La app muestra la **misma interfaz que el panel web** (la página del servidor dentro de un WebView) y el servicio
nativo `ClipService` sigue manteniendo el Bluetooth con el clip, subiendo las lecturas y recibiendo los comandos del
supervisor. La página habla con la app por `window.HeatGuardNative` (`WebBridge.java` ↔ `src/lib/nativeBridge.js`).

- La primera vez pide la dirección del servidor (por defecto la de Tailscale). Después se inicia sesión en la página.
- «Vincular clip» abre el selector nativo, que ahora muestra **solo clips HeatGuard**.
- «Empezar pausa» / «Volver al trabajo» envían el comando 12 al clip (igual que mantener su botón 2 s).
- Sin servidor aparece una pantalla propia con el estado del clip, «Reintentar» y «Cambiar servidor».
- El supervisor ve la pantalla «Ahora» del panel; el servicio de Bluetooth solo corre para el trabajador.

**Pruebas a mano después de compilar** (no se pudo compilar en la nube):

1. Primera apertura: pide servidor → Continuar → carga el inicio de sesión web.
2. Entrar como trabajador → «Vincular clip» → la lista muestra solo «HeatGuard Clip» → elegirlo → la pantalla muestra
   el estado y la exposición en ~2 s.
3. Con el clip en «toca descanso»: «Empezar pausa» → el clip vibra y pasa a azul; la app muestra «En pausa».
4. Pedir una pausa desde el panel web del supervisor con la app en segundo plano → llega al clip.
5. Cerrar sesión en la página → la notificación «HeatGuard Clip» desaparece.
6. Apagar el servidor o el wifi → aparece «Sin conexión con el servidor» con el estado del clip.
7. Entrar como supervisor → se ve «Ahora»; no aparece la notificación del servicio.

## Uso (versión anterior, pantallas nativas)

El supervisor también puede entrar: ve toda la cuadrilla (la simulación del servidor más los clips reales, que van primero) en tarjetas condensadas, con filtros «Requieren atención» y «Clips reales», las alertas activas, y puede pedir o retirar pausas y ubicar un clip real; gráficos, mapa y ajustes están en el panel web. El tema claro u oscuro se cambia con el botón ☀/☾ de la barra superior.

Entra con el usuario `trabajador` (el servidor viene escrito: https://fedora.tail18b1ba.ts.net), toca
«Vincular clip» y acepta los permisos de dispositivos cercanos y notificaciones. Toca también «Permitir
funcionar en segundo plano». En Xiaomi/HyperOS conviene además: Ajustes de la app → Ahorro de batería →
«Sin restricciones», y activar «Inicio automático»; si no, el sistema puede cerrar el servicio.

Código: `ClipService.java` (Bluetooth, subida de lecturas, comandos), `Telemetry.java` (contrato de datos v2,
igual a `src/lib/telemetry.js`), `Api.java` (servidor) y `MainActivity.java` (pantalla).
