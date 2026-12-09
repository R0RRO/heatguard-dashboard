# Rediseño del panel web y la app · Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar al panel web y a la app de HeatGuard la identidad "instrumento térmico" (tema claro y oscuro), con menos
densidad y la pausa desde la app.

**Architecture:**

- Capa visual nueva sobre la capa de datos actual. `src/lib`, `src/context` y `server/` no cambian, salvo:
  - selectores puros nuevos en `src/lib/attention.js`;
  - la bandera `presentation` (servidor y contexto);
  - el comando 12.
- La app Android pasa a ser un WebView de la vista web más el `ClipService` nativo, con un puente JS.

**Tech Stack:** React 19, Vite, Tailwind 4 (`@theme`), lucide-react, `node --test`. Node 20 sin dependencias (servidor).
Arduino-ESP32 3.3.0 (firmware). Java Android sin librerías.

**Spec:** `docs/superpowers/specs/2026-12-09-rediseno-panel-y-app-design.md` (se lee junto con este plan).

## Global Constraints

- Interfaz en español. Contraste AA en los dos temas. Objetivos táctiles ≥ 44 px.
- Fuentes **Unbounded** (títulos, logo, números protagonistas; números grandes en peso 300) y **JetBrains Mono** (datos y
  etiquetas), empaquetadas con `@fontsource/unbounded` y `@fontsource/jetbrains-mono`. No usar Inter, Roboto ni la fuente
  del sistema como fuente de marca.
- Escala de calor `#2bb3a3 → #e8c547 → #ff6a2b → #e0283a`.
- Tema oscuro:

  | Token | Valor |
  |---|---|
  | Fondo | `#121417` |
  | Resplandor | `#3a1d10` |
  | Texto | `#e9e6df` |
  | Gris | `#8b8f96` |
  | Acento | `#ff6a2b` |

- Tema claro:

  | Token | Valor |
  |---|---|
  | Fondo | `#f4f2ee` |
  | Resplandor | `#ffe3d2` |
  | Texto | `#17191c` |
  | Gris | `#6b7078` |
  | Acento | `#d9481a` |
  | Amarillo de texto | `#a87b00` |

- Estados:

  | Estado | Color |
  |---|---|
  | `normal` | teal `#2bb3a3` |
  | `cansancio` | amarillo `#e8c547` |
  | `descanso` | rojo `#e0283a` |
  | `pausa` / `finPausa` | azul `#3a7bd5` |

- El tema sigue al sistema; `toggleTheme` existente lo cambia y lo recuerda.
- `npm test` y `npm run lint` pasan después de cada tarea. El "Modo demo sin servidor" sigue funcionando.
- Animación: entrada escalonada al cargar más transiciones de números y aguja. `prefers-reduced-motion` las desactiva.
- Commits locales en la rama `rediseno-ui`. Nunca push.

## Review Focus

1. **Sin WBGT** (`last.wbgt` no es número): el medidor muestra la sensación térmica (Heat Index), con su etiqueta y su
   escala. No muestra "NaN". *Prueba en Task 2.*
2. **Modo presentación apagado y sin clips reales:** la cuadrilla queda vacía y Ahora muestra un estado vacío que lo explica,
   no una lista vacía ni un error. *Prueba en Task 2.*
3. **Muchos en "toca descanso"** (p. ej. 15): la lista muestra 4 y "Ver 11 más", con nombres largos truncados. *Prueba en
   Task 2.*
4. **Trabajador sin clip conectado:** no hay botón de pausa; aparece "Vincular clip". El botón no queda "enviando" para
   siempre: a los 3 s sin cambio de estado muestra "Mantén el botón del clip 2 s". *Prueba en Task 9.*
5. **Tema claro al sol:** el amarillo "cansancio" usa `#a87b00` como texto. Se revisa en la captura de Task 1 y Task 5.

---

### Task 1: Sistema visual (tokens, fuentes, temas, base)

**Files:**
- Modify: `src/index.css` (reemplazar la paleta navy/heat por los tokens de la spec; mantener los nombres semánticos
  `page`, `surface`, `surface-2`, `line`, `line-2`, `ink`, `ink-2` para que las páginas existentes hereden el cambio).
- Modify: `src/main.jsx` (importar `@fontsource/unbounded/{300,700,900}.css` y `@fontsource/jetbrains-mono/{400,500,700}.css`).
- Modify: `package.json` (dependencias de fuentes).

