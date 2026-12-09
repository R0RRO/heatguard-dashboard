# Rediseño del panel web y de la app de HeatGuard

Fecha: 2026-12-09 · Rama sugerida: `rediseno-ui` (commits locales; el push lo hace Rorro)
Bocetos de referencia: `docs/superpowers/specs/bocetos/01-direcciones.html` (opción B), `02-B-temas.html`, `03-app.html` (el 03 aún muestra «Registrar hidratación», que se quita).

## 1. Intención

El panel y la app funcionan y muestran la información correcta, pero:

- tienen **demasiada densidad**: uno se pierde;
- les falta **identidad**: se ven como una plantilla genérica de IA;
- la **interfaz es incómoda**.

El objetivo del producto es la **seguridad de los trabajadores frente al calor**. Cada pantalla tiene que responder primero la
pregunta de seguridad de quien la mira y dejar el resto a un toque de distancia.

| Superficie | Para quién | Dónde |
|---|---|---|
| Panel web | Supervisores y administradores de obra | PC de oficina y tablet |
| App (Android) | Trabajadores primero; supervisores en segundo lugar | Celular y tablet |

## 2. Objetivos, no objetivos y anti-objetivos

**Objetivos**

- Identidad propia: dirección **B "instrumento térmico"**, en tema **oscuro y claro**.
- Menos densidad. La pantalla principal del panel responde, sin scroll en 1280×800 ni en tablet 1024×768:
  - ¿quién necesita atención ahora?;
  - ¿qué hago?;
  - ¿cómo está el calor?;
  - ¿cómo está la cuadrilla?
- App del trabajador de una sola pantalla: ¿cómo estoy y qué tengo que hacer?
- El botón de pausa de la app hace **exactamente lo mismo** que mantener 2 s el botón del clip.
- El selector de clip de la app muestra **solo clips HeatGuard** (en la universidad aparecen ~300 dispositivos y la app se
  pone lenta).

**No objetivos**

- No cambiar qué información existe ni la lógica de riesgo, la simulación, el WBGT, el contrato de datos v2 (salvo el
  comando nuevo) o el servidor (salvo el interruptor de la simulación y lo necesario para la app).
- No reescribir la capa de datos (`src/lib`, `src/context`, `server/`).

**Anti-objetivos** (fracaso aunque "funcione")

- Que siga viéndose como un panel genérico: tarjetas iguales, Inter o Roboto, gradientes morados, componentes de librería sin
  personalidad.
- Que la simulación o el visor 3D estorben el uso diario.
- Que el trabajador tenga que leer párrafos o tocar varias veces para saber si debe parar.

## 3. Identidad visual (dirección B)

- **Concepto:** instrumento de medición térmica. La **escala de calor** es la marca: teal → amarillo → naranja → rojo
  (`#2bb3a3 → #e8c547 → #ff6a2b → #e0283a`). Aparece:
  - en el medidor de WBGT;
  - en el anillo de exposición;
  - como franja fina en el borde superior de la app.
- **Tipografía:**
  - **Unbounded** para títulos, el logo y los números protagonistas. Los números grandes van en peso 300 y muy grandes; los
    títulos en 700–900.
  - **JetBrains Mono** para datos, etiquetas y textos cortos.
  - Contrastes de tamaño y peso extremos, no intermedios.
  - Las fuentes van incluidas en el build, sin depender de Google Fonts: el panel se usa por Tailscale y en obra.
- **Tema oscuro:** fondo grafito `#121417` con un resplandor cálido arriba a la derecha (`#3a1d10`), texto `#e9e6df`,
  gris secundario `#8b8f96`, acento naranja `#ff6a2b`.
- **Tema claro:** fondo `#f4f2ee` con resplandor `#ffe3d2`, texto `#17191c`, gris `#6b7078`, acento `#d9481a`. En
  claro, el amarillo de "cansancio" se oscurece para el texto (`#a87b00`).
- **Colores de estado:**

  | Estado | Color |
  |---|---|
  | Bien | teal |
  | Cansancio | amarillo |
  | Toca descanso | rojo |
  | En pausa | azul `#3a7bd5` |

  Es la misma semántica de hoy y del LED del clip.
