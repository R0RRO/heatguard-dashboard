# HeatGuard Clip v6 (provisoria): placa perforada, XIAO ESP32-C6, sin TP4056, 74 × 48 × 22 mm

Componentes comprados (pinout.cl): XIAO ESP32-C6, GY-521 (MPU6050), módulo AHT20 + BMP280, módulo vibrador PWM,
LEDs RGB de 5 mm cátodo común, pulsadores 6 × 6 × 5, placa perforada doble cara 5 × 7, kit de resistencias.

- Placa perforada cortada a **8 × 12 agujeros (20,3 × 30,5 mm)**, sobre cuatro apoyos de 2 mm (soldaduras hacia la
  tapa; colas recortadas a ~1,5 mm). Dos ganchos a la izquierda y uno abajo.
- XIAO ESP32-C6 soldada con pines macho (plástico de 2,5 mm) en las filas 0 y 6, USB-C 1,6 mm fuera del borde
  hacia la abertura de la pared. Debajo, 6 resistencias acostadas (filas 7–10) y la fila 11 como bus de GND.
- Módulo vibrador (≈ 23 × 21 × 5 mm, motor plano Ø10): reemplaza al motor de Ø6, el 2N2222, la 1k y el 1N4148.
  Va sobre los dos LEDs, con el motor hacia la batería; dos pilares con perno en sus agujeros (Ø3 a 15 mm, borde
  superior: supuesto) y dos apoyos abajo. VCC a la batería después del interruptor (arranca desde ~3,7 V), IN a D7.
  Sacarle o doblar los pines del conector y soldar cables.
- AHT20 + BMP280 (≈ 15,5 × 16 mm, medidas de catálogo): vertical sobre la rejilla, sensores hacia el frente, pines
  abajo. Cámara del sensor de 20 mm. Direcciones I2C 0x38 (AHT20, ya la lee el firmware) y 0x76/0x77 (BMP280).
- LED de batería: un LED RGB más, usando solo rojo (D9) y azul (D10); el verde queda sin conectar.
- Sin TP4056: la LiPo (con protección) carga por el USB-C de la XIAO (~100–120 mA). Batería → interruptor → BAT+.
- Espesor 22 mm (1 mm más) para que el módulo vibrador quepa entre los LEDs y la batería.
- Cierre reforzado: ceja de 2 mm que entra 7 mm en la tapa; 3 lengüetas puente de 5,5 mm de alto y 1,3 mm de
  espesor (dos de 22 mm abajo con diente de 0,7 y una de 24 mm arriba con diente de 0,8; dientes de 10 mm de ancho),
  cara de retención a ~65° y sin juego; refuerzos de 1,2 mm en los extremos de cada lengüeta y unión ceja-pared
  hasta la batería. Deformación al cerrar ≈ 2,2 %. A la derecha la ceja se corta junto a la placa perforada.
- Pilares para accesorios en (±30,5; 16) y (−30,5; −16).
- La bornera 2EDG no va adentro: con el enchufe mide ~18 mm de alto y no cabe.

## Imprimir (PLA blanco, Creality Hi)

| Archivo | Orientación (ya viene así) | Soportes |
|---|---|---|
| `HeatGuard_v6_Tapa_Frontal.stl` | cara frontal sobre la cama | no |
| `HeatGuard_v6_Base_Trasera.stl` | dorso sobre la cama | no |
| `HeatGuard_v6_Boton_Tapa.stl` | cara superior sobre la cama | no |

Capa 0,2 mm, 3 perímetros (las lengüetas y ganchos trabajan mejor macizos), relleno 20 %, sin brim.
Rellenar el logo grabado con pintura o marcador y limpiar el sobrante.

## Cierre

La base tiene una ceja de 2 mm que entra 7 mm en la tapa, con 3 lengüetas tipo puente (dos abajo, una arriba)
sujetas por los dos extremos y con el diente al centro. La cara de retención del diente es empinada (~65°) y la
ranura de la tapa termina justo donde engancha, así que el cierre queda apretado y sin juego. Para abrir:
destornillador plano en la muesca del borde inferior y hacer palanca. Sin soportes: la ranura bajo cada lengüeta
se imprime como puente.

## Distribución interna

Tapa (mirando por dentro): cámara aislada del sensor con la rejilla; botón de hidratación arriba, sobre la cámara
(ranura abierta hacia la unión: la tapa azul se mete desde adentro antes de cerrar); MPU6050 abajo al centro; dos
tubos porta-LED sobre él y el módulo vibrador encima de los LEDs; placa perforada con la XIAO a la derecha;
interruptor en la pared superior sobre la placa, con dos pilares con perno para su soporte; canal de cables desde
la cámara del sensor hasta la placa perforada.
- MPU6050 (20 mm de largo): apoyada en la cara interior, dos pernos Ø2,5 en sus agujeros del borde inferior y
  dos ganchos con 0,15 mm de holgura por lado.
- AHT20 + BMP280: cuatro apoyos en las esquinas, tope con pestaña arriba y dos ganchos laterales. Para montarlo:
  meter el extremo superior bajo la pestaña y bajar el de los pines hasta el clic.
- Resistencias: en la placa perforada, bajo la XIAO (ver HeatGuard_v6_placa_cableado.png).
- Paso de cables por el tabique del sensor: 4,4 mm de ancho y abierto hasta arriba.

Base: bahía centrada para la LiPo 50 × 40 × 6 con salida de cables; abertura del USB-C de la XIAO en la pared
derecha; tres pilares ciegos para accesorios (M2 × 8).

Holguras: 0,4 mm por lado en placas y piezas, 0,2 mm en el cierre.

## Supuestos a confirmar

- Interruptor: soporte metálico de 20 mm con agujeros de Ø2,2; pernos a 14,6 mm entre centros. Ranura de la palanca 6,1 × 3,5 mm.
- Botón: pulsador 6 × 6 × 5 mm (con vástago).
- Módulo vibrador: medidas y agujeros de catálogo; confirmar con el módulo en mano.

`revision/` tiene las tres piezas en posición de armado (para revisar choques o mostrarlas en el visor).

## Collar del USB-C (pieza aparte, opcional)

`HeatGuard_v6_Collar_USB_holgura_05.stl` (o `_holgura_08` si el conector no pasa): calza a presión en la abertura del USB-C de
la pared derecha y abraza la carcasa metálica del conector, así la XIAO queda fija. Tiene una pestaña arriba, por
dentro, que apoya en la cara interior de la pared. Se pone en la mitad de abertura de la tapa, con la XIAO ya en su
lugar, y la base la encierra al cerrar. Imprimir con la cara exterior sobre la cama (generador: `collar_usb_v6.py`).