**Interfaces:**
- Produces:
  - tokens Tailwind `--color-heat-{teal,yellow,orange,red}`;
  - `--color-st-{normal,cansancio,descanso,pausa}`;
  - `--color-accent`, `--color-muted`;
  - `--font-display` (Unbounded), `--font-mono` (JetBrains Mono);
  - clase `.hg-bg` (fondo con resplandor según el tema);
  - clases `.hg-card`, `.hg-pill`, `.hg-btn`, `.hg-btn-primary`, `.hg-num` (número protagonista: display 300,
    `tabular-nums`);
  - utilidad `.hg-heat-scale` (gradiente de la escala);
  - `.hg-enter` (entrada escalonada con `--d` como retardo).
- Se mantienen las clases existentes que usan las páginas (`card`, `badge`, `page-layout`, `section-heading`, `nav-link`,
  `live-card`, `back-link`), restilizadas con los tokens nuevos.

- [ ] **Step 1:** `npm i @fontsource/unbounded @fontsource/jetbrains-mono`, y comprobar que `npm run build` compila.
- [ ] **Step 2:** Reescribir `@theme` y `.dark` en `src/index.css` con los valores de Global Constraints.
  - La fuente base del cuerpo es JetBrains Mono.
  - `h1`/`h2` y `.hg-num` en Unbounded.
  - Las variables `--color-slate-*` del tema oscuro se remapean a grises cálidos.
- [ ] **Step 3:** Abrir el panel en modo demo (`npx vite`, botón "Modo demo sin servidor") y sacar capturas de `/` en los
  dos temas con Playwright a 1440×900. Comprobar que no quedan azules navy y que se ven las fuentes nuevas.
- [ ] **Step 4:** `npm test && npm run lint` pasan. Commit `Rediseño: sistema visual (tokens, fuentes y temas)`.

### Task 2: Selectores puros de "Ahora"

**Files:**
- Create: `src/lib/attention.js`
- Test: `src/lib/attention.test.js`

**Interfaces:**
- Consumes: `STATUS_RANK`, `WBGT_LEVELS` de `src/lib/risk.js`; `hiCategory` de `src/lib/heatIndex.js`.
- Produces:
  - `needsAttention(workers, { max = 4 } = {}) → { items: Worker[], more: number }`.
    - Incluye `status ∈ {descanso, cansancio}` y excluye `resting`.
    - Orden: primero `descanso`, después `cansancio`; dentro de cada grupo, `load` descendente.
  - `crewDots(workers) → Array<{ id, status }>`: orden por gravedad (`descanso`, `cansancio`, `pausa`, `normal`).
    `finPausa` cuenta como `pausa`.
  - `siteHeat(last) → { source: 'wbgt'|'hi'|null, valueC: number|null, level: 0..4, label: string, pos: 0..1 }`.
    - `pos` ubica la aguja en la escala, de 18 °C a 34 °C para WBGT y de 20 °C a 54 °C para HI.
    - Sin datos: `{ source: null, valueC: null, level: 0, label: 'Sin datos', pos: 0 }`.
  - `visibleWorkers(workers, { presentation, liveIds }) → Worker[]`: con `presentation` todos; sin ella, solo
    `w.source === 'clip' || liveIds.includes(w.id)`.

- [ ] **Step 1: Write the failing tests** en `src/lib/attention.test.js` (estilo `node:test` + `assert/strict`, como
  `risk`/`simulation`):
  - `needsAttention` ordena:
    - entrada `[{id:'a',status:'cansancio',load:90},{id:'b',status:'descanso',load:70},{id:'c',status:'descanso',load:95},{id:'d',status:'normal',load:99}]`;
    - ids esperados `['c','b','a']`, `more === 0`.
  - `needsAttention` con 15 `descanso` y `max:4` → `items.length === 4`, `more === 11`.
  - `needsAttention` excluye `resting: true`.
  - `crewDots` pone `descanso` primero y convierte `finPausa` en `pausa`.
  - `siteHeat({ wbgt: 29.4, hi: 34.9 })`:
    - `source === 'wbgt'`, `level === 3` y `label` del nivel 3 de `WBGT_LEVELS`;
    - `pos ≈ (29.4-18)/16` (`assert.ok(Math.abs(...) < 1e-9)`).
  - `siteHeat({ wbgt: NaN, hi: 34.9 })` → `source === 'hi'` y `valueC === 34.9`.
  - `siteHeat(undefined)` → `source === null`.
  - `visibleWorkers` con `presentation:false` y sin clips reales → `[]`.
  - `visibleWorkers` con `presentation:false` deja `source:'clip'` y los `liveIds`.