- **Tema:** sigue al del sistema; el botón ☀/☾ que ya existe lo cambia y se recuerda.
- Todo con variables CSS y tokens de Tailwind 4 (`@theme`), para que ningún componente tenga colores escritos a mano.
- **Movimiento:** una entrada escalonada al cargar la pantalla y transiciones suaves de los números y de la aguja del
  medidor. Nada de animaciones constantes. Hay que respetar `prefers-reduced-motion`.

## 4. Panel web (supervisor y administrador)

### Navegación

`HEATGUARD · <obra>` · **Ahora** · **Cuadrilla** · **Bitácora** · **⚙** (menú).

El menú ⚙ contiene:

- **Dispositivos**;
- **Usuarios**;
- **Ajustes de pausas** (solo administrador; hoy es la página "Pausas" o `/settings`);
- tema, cerrar sesión;
- el interruptor **Modo presentación**.

### Ahora (reemplaza "Panel")

Dos columnas en PC/tablet horizontal y una columna en tablet vertical.

**Izquierda:**

- WBGT estimado de la obra, con un número enorme.
- Escala de calor con la aguja y las marcas 21 / 25 / 28 / 31.
- Nivel en palabras y multiplicador ("Nivel alto · pausas ×3").
- Si no hay WBGT, se muestra la sensación térmica (Heat Index) con su etiqueta, como hoy.
- La cuadrilla en puntos de color: uno por trabajador, ordenados por gravedad, con el total.

**Derecha: "Necesitan atención".**

- Primero "toca descanso", después "cansancio" y, dentro de cada grupo, por exposición.
- Máximo 3–4 filas visibles más "Ver N más" (lleva a Cuadrilla filtrada).
- Cada fila muestra nombre, oficio · zona, una píldora de estado y la exposición en número grande.
- A quienes les toca descanso se les puede **pedir pausa**: botón por fila y botón "Pedir pausa a N" cuando hay varios.
- Si nadie necesita atención: estado vacío positivo ("Toda la cuadrilla está bien") en lugar de una lista vacía.

**Se va de esta pantalla:**

- los gráficos (pasan a Bitácora);
- la tarjeta de clips en línea (la conexión aparece en los puntos y en Dispositivos);
- los KPI en tarjetas;
- los controles de la simulación (pasan al Modo presentación).

### Cuadrilla (reemplaza "Trabajadores")

- Búsqueda, filtros por estado (chips) y filtro por zona.
- La fila simplificada tiene nombre, oficio · zona, estado, barra de exposición con número y la acción de pausa cuando
  corresponde.
- El ambiente, el movimiento y la batería del clip pasan al detalle.
- Tocar una fila abre el **detalle en un panel lateral** (reemplaza `/workers/:id` como página; la ruta puede quedar y abrir
  el panel). El panel lateral trae todo lo que hoy tiene `WorkerDetail`: ambiente, movimiento, historial de pausas, altura y
  peso, factor personal, clip asignado y ubicar clip.

### Bitácora (junta "Alertas" con los eventos de pausa)

- Arriba, **"Cómo va el turno"**: los dos gráficos actuales (evolución de estados de la cuadrilla, y temperatura / Heat
  Index / WBGT) restilizados con la identidad.
- Abajo, la línea de tiempo de alertas y eventos (pausa pedida, iniciada y terminada, cansancio, descanso), filtrable.

### Modo presentación

- Apagado por defecto. Se enciende desde el menú ⚙.
- **Decide también si existen los trabajadores simulados** (decisión de Rorro):
  - apagado: el panel y la app muestran solo los clips reales (si no hay ninguno, la cuadrilla aparece vacía, con un estado
    vacío que lo explica);
  - encendido: se ve la obra simulada completa más los clips reales, como hoy.
- El interruptor vive **en el servidor**, compartido por todos los paneles y la app, y responde de inmediato:
  - el servidor guarda el estado (junto a la config, en `server/data/`);
  - lo avisa por el flujo en vivo (`/api/stream`);
  - todos los paneles cambian en un segundo.
  - Es el único cambio de servidor del panel: una bandera en la simulación más el endpoint para cambiarla, solo
    supervisor o administrador.
