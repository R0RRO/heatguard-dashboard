# HeatGuard Clip v6 (provisoria): placa perforada, XIAO ESP32-C6, sin TP4056, 74 × 48 × 21 mm

Cambios respecto de la v5:
- Carcasa 22 mm más corta (74 en vez de 96 mm). El alto (48) y el espesor (21) los fija la batería de 50 × 40 × 6.
- Placa perforada doble cara, paso 2,54, cortada a **10 × 12 agujeros (25,4 × 30,5 mm)**, sobre cuatro apoyos de
  2 mm (soldaduras hacia la tapa; recortar las colas a ~1,5 mm). Dos ganchos en el borde izquierdo y uno arriba.
- XIAO ESP32-C6 soldada a la placa con pines macho (plástico de 2,5 mm entre ambas), en las filas 1 y 7 de arriba
  hacia abajo, con el USB-C sobresaliendo 1,6 mm del borde derecho hacia la abertura de la pared.
- Debajo de la XIAO quedan 5 filas × 10 columnas para las 7 resistencias acostadas (dos por fila), el 2N2222 y el
  1N4148. La batería queda ~2 mm encima de la XIAO: cables planos, sin dejar puntas paradas.
- Distribución de la tapa (vista de frente): cámara del sensor | MPU6050 abajo, LEDs al medio y motor horizontal
  arriba | placa perforada. El interruptor va sobre la placa perforada.
- Cierre con 3 lengüetas (2 abajo, 1 arriba); a la derecha y a la izquierda no hay largo suficiente.
- Pilares para accesorios movidos a (±30,5; 16) y (−30,5; −16): los accesorios de la v3 no calzan.

## Imprimir (PLA blanco, Creality Hi)

| Archivo | Orientación (ya viene así) | Soportes |
|---|---|---|
| `HeatGuard_v6_Tapa_Frontal.stl` | cara frontal sobre la cama | no |
| `HeatGuard_v6_Base_Trasera.stl` | dorso sobre la cama | no |
| `HeatGuard_v6_Boton_Tapa.stl` | cara superior sobre la cama | no |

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
(ranura abierta hacia la unión: la tapa azul se mete desde adentro antes de cerrar); MPU6050 abajo al centro; dos
tubos porta-LED sobre él; micromotor horizontal arriba, en dos abrazaderas en C (se mete deslizando desde el lado
del contrapeso); placa perforada con la XIAO a la derecha; interruptor en la pared superior sobre la placa, con dos
pilares con perno para su soporte; canal de cables desde la cámara del sensor hasta la placa perforada.
- MPU6050 (20 mm de largo): apoyada en la cara interior, dos pernos Ø2,5 en sus agujeros del borde inferior y
  dos ganchos con 0,15 mm de holgura por lado.
- AHT10 (módulo 16 × 11 mm, pines en un extremo corto): vertical y centrado sobre la rejilla, con el chip hacia la
  rejilla (0,4 mm) y los pines abajo. Cuatro apoyos en las esquinas, tope con pestaña arriba y dos ganchos
  laterales. Para montarlo: meter el extremo del chip bajo la pestaña y bajar el de los pines hasta el clic.
- Resistencias, 2N2222 y 1N4148: en la placa perforada, bajo la XIAO.
- Paso de cables por el tabique del sensor: 4,4 mm de ancho y abierto hasta arriba.

Base: bahía centrada para la LiPo 50 × 40 × 6 con salida de cables; abertura del USB-C de la XIAO en la pared
derecha; tres pilares ciegos para accesorios (M2 × 8).

Holguras: 0,4 mm por lado en placas y piezas, 0,2 mm en el cierre.

## Supuestos a confirmar

- Interruptor: soporte metálico de 20 mm con agujeros de Ø2,2; pernos a 14,6 mm entre centros. Ranura de la palanca 6,1 × 3,5 mm.
- Botón: pulsador 6 × 6 × 5 mm (con vástago).
- Micromotor: Ø6 mm de cuerpo, eje horizontal, aros con hueco Ø6,0 y paredes de 1,8; contrapeso de hasta Ø7,6 libre hacia la derecha.

`revision/` tiene las tres piezas en posición de armado (para revisar choques o mostrarlas en el visor).