- [ ] **Step 2:** `npm test` falla porque no existe `attention.js`.
- [ ] **Step 3:** Implementar `src/lib/attention.js` con esas firmas.
- [ ] **Step 4:** `npm test` pasa. Commit `Rediseño: selectores de la pantalla Ahora`.

### Task 3: Modo presentación (servidor y contexto)

**Files:**
- Modify: `server/index.js`:
  - `sim.presentation` se inicia desde `estado.config.presentation ?? false` y se persiste con la config;
  - se agrega a `simCtl()`;
  - la acción `control` de `/api/sim` acepta `presentation: boolean`;
  - `emitirSim()` y `simLite()` mandan el estado;
  - `simLite()` filtra los trabajadores con `visibleWorkers` cuando está apagado.
- Modify: `src/context/AppContext.jsx`:
  - estado `presentation` (desde `ctl.presentation` en modo servidor; en demo, `localStorage` `hg_presentation`);
  - acción `setPresentation(on: boolean)`;
  - `workers` y `alerts` del contexto pasan por `visibleWorkers` (las alertas, por `workerId` visible);
  - se agrega `allWorkers` sin filtrar, para Gestión → Dispositivos.

**Interfaces:**
- Consumes: `visibleWorkers` (Task 2).
- Produces:
  - `useApp().presentation: boolean`;
  - `useApp().setPresentation(on)`;
  - `useApp().allWorkers`.

- [ ] **Step 1:** Agregar al servidor el campo, la acción y la emisión.
- [ ] **Step 2:** Verificar levantando el servidor con usuarios de prueba (`HG_SUPERVISOR_PASS=x HG_TRABAJADOR_PASS=y node server/index.js`):
  - `curl` login;
  - `POST /api/sim {action:'control', presentation:true}` → 200;
  - el stream entrega `ctl.presentation === true`;
  - reiniciar el servidor conserva el valor.
- [ ] **Step 3:** Contexto y filtro. En demo sin servidor, con `presentation` apagado no hay clips reales → `workers` vacío.
  `npm test && npm run lint`.
- [ ] **Step 4:** Commit `Modo presentación: interruptor compartido en el servidor que muestra u oculta la cuadrilla simulada`.

### Task 4: Estructura de navegación

**Files:**
- Modify: `src/App.jsx`. Rutas:
  - `/` Ahora;
  - `/cuadrilla` y `/cuadrilla/:workerId` (abre el panel lateral);
  - `/bitacora`;
  - `/gestion/dispositivos`, `/gestion/usuarios`, `/gestion/pausas` (solo admin);
  - `/producto` (solo si `presentation`).
  - Las rutas viejas redirigen: `/workers` → `/cuadrilla`, `/workers/:id` → `/cuadrilla/:id`, `/alerts` → `/bitacora`,
    `/devices`, `/usuarios`, `/settings`.
- Rewrite: `src/components/Navbar.jsx`:
  - logo `HEAT` + `GUARD` (en acento) y nombre de obra (`SITE.name`);
  - pestañas Ahora · Cuadrilla · Bitácora (con el conteo de alertas activas) · Producto (solo en presentación);
  - menú ⚙ con Dispositivos, Usuarios, Ajustes de pausas (admin), tema, interruptor "Modo presentación" y Cerrar sesión.
- Create: `src/components/PresentationBar.jsx`: barra fija inferior, visible solo con `presentation`, que contiene el
  `SimControls` existente.
- Modify: `src/components/LiveStrip.jsx`: se restiliza como una franja delgada.

**Interfaces:**
- Consumes: `presentation` y `setPresentation` (Task 3).

- [ ] **Step 1:** Rutas y redirecciones.
- [ ] **Step 2:** Navbar y PresentationBar. Con presentación apagada no se renderiza (ni se importa) `SimControls` en
  ninguna página.
- [ ] **Step 3:** Captura en los dos temas a 1440×900 y 1024×768. Navegar por todas las rutas viejas y nuevas sin errores
  de consola. Lint y tests.
- [ ] **Step 4:** Commit `Rediseño: navegación Ahora, Cuadrilla, Bitácora y Gestión; modo presentación en el menú`.

### Task 5: Pantalla Ahora (referencia de la identidad)

**Files:**
- Rewrite: `src/pages/Dashboard.jsx` → componente `Ahora`.
- Create:
  - `src/components/HeatGauge.jsx` (`<HeatGauge heat={siteHeat(...)} />`: número enorme, escala, aguja y nivel con
    multiplicador `×HEAT_FACTOR[level]`);
  - `src/components/CrewDots.jsx` (`<CrewDots dots={crewDots(...)} total />`);
  - `src/components/AttentionList.jsx` (`<AttentionList items more onPause onOpen />`).