- En "Modo demo sin servidor" no aplica: ahí sigue como hoy.
- Al encenderlo:
  - aparece una **barra inferior discreta** con los controles de la simulación de hoy (`SimControls`: reloj, pausa,
    tiempo real / ×1 / ×3 / ×6, ola de calor, reiniciar);
  - aparece una pestaña extra **Producto** con el visor 3D actual.
- Apagado, nada de eso se ve ni se carga.

### Otras pantallas

- Login: restilizado.
- Dispositivos y Usuarios: restilizados dentro de Gestión, con la misma función.
- Ajustes de pausas: restilizado, con la misma función.

## 5. Vista del trabajador (web y app)

Es una sola pantalla (boceto `03-app.html`). De arriba hacia abajo:

1. **Franja** con la escala de calor arriba. Hora y **clip: conectado o no y batería**.
2. **Estado en palabras grandes:** "Vas bien." · "Vas con cansancio." · "Toca descanso." (en naranja) · "En pausa · quedan
   N min" · "Pausa cumplida". Debajo, una línea de instrucción corta. Si el supervisor pidió la pausa, se dice.
3. **Anillo de exposición del día** con el porcentaje en grande, coloreado según el estado.
4. **Datos chicos:**
   - calor de la obra (WBGT o HI);
   - temperatura y humedad del clip;
   - movimiento;
   - pausas hoy.
   (Rorro pidió mantener humedad y movimiento.)
5. **Un botón** según el estado:

   | Estado | Botón |
   |---|---|
   | Bien o cansancio | Tomar una pausa (pausa voluntaria) |
   | Toca descanso | Empezar pausa (destacado, naranja) |
   | En pausa o pausa cumplida | Volver al trabajo |

   Hace lo mismo que mantener el botón del clip 2 s (ver §7). Mientras el clip responde, el botón muestra que está enviando.
   Si no hay clip conectado, el botón no aparece y se muestra **"Vincular clip"**.

- Se quita "Registrar hidratación": no tiene función detrás.
- Los avisos del supervisor (pausa pedida, retirada, ubicar clip) se siguen mostrando, con el estilo nuevo.

## 6. Supervisor en la app

Es la pantalla **Ahora** adaptada a celular: medidor de calor compacto, puntos de la cuadrilla y "Necesitan atención" con
pedir pausa y ubicar clip. Bitácora y Gestión quedan solo en el panel web, con un enlace "Abrir panel completo".

## 7. Firmware: pausa desde la app

- **Comando nuevo `CMD_PAUSA = 12`:**
  - argumento 1 llama a `comenzarPausa()`;
  - argumento 0 llama a `terminarPausa()`;
  - son las mismas funciones del botón, con su vibración, el registro de pausa voluntaria o pedida y el contador.
- **Idempotente:**
  - comenzar estando en pausa no hace nada;
  - terminar sin estar en pausa no hace nada.
- Se agrega en:
  - `firmware/heatguard_clip/heatguard_clip.ino`;
  - `src/lib/telemetry.js` (`COMMAND.pause`);
  - `android/.../Telemetry.java`;
  - `docs/contrato-datos.md`.
- El servidor no cambia el comando; solo lo reenvía si hace falta (ver §8).

## 8. App Android: contenedor web + servicio nativo

- La app pasa a ser un **contenedor (WebView)** que muestra la vista web del servidor:
  - trabajador: §5;
  - supervisor: §6.
- `ClipService` (Bluetooth, subida de lecturas, comandos del servidor, servicio en primer plano) se mantiene tal cual.
- **Puente JS ↔ nativo** (`window.HeatGuardNative`). La página lo detecta y, si existe, lo usa en vez de Web Bluetooth.
  Permite:
  - estado del clip (conectado, nombre, batería, última lectura);
  - vincular o desvincular;
  - enviar el comando de pausa;
  - pasarle a la app la sesión del usuario para que el servicio suba datos con ella;
  - permisos (Bluetooth, notificaciones, segundo plano).
