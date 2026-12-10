// Datos del producto HeatGuard Clip v2 (fuente: documento técnico del proyecto).
// Coordenadas de los puntos de interés en mm, ya en el espacio del visor 3D:
// x = largo, y = alto, z = hacia el frente (cara con sensor y LED).

export const HOTSPOTS = [
  { id: 'sensor', n: 1, group: 'front', pos: [-25, -1, 10.3], normal: [0, 0, 1],
    title: 'Sensor de temperatura y humedad',
    desc: 'Módulo AHT20 + BMP280 detrás de una rejilla hexagonal. Va en una cámara aislada de la electrónica, con ventilación abajo y al costado, para medir el aire y no el calor del propio clip.' },
  { id: 'led-estado', n: 2, group: 'front', pos: [-6.3, 5.3, 10.8], normal: [0, 0, 1],
    title: 'LED de estado',
    desc: 'Verde parpadeante = condición óptima · amarillo = cansancio · rojo + vibración = toca descanso · azul fijo = en pausa · azul parpadeante + vibración = pausa cumplida. El clip calcula la exposición acumulada (calor + movimiento) y decide solo, con o sin el panel.' },
  { id: 'led-bateria', n: 3, group: 'front', pos: [3.7, 5.3, 10.8], normal: [0, 0, 1],
    title: 'LED de batería',
    desc: 'Al encender muestra 3 s el nivel: rojo parpadeante bajo 20 %, rojo hasta 50 %, verde parpadeante hasta 80 %, verde sobre 80 %. Con el USB enchufado entra en modo carga: un destello cada 10 s (rojo si está baja, verde si carga) y verde fijo sobre 95 %.' },
  { id: 'usb', n: 4, group: 'front', pos: [37.4, 4.1, -0.7], normal: [1, 0, 0],
    title: 'Puerto USB-C',
    desc: 'Carga la batería y sirve para programar el firmware sin abrir la carcasa. Un collar impreso aparte fija el conector a la pared. La XIAO carga a unos 100 mA; mientras carga, el clip apaga sensores, Bluetooth y motor.' },
  { id: 'switch', n: 5, group: 'front', pos: [22.8, 24.3, 3.75], normal: [0, 1, 0],
    title: 'Interruptor',
    desc: 'Interruptor deslizante que corta la batería. Con el clip apagado no carga.' },
  { id: 'acel', n: 6, group: 'front', pos: [-1.3, -10.9, 7.2], normal: null, interior: true,
    title: 'Acelerómetro',
    desc: 'GY-521 (MPU6050). Entrega un índice de movimiento que se suma, junto con el calor, a la exposición acumulada. Describe cuánto se mueve el clip; no mide la tasa metabólica.' },
  { id: 'xiao', n: 7, group: 'front', pos: [24.1, 4.1, 1.4], normal: null, interior: true,
    title: 'Microcontrolador',
    desc: 'Seeed XIAO ESP32-C6 soldada sobre una placa perforada con las resistencias: Bluetooth 5 con antena cerámica integrada y cargador LiPo.' },
  { id: 'motor', n: 8, group: 'front', pos: [-1.3, 9.5, -1.4], normal: null, interior: true,
    title: 'Motor de vibración',
    desc: 'Motor plano alimentado desde la batería con un transistor 2N2222. Cuando toca descanso vibra 5 veces cada 40 s; al cumplirse la pausa vuelve a vibrar hasta que el trabajador la cierre.' },
  { id: 'boton', n: 9, group: 'front', pos: [-25, 25.6, 3.85], normal: [0, 1, 0],
    title: 'Botón de pausa',
    desc: 'Pulsador en la pared superior. Hay que mantenerlo presionado 2 s para que no se active por accidente: la primera vez comienza la pausa de hidratación y descanso (LED azul fijo) y la segunda la termina. También se puede desde la app del trabajador.' },
  { id: 'bateria', n: 10, group: 'battery', pos: [0, 0, -7], normal: null, interior: true,
    title: 'Batería',
    desc: 'LiPo 50 × 40 × 6 mm, 3,7 V, con circuito de protección. Va en la base, detrás de la electrónica.' },
];