**Interfaces:**
- Consumes: Task 2 (selectores), Task 4 (rutas); `orderPause` y `thresholds.pauseMinutes` del contexto.
- Produces: `HeatGauge`, `CrewDots` y `AttentionList`, reutilizados en Task 9 (vista del supervisor en celular).

- [ ] **Step 1:** Implementar según la spec §4 y el boceto `bocetos/02-B-temas.html`:
  - dos columnas desde 1024 px y una columna debajo;
  - botón "Pedir pausa a N" cuando hay ≥ 2 en `descanso` sin `pauseReq`;
  - estado vacío "Toda la cuadrilla está bien";
  - estado sin trabajadores visibles: "No hay clips conectados. Enciende el Modo presentación para ver la obra simulada".
- [ ] **Step 2:** Capturas a 1440×900, 1024×768 y 768×1024 en los dos temas. Sin scroll en las dos primeras. Revisar
  el amarillo en claro.
- [ ] **Step 3:** Lint y tests. Commit `Rediseño: pantalla Ahora`.

### Task 6: Cuadrilla con panel lateral

**Files:**
- Rewrite: `src/pages/Workers.jsx` → Cuadrilla:
  - búsqueda;
  - chips de estado y filtro de zona;
  - filas: nombre, oficio · zona, estado, barra y número de exposición, acción de pausa;
  - `useStableOrder` como hoy.
- Create: `src/components/WorkerDrawer.jsx`: panel lateral (derecha, 440 px; pantalla completa bajo 768 px) con el
  contenido de `WorkerDetail.jsx` restilizado. Se cierra con Esc y con el fondo, y deja la ruta en `/cuadrilla`.
- Delete: `src/pages/WorkerDetail.jsx` (su contenido pasa al panel lateral).

- [ ] **Step 1:** Implementar. **Step 2:** Capturas y navegación por teclado (Esc, Tab). **Step 3:** Lint, tests y commit.

### Task 7: Bitácora y Gestión

**Files:**
- Create: `src/pages/Bitacora.jsx`:
  - arriba, "Cómo va el turno" con los dos gráficos de `Charts.jsx` restilizados (colores de estado y escala nuevos);
  - el gráfico de estados de la cuadrilla solo se muestra con presentación encendida o si hay clips reales;
  - abajo, la línea de tiempo que une `alerts` y `events` con `BUTTON_EVENT`, ordenada por hora, con filtro por tipo.
  - Reemplaza `Alerts.jsx`.
- Modify: `Devices.jsx`, `Users.jsx`, `Settings.jsx` y `AuthScreen.jsx`. Solo estilo, misma función. Dispositivos usa
  `allWorkers`.

- [ ] **Step 1:** Bitácora. **Step 2:** Restilizar Gestión y el login. **Step 3:** Capturas, lint, tests y commit.

### Task 8: Firmware: comando 12 (pausa desde la app)

**Files:**
- Modify: `firmware/heatguard_clip/heatguard_clip.ino`:
  - `CMD_PAUSA = 12` en el enum;
  - en el manejo de comandos: `arg==1 && !enPausa` → `comenzarPausa(ahora)`; `arg==0 && enPausa` →
    `terminarPausa(ahora)`; en cualquier otro caso no hace nada.
- Modify:
  - `src/lib/telemetry.js` (`COMMAND.pause: 12`);
  - `android/app/src/main/java/cl/heatguard/clip/Telemetry.java` (`CMD_PAUSE = 12`);
  - `docs/contrato-datos.md`.
- Test: `src/lib/telemetry.test.js`: `encodeCommand(COMMAND.pause, 1)` → `[12, 1]`.

- [ ] **Step 1:** Escribir la prueba. **Step 2:** Comprobar que falla. **Step 3:** Implementar. **Step 4:** Comprobar que
  pasa.
- [ ] **Step 5:** Compilar el firmware si hay `arduino-cli` (si no, se deja anotado para que Rorro lo suba). Commit.

### Task 9: Vista del trabajador y Ahora en celular

**Files:**
- Rewrite: `src/pages/WorkerApp.jsx` según la spec §5 y el boceto `03-app.html`, sin "Registrar hidratación":
  - franja de la escala;
  - clip y batería;
  - estado en palabras;
  - anillo de exposición;
  - datos chicos (calor de obra, temperatura y humedad, movimiento, pausas hoy);
  - un botón.