- El inicio de sesión se hace en la página web. La sesión se comparte con el servicio por el puente.
- **Selector de clip** (nativo, restilizado con la identidad B):
  - solo muestra dispositivos que anuncian el servicio HeatGuard (`7a1e0100-…`) o se llaman "HeatGuard Clip";
  - el filtro va en el callback, porque algunos celulares fallan con el filtro por nombre;
  - redibuja la lista como máximo un par de veces por segundo;
  - se aplica también a la búsqueda automática de `ClipService`.
- Tema: el contenedor sigue al tema de la página. Barra de estado del color del fondo.
- Sin conexión al servidor: pantalla propia, con el estilo B, "Sin conexión con el servidor", con el estado del clip (que
  sigue funcionando) y reintentar.

### Decisiones de detalle de la app (criterio del diseño; revisar)

- **URL del servidor:** se mantiene una pantalla nativa mínima de primera vez y ajustes con la dirección del servidor (por
  defecto la de Tailscale de hoy). Se puede abrir también desde la pantalla "Sin conexión".
- **Sesión:**
  - el login es web y el puente le pasa al nativo el token, el rol y el trabajador;
  - `ClipService` arranca solo para el rol trabajador (el supervisor no lleva clip);
  - si la web cierra sesión o el servidor responde 401, el servicio se detiene y el clip queda recordado, no desvinculado;
  - una instalación con token nativo previo lo entrega a la web una vez, para no pedir login de nuevo.
- **Comandos del servidor:** dentro de la app, la página **no** abre el flujo de comandos del trabajador. `ClipService`
  sigue siendo el único que los recibe y se los pasa al clip; la página ve el estado del clip por el puente. Así no se
  pierde una pausa pedida por el supervisor (`server/index.js` entrega la cola a la primera conexión).
- **Clips con firmware viejo:** se reflashean todos (son pocos). Igual, si tras enviar el comando 12 el estado del clip no
  cambia en ~3 s, la pantalla muestra "Mantén el botón del clip 2 s".
- **Nombre de la obra:** el de `src/data/seed.js` (hoy "Torre Alameda"), como ya se usa.

## 9. Restricciones

- Se mantienen la capa de datos y los tests (`npm test`) y lint. Interfaz en español.
- El panel en React 19 + Vite + Tailwind 4 y la app en Java sin librerías externas.
- Contraste AA en ambos temas. Objetivos táctiles de al menos 44 px en tablet y celular.
- El panel debe seguir funcionando en "Modo demo sin servidor" (un clip por Web Bluetooth en ese navegador).

## 10. Enfoques considerados

- **Panel:**
  - **A, elegido:** capa visual nueva sobre la capa de datos actual.
  - B: reescribir el frontend. Rehace lógica probada sin beneficio visible.
  - Descartado: librería de componentes tipo shadcn, que produce justo el look genérico que se quiere evitar.
- **App:**
  - **B, elegido:** WebView con la vista web más el servicio nativo y un puente. Un solo diseño para web y app, y los
    cambios futuros sirven para ambos. Necesita servidor, igual que hoy.
  - A: rediseñar la pantalla nativa en Java. Duplica el diseño.
- **Botón de pausa:**
  - **Elegido:** comando nuevo en el clip, para que el botón haga lo mismo que el botón físico.
  - Alternativa: solo instrucción en pantalla.

## 11. Orden de trabajo

1. Sistema visual (tokens, temas, fuentes, componentes base) y **pantalla Ahora** como referencia. Se hace en esta sesión
   (Opus), para que el resto replique el patrón.
2. Cuadrilla con panel lateral, Bitácora, menú ⚙ con Gestión y Modo presentación, y login.
3. Vista del trabajador y Ahora para celular.
4. Firmware: comando 12 y contrato.
5. App Android: contenedor, puente, selector filtrado y pantalla sin conexión.

Las etapas 2–5 las puede ejecutar otra sesión (Sonnet, esfuerzo alto) con el plan.

## 12. Lo que queda a criterio de quien construye

- Nombres de componentes y archivos, y estructura interna de `src/components`.
- Cómo empaquetar las fuentes (`@fontsource` o archivos en `public/`).
- Detalle exacto de la animación de entrada y de los estados de carga.
- Si `/workers/:id` sigue como ruta que abre el panel lateral.