export const LED_STATES = {
  normal:    { label: 'Óptimo',         color: '#22c55e', blink: 'slow', vibrate: false, text: 'Verde parpadeante: condición óptima. El clip solo acumula la exposición.' },
  cansancio: { label: 'Cansancio',      color: '#eab308', blink: null, vibrate: false, text: 'Amarillo: la exposición acumulada pasó el umbral de cansancio. Se acerca la pausa.' },
  descanso:  { label: 'Toca descanso',  color: '#ef4444', blink: null, vibrate: true, text: 'Rojo y 5 vibraciones cada 40 s: toca la pausa de hidratación y descanso. Mantener el botón 2 s para comenzarla.' },
  pausa:     { label: 'En pausa',       color: '#3b82f6', blink: null, vibrate: false, text: 'Azul fijo: en pausa. La exposición acumulada baja mientras dura.' },
  finPausa:  { label: 'Pausa cumplida', color: '#3b82f6', blink: 'fast', vibrate: true, text: 'Azul parpadeante y vibración: se cumplió el tiempo de pausa. Mantener el botón 2 s para volver al trabajo.' },
};

export const SPECS = [
  { title: 'Medidas', rows: [['Carcasa', '74 × 48 × 22 mm'], ['Con clip de chaleco', 'unos 36 mm de espesor'], ['Material', 'PLA o PETG, color claro']] },
  { title: 'Sensado', rows: [['Temperatura y humedad', 'AHT20 + BMP280'], ['Movimiento', 'MPU6050 (acelerómetro)'], ['Indicador térmico', 'Sensación térmica: Heat Index del NWS (auxiliar, no WBGT)'], ['Exposición acumulada', 'Calor × movimiento (regla sin validar)']] },
  { title: 'Alertas y entradas', rows: [['Estado', 'LED RGB: verde / amarillo / rojo / azul'], ['Batería', 'LED rojo / verde'], ['Aviso físico', 'Vibración'], ['Botón', 'Pausa · mantener 2 s']] },
  { title: 'Conectividad y energía', rows: [['Radio', 'Bluetooth LE 5'], ['Batería', 'LiPo 3,7 V · 1000 mAh'], ['Carga', 'USB-C, unos 100 mA']] },
];

export const COMPONENTS = [
  ['Seeed XIAO ESP32-C6', 'Microcontrolador, Bluetooth y carga LiPo', '—'],
  ['AHT20 + BMP280', 'Temperatura y humedad ambiente', 'I2C 0x38 (SDA D4, SCL D8)'],
  ['MPU6050 (GY-521)', 'Índice de movimiento (exposición acumulada)', 'I2C 0x68'],
  ['Motor plano + 2N2222 (desde la batería)', 'Alerta por vibración', 'D7'],
  ['LED RGB de estado', 'Verde / amarillo / rojo / azul', 'D2, D3, D6'],
  ['LED de batería (rojo / verde)', 'Nivel al encender y modo carga', 'D9, D10'],
  ['Divisor 10k / 20k desde 5V', 'Detecta el USB enchufado (modo carga)', 'D5'],
  ['Pulsador táctil 6×6 + tapa', 'Comenzar y terminar la pausa', 'D0 → GND (pull-up interno)'],
  ['LiPo 50 × 40 × 6 con protección', 'Energía, con interruptor', 'D1 (divisor 220k / 220k)'],
];

// Señales del clip hacia el trabajador (simulación en la vista Producto)
export const SIGNALS = {
  registro: { label: 'Botón mantenido', color: '#22c55e', text: 'El clip confirma con una vibración.' },
  recordatorio: { label: '—', color: '#22d3ee', text: '' },
};

export const MOUNTS = {
  none: { label: 'Sin accesorio', text: 'Solo la carcasa de dos piezas (tapa frontal y base trasera).' },
  clip: { label: 'Clip de chaleco', text: 'Pinza para el chaleco o la ropa de alta visibilidad. El clip se monta y se saca a mano: se apoya girado y se gira un cuarto de vuelta hasta que hace clic (montura naranja pegada al dorso).' },
  casco: { label: 'Placa de casco', text: 'Placa cóncava (radio 110 mm) que se pega al costado del casco con cinta VHB, sin perforarlo. Usa la misma montura de cuarto de vuelta.' },
};