- Create: `src/lib/workerView.js` con `workerHeadline(status, { reqBySupervisor, pauseLeftMin }) → { title, hint, tone }`
  y `pauseAction(status) → { label, arg } | null`:

  | Estado | Acción |
  |---|---|
  | `normal`, `cansancio` | `{ 'Tomar una pausa', 1 }` |
  | `descanso` | `{ 'Empezar pausa', 1 }` |
  | `pausa`, `finPausa` | `{ 'Volver al trabajo', 0 }` |

- Test: `src/lib/workerView.test.js`, con esas tablas exactas y los textos de la spec ("Vas bien.", "Vas con cansancio.",
  "Toca descanso.", "En pausa · quedan N min", "Pausa cumplida").
- El botón envía `COMMAND.pause` por el enlace activo: `window.HeatGuardNative.sendPause(arg)` si existe; si no, por Web
  Bluetooth con `sendCommand`. Queda en "Enviando…" hasta que cambie el estado del clip; a los 3 s sin cambio muestra
  "Mantén el botón del clip 2 s". Sin clip conectado, solo "Vincular clip".
- Supervisor en celular (< 768 px): `Ahora` usa `HeatGauge` compacto, `CrewDots` y `AttentionList`, más un enlace "Abrir
  panel completo".

- [ ] **Step 1:** Pruebas de `workerView`. **Step 2:** Comprobar que fallan. **Step 3:** Implementar. **Step 4:**
  Comprobar que pasan.
- [ ] **Step 5:** Vista. Capturas a 390×844 en los dos temas y en los estados normal, descanso y pausa.
- [ ] **Step 6:** Lint, tests y commit.

### Task 10: App Android: selector filtrado

**Files:**
- Modify:
  - `MainActivity.java` (selector de clip);
  - `ClipService.java` (búsqueda automática).
- `static boolean isHeatGuard(ScanResult r)` en `Telemetry.java` devuelve true si el registro anuncia
  `Telemetry.SERVICE` o si el nombre es `Telemetry.NAME`.
- En el selector, ignorar lo demás y redibujar la lista como máximo cada 500 ms. El texto pasa a "N clips HeatGuard".

- [ ] **Step 1:** Implementar. **Step 2:** Compilar si hay SDK de Android disponible; si no, revisión manual y nota para
  Rorro. **Step 3:** Commit.

### Task 11: App Android: contenedor WebView y puente

**Files:**
- Create: `android/app/src/main/java/cl/heatguard/clip/WebBridge.java`. Expone `@JavascriptInterface` como
  `window.HeatGuardNative`:
  - `clipState()` devuelve un JSON `{ status, name, battery, lastAt }`;
  - `link()`, `unlink()`, `sendPause(int arg)`;
  - `setSession(String json)` recibe `{ token, role, workerId }`;
  - `clearSession()`;
  - `requestPermissions()`.
- Modify: `MainActivity.java`:
  - pantalla de primera vez con la URL del servidor (valor por defecto de hoy);
  - WebView a esa URL con el puente;
  - pantalla "Sin conexión con el servidor" con el estado del clip, Reintentar y Cambiar servidor;
  - el selector filtrado (Task 10) se abre desde `link()`.
- Modify: `ClipService.java`:
  - arranca solo con el rol `trabajador`;
  - se detiene con `clearSession()` o con un 401;
  - sigue siendo el único que recibe los comandos del servidor;
  - `sendPause` escribe `[12, arg]` en la característica de comandos.
- Modify: `src/lib/api.js` y `src/context/AppContext.jsx`:
  - al iniciar o cerrar sesión, si existe `window.HeatGuardNative`, llamar a `setSession` o a `clearSession`;
  - dentro de la app (puente presente), el trabajador **no** abre el flujo de comandos (`openStream` con `workerId`);
  - una instalación con token nativo previo lo inyecta una vez como sesión web.

- [ ] **Step 1:** Puente y WebView. **Step 2:** Sesión y comandos. **Step 3:** Pantalla sin conexión.
- [ ] **Step 4:** Compilar si hay SDK (`./gradlew assembleDebug`). Si no, dejar la lista de pruebas manuales para Rorro
  en `android/README.md`.
- [ ] **Step 5:** Commit.

### Task 12: Cierre

- [ ] Actualizar `README.md` (navegación nueva, modo presentación, comando 12) y la nota del proyecto en claude.ai.
- [ ] Revisión completa de la rama con `superpowers:requesting-code-review`.
- [ ] Enviar a Rorro las capturas finales.
