# HeatGuard Clip v4

Carcasa con cierre a presión (sin tornillos), ganchos para las placas y guías internas. Generada con CadQuery:
`python3 heatguard_clip_v4.py` (requiere `pip install cadquery trimesh`). Las medidas de cada pieza están al
inicio del script; si una pieza real es distinta, se cambia ahí y se vuelve a generar.

## Imprimir (PLA blanco, Creality Hi)

| Archivo | Orientación (ya viene así) | Soportes |
|---|---|---|
| `HeatGuard_v4_Tapa_Frontal.stl` | cara frontal sobre la cama | no |
| `HeatGuard_v4_Base_Trasera.stl` | dorso sobre la cama | no |
| `HeatGuard_v4_Boton_Tapa.stl` | cara superior sobre la cama | no |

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
(ranura abierta hacia la unión: la tapa azul se mete desde adentro antes de cerrar); antena (contorno marcado);
micromotor (Ø6) en dos abrazaderas en C; interruptor grande en la pared superior con dos pilares con perno para sus
orejas; rebajes para las resistencias de los LEDs (R, G, B, BAT), el divisor de batería
(220k + 220k), la resistencia de base (1k), el 2N2222 (Q) y el 1N4148 (D); canal de cables desde la cámara del
sensor hasta la XIAO; tubos porta-LED.
- XIAO: hueco libre desde la pared derecha con marco, dos apoyos 3 mm más atrás que en la versión anterior y una
  plataforma central de 2 mm para pegarla. El USB-C sale por la pared.
- MPU6050 (20 mm de largo): apoyada en la cara interior, dos pernos Ø2,5 en sus agujeros del borde inferior y
  dos ganchos con 0,15 mm de holgura por lado.
- AHT10 (módulo 16 × 11 mm, pines en un extremo corto): vertical y centrado sobre la rejilla, con el chip hacia la
  rejilla (0,4 mm) y los pines abajo. Cuatro apoyos en las esquinas, tope con pestaña arriba y dos ganchos
  laterales. Para montarlo: meter el extremo del chip bajo la pestaña y bajar el de los pines hasta el clic.
- Resistencias, 2N2222 y 1N4148: rebajes de 0,6 mm con el nombre en relieve en el fondo, para pegarlos dentro.
- Paso de cables por el tabique del sensor: 4,4 mm de ancho y abierto hasta arriba.

Base: bahía para la LiPo 50 × 40 × 6 con salida de cables; TP4056 con reborde a la derecha y dos ganchos
flexibles integrados en el dorso (por eso hay ranuras en el dorso, quedan tapadas por el accesorio); abertura del
USB-C de carga abajo; tres pilares ciegos para los accesorios de la v3 (tornillos M2 × 8 desde el accesorio).

Holguras: 0,4 mm por lado en placas y piezas, 0,2 mm en el cierre.

## Supuestos a confirmar

- Interruptor: soporte metálico de 20 mm con agujeros de Ø2,2; pernos a 14,6 mm entre centros. Ranura de la palanca 6,1 × 3,5 mm.
- Botón: pulsador 6 × 6 × 5 mm (con vástago).
- Micromotor: Ø6 mm de cuerpo, aros con hueco Ø6,0, paredes de 1,8 y 3,5 mm de alto (se inserta deslizando desde abajo) y abertura de 5,2; contrapeso de hasta Ø7,6.

`revision/` tiene las tres piezas en posición de armado (para revisar choques o mostrarlas en el visor).
