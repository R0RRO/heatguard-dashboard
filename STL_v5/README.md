# HeatGuard Clip v5 (provisoria): XIAO ESP32-C6 sin TP4056

Cambios respecto de la v4:
- XIAO ESP32-C6 con dos tiras de pines macho (2 × 7, paso 2,54, filas a 15,24 mm) soldadas con el plástico bajo la
  placa y los pines largos (~6 mm) hacia la tapa. Se clavan en un zócalo impreso de dos barras (agujeros Ø1,35,
  6,6 mm de profundidad); el plástico de las tiras apoya sobre las barras. Componentes y USB-C quedan hacia el dorso.
  Entre las barras hay un canal abierto en los extremos para los cables de BAT+ / BAT−.
- La batería carga por el USB-C de la XIAO (unos 100–120 mA). Abertura del USB-C en la pared derecha, en las dos mitades.
- Sin TP4056: se quitaron su alojamiento, los brazos del dorso y su abertura USB-C. Sin contorno de antena (la C6 trae antena).
- Supuestos a confirmar con la placa en mano: filas a 15,24 mm, pines centrados a lo largo de la placa, largo de los
  pines (si son más largos de 6,6 mm, recortarlos).

## Imprimir (PLA blanco, Creality Hi)

| Archivo | Orientación (ya viene así) | Soportes |
|---|---|---|
| `HeatGuard_v5_Tapa_Frontal.stl` | cara frontal sobre la cama | no |
| `HeatGuard_v5_Base_Trasera.stl` | dorso sobre la cama | no |
| `HeatGuard_v5_Boton_Tapa.stl` | cara superior sobre la cama | no |

Capa 0,2 mm, 3 perímetros (las lengüetas y ganchos trabajan mejor macizos), relleno 20 %, sin brim.
Rellenar el logo grabado con pintura o marcador y limpiar el sobrante.

## Cierre

La base tiene una ceja de 1,5 mm que entra 6 mm en la tapa con 6 lengüetas tipo puente de 4,8 mm de alto (tres
abajo, dos arriba, una a la derecha), sujetas por los dos extremos y con el diente al centro. Arriba y abajo: 20 mm
de largo, 1,1 de espesor, diente de 0,75 y 8 mm de ancho; derecha: 16 mm, 0,9 y 0,6. La cara de retención del
diente es empinada (~65°) y la ranura de la tapa termina justo donde engancha, así que el cierre queda apretado y sin
juego. Para abrir: destornillador plano en la muesca del borde inferior y hacer palanca. Deformación de las
lengüetas al cerrar ≈ 2,5 % (límite razonable para PLA). Sin soportes: la ranura bajo cada lengüeta es un puente. Refuerzos: la ceja se engruesa 1 mm hacia adentro en los
3 mm a cada lado de cada lengüeta, y la unión de la ceja con la pared de la base tiene 3,7 mm de alto.

## Distribución interna

Tapa (mirando por dentro): cámara aislada del sensor con la rejilla; botón de hidratación arriba, sobre la cámara
(ranura abierta hacia la unión: la tapa azul se mete desde adentro antes de cerrar); micromotor (Ø6) en dos abrazaderas en C; interruptor grande en la pared superior con dos pilares con perno para sus
orejas; rebajes para las resistencias de los LEDs (R, G, B, BAT), el divisor de batería
(220k + 220k), la resistencia de base (1k), el 2N2222 (Q) y el 1N4148 (D); canal de cables desde la cámara del
sensor hasta la XIAO; tubos porta-LED.
- MPU6050 (20 mm de largo): apoyada en la cara interior, dos pernos Ø2,5 en sus agujeros del borde inferior y
  dos ganchos con 0,15 mm de holgura por lado.
- AHT10 (módulo 16 × 11 mm, pines en un extremo corto): vertical y centrado sobre la rejilla, con el chip hacia la
  rejilla (0,4 mm) y los pines abajo. Cuatro apoyos en las esquinas, tope con pestaña arriba y dos ganchos
  laterales. Para montarlo: meter el extremo del chip bajo la pestaña y bajar el de los pines hasta el clic.
- Resistencias, 2N2222 y 1N4148: rebajes de 0,6 mm con el nombre en relieve en el fondo, para pegarlos dentro.
- Paso de cables por el tabique del sensor: 4,4 mm de ancho y abierto hasta arriba.

Base: bahía para la LiPo 50 × 40 × 6 con salida de cables; abertura del USB-C de la XIAO en la pared derecha;
tres pilares ciegos para los accesorios de la v3 (tornillos M2 × 8 desde el accesorio).

Holguras: 0,4 mm por lado en placas y piezas, 0,2 mm en el cierre.

## Supuestos a confirmar

- Interruptor: soporte metálico de 20 mm con agujeros de Ø2,2; pernos a 14,6 mm entre centros. Ranura de la palanca 6,1 × 3,5 mm.
- Botón: pulsador 6 × 6 × 5 mm (con vástago).
- Micromotor: Ø6 mm de cuerpo, aros con hueco Ø6,0, paredes de 1,8 y 3,5 mm de alto (se inserta deslizando desde abajo) y abertura de 5,2; contrapeso de hasta Ø7,6.

`revision/` tiene las tres piezas en posición de armado (para revisar choques o mostrarlas en el visor).
