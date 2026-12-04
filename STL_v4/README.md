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

La base tiene una ceja que entra 6 mm en la tapa con 6 lengüetas tipo puente de 4,2 mm de alto (tres abajo, dos arriba, una a la
derecha), sujetas por los dos extremos y con el diente al centro. La ranura bajo cada lengüeta se imprime como
puente, sin soportes. Se cierra apretando hasta oír el clic. Para abrir: meter una uña o un destornillador plano
en la muesca del borde inferior y girar. El diente tiene la cara de retención a ~45° para que se pueda abrir
muchas veces sin romperse. Las lengüetas flexan en el plano de impresión (no entre capas).

## Distribución interna

Tapa (mirando por dentro): cámara aislada del sensor con la rejilla; botón de hidratación arriba, sobre la cámara
(ranura abierta hacia la unión: la tapa azul se mete desde adentro antes de cerrar); antena (contorno marcado);
micromotor 612 en dos abrazaderas en C; interruptor grande en la pared superior con dos pilares con perno para sus
orejas; zonas marcadas en relieve para las resistencias de los LEDs (R, G, B, BAT), el divisor de batería
(220k + 220k), la resistencia de base (1k), el 2N2222 (Q) y el 1N4148 (D); canal de cables desde la cámara del
sensor hasta la XIAO; tubos porta-LED.
- XIAO: alojamiento de 23,1 mm de largo. El USB-C entra en la pared derecha bajo dos pestañas; en el borde
  izquierdo una viga tipo puente con un diente la retiene con un clic (entrar primero el lado del USB, en ángulo,
  y luego bajar el otro extremo).
- MPU6050 (20 mm de largo): dos pilares con perno Ø2,5 que entran en sus agujeros del borde inferior y dos
  ganchos en los extremos.
- HTU21D: cuatro apoyos; el superior derecho (visto desde dentro) es 2,5 mm más corto.

Base: bahía para la LiPo 50 × 40 × 6 con salida de cables; TP4056 con reborde a la derecha y dos ganchos
flexibles integrados en el dorso (por eso hay ranuras en el dorso, quedan tapadas por el accesorio); abertura del
USB-C de carga abajo; tres pilares ciegos para los accesorios de la v3 (tornillos M2 × 8 desde el accesorio).

Holguras: 0,4 mm por lado en placas y piezas, 0,25 mm en el cierre.

## Supuestos a confirmar

- Interruptor: cuerpo 16 × 7 × 7,5 mm, soporte metálico de 20 mm con agujeros de Ø2,2 a 18 mm entre centros
  (supuesto: agujeros a 1 mm de cada extremo; medir y ajustar `pitch`), ranura de la palanca de 7,6 × 3,5 mm.
- Botón: pulsador 6 × 6 × 5 mm (con vástago).
- Micromotor 612: Ø6 × 12 mm de cuerpo y contrapeso de hasta Ø7,6.

`revision/` tiene las tres piezas en posición de armado (para revisar choques o mostrarlas en el visor).
