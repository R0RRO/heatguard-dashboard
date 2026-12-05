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

La base tiene una ceja que entra 6 mm en la tapa con 6 lengüetas tipo puente de 4,2 mm de alto (tres abajo, dos
arriba, una a la derecha), sujetas por los dos extremos y con el diente al centro. Las de arriba y abajo miden
20 mm, con 1,1 mm de espesor y diente de 0,6; la de la derecha 16 mm, 0,9 y 0,5. La ranura de la tapa termina
justo donde el diente cruza la pared, así que al cerrar el diente tira las dos mitades una contra otra (sin juego).
La ranura bajo cada lengüeta se imprime como puente, sin soportes. Para abrir: uña o destornillador plano en la
muesca del borde inferior y girar. Las lengüetas flexan en el plano de impresión (no entre capas).

## Distribución interna

Tapa (mirando por dentro): cámara aislada del sensor con la rejilla; botón de hidratación arriba, sobre la cámara
(ranura abierta hacia la unión: la tapa azul se mete desde adentro antes de cerrar); antena (contorno marcado);
micromotor (Ø6) en dos abrazaderas en C; interruptor grande en la pared superior con dos pilares con perno para sus
orejas; zonas marcadas en relieve para las resistencias de los LEDs (R, G, B, BAT), el divisor de batería
(220k + 220k), la resistencia de base (1k), el 2N2222 (Q) y el 1N4148 (D); canal de cables desde la cámara del
sensor hasta la XIAO; tubos porta-LED.
- XIAO: hueco libre de 24,7 mm desde la pared derecha, marcado con un contorno, con dos apoyos y el USB-C en la
  pared. Sin ganchos (fijarla con una gota de silicona o cinta doble faz si hace falta).
- MPU6050 (20 mm de largo): apoyada directo en la cara interior, con dos pernos Ø2,5 que entran en sus agujeros
  del borde inferior y dos ganchos a esa altura.
- HTU21D: tres apoyos de 2 mm (el sensor queda a 2 mm de la rejilla); se eliminó el apoyo superior del lado de la XIAO.

Base: bahía para la LiPo 50 × 40 × 6 con salida de cables; TP4056 con reborde a la derecha y dos ganchos
flexibles integrados en el dorso (por eso hay ranuras en el dorso, quedan tapadas por el accesorio); abertura del
USB-C de carga abajo; tres pilares ciegos para los accesorios de la v3 (tornillos M2 × 8 desde el accesorio).

Holguras: 0,4 mm por lado en placas y piezas, 0,25 mm en el cierre.

## Supuestos a confirmar

- Interruptor: cuerpo 16 × 7 × 7,5 mm, soporte metálico de 20 mm con agujeros de Ø2,2 a 18 mm entre centros
  (supuesto: agujeros a 1 mm de cada extremo; medir y ajustar `pitch`), ranura de la palanca de 7,6 × 3,5 mm.
- Botón: pulsador 6 × 6 × 5 mm (con vástago).
- Micromotor: Ø6 mm de cuerpo, aros con hueco Ø6,0 (se inserta deslizando desde abajo) y abertura de 5,2; contrapeso de hasta Ø7,6.

`revision/` tiene las tres piezas en posición de armado (para revisar choques o mostrarlas en el visor).
