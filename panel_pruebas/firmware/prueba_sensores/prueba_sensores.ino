// Prueba de sensores del HeatGuard Clip (XIAO ESP32-C6 o C3), sin librerías.
// Cada 2 s: busca dispositivos en el I2C y muestra lo que lee de cada sensor.
//   MPU6050 (0x68), AHT20 (0x38), BMP280 (0x76 o 0x77). Batería por el divisor en D1.
#include <Wire.h>
const int SDA_PIN = D4, SCL_PIN = D8, PIN_BATERIA = D1;

bool existe(uint8_t a) { Wire.beginTransmission(a); return Wire.endTransmission() == 0; }
void escribir(uint8_t a, uint8_t r, uint8_t v) { Wire.beginTransmission(a); Wire.write(r); Wire.write(v); Wire.endTransmission(); }
int leer(uint8_t a, uint8_t r, uint8_t *d, int n) {
  Wire.beginTransmission(a); Wire.write(r); if (Wire.endTransmission(false) != 0) return 0;
  int k = Wire.requestFrom((int)a, n); for (int i = 0; i < k; i++) d[i] = Wire.read(); return k;
}

void setup() {
  Serial.begin(115200);
  uint32_t t0 = millis(); while (!Serial && millis() - t0 < 3000) delay(10);
#if defined(ARDUINO_XIAO_ESP32C6)
  pinMode(3, OUTPUT); digitalWrite(3, LOW); pinMode(14, OUTPUT); digitalWrite(14, LOW);
#endif
  Wire.begin(SDA_PIN, SCL_PIN);
  Wire.setClock(100000);
  Serial.println("\n=== Prueba de sensores HeatGuard ===  (SDA = D4, SCL = D8)");
  iniciarAHT();
}

// AHT20: reinicio suave y calibración (comando 0xBE; el AHT10 usa 0xE1)
uint8_t estadoAHT() { uint8_t st = 0; if (Wire.requestFrom(0x38, 1) == 1) st = Wire.read(); return st; }
void iniciarAHT() {
  if (!existe(0x38)) return;
  Wire.beginTransmission(0x38); Wire.write(0xBA); Wire.endTransmission();     // reinicio suave
  delay(25);
  uint8_t st = estadoAHT();
  if (!(st & 0x08)) {
    Wire.beginTransmission(0x38); Wire.write(0xBE); Wire.write(0x08); Wire.write(0x00); Wire.endTransmission();
    delay(15);
    st = estadoAHT();
  }
  Serial.printf("AHT20 estado 0x%02X (%s)\n", st, (st & 0x08) ? "calibrado" : "SIN calibrar");
}

bool leerAHT(float &t, float &h) {
  // Diagnóstico: primero solo leer el estado (no gasta energía); si eso ya falla, el problema es de conexión
  int n0 = Wire.requestFrom(0x38, 1);
  uint8_t st0 = n0 == 1 ? Wire.read() : 0;
  Serial.printf("  AHT20    estado antes de medir: %s 0x%02X\n", n0 == 1 ? "leído" : "NO se pudo leer", st0);
  for (int intento = 0; intento < 3; intento++) {
    Wire.beginTransmission(0x38); Wire.write(0xAC); Wire.write(0x33); Wire.write(0x00);
    if (Wire.endTransmission() != 0) { delay(20); continue; }
    delay(85);
    for (int espera = 0; espera < 5; espera++) {
      uint8_t d[7] = {0};
      int n = Wire.requestFrom(0x38, 7);
      for (int i = 0; i < n; i++) d[i] = Wire.read();
      if (n >= 6 && !(d[0] & 0x80)) {
        uint32_t rh = ((uint32_t)d[1] << 12) | ((uint32_t)d[2] << 4) | (d[3] >> 4);
        uint32_t rt = (((uint32_t)d[3] & 0x0F) << 16) | ((uint32_t)d[4] << 8) | d[5];
        if (rh == 0 && rt == 0) break;
        h = rh * 100.0 / 1048576.0; t = rt * 200.0 / 1048576.0 - 50.0;
        return true;
      }
      delay(20);
    }
    Serial.println("  AHT20    dejó de responder al medir: esperando 1 s y reintentando");
    delay(1000);
    iniciarAHT();
  }
  return false;
}

void loop() {
  Serial.print("\nDispositivos I2C encontrados:");
  int n = 0;
  for (uint8_t a = 1; a < 127; a++) if (existe(a)) { Serial.printf(" 0x%02X", a); n++; }
  if (!n) Serial.print(" ninguno (revisar 3V3, GND, SDA y SCL; que SDA y SCL no estén cruzados)");
  Serial.println();

  // MPU6050
  if (existe(0x68)) {
    escribir(0x68, 0x6B, 0x00);                               // despertar
    escribir(0x68, 0x1C, 0x00);                               // acelerómetro ±2 g (16384 por g)
    uint8_t d[14];
    if (leer(0x68, 0x3B, d, 14) == 14) {
      float ax = (int16_t)(d[0] << 8 | d[1]) / 16384.0f, ay = (int16_t)(d[2] << 8 | d[3]) / 16384.0f, az = (int16_t)(d[4] << 8 | d[5]) / 16384.0f;
      float t = (int16_t)(d[6] << 8 | d[7]) / 340.0f + 36.53f;
      Serial.printf("  MPU6050  OK  acel x %.2f  y %.2f  z %.2f g  (quieto: uno de los tres ~1 g)  temp. chip %.1f C\n", ax, ay, az, t);
    }
  } else Serial.println("  MPU6050  NO responde (0x68)");

  // BMP280 (solo se confirma el chip)
  uint8_t bmp = existe(0x77) ? 0x77 : (existe(0x76) ? 0x76 : 0);
  if (bmp) { uint8_t id = 0; leer(bmp, 0xD0, &id, 1);
    Serial.printf("  BMP280   %s en 0x%02X (id 0x%02X)\n", id == 0x58 ? "OK" : (id == 0x60 ? "es un BME280" : "responde, id raro"), bmp, id); }
  else Serial.println("  BMP280   NO responde (0x76/0x77)  (no lo usa el firmware: no es grave)");

  // AHT20
  if (existe(0x38)) {
    float t, h;
    if (leerAHT(t, h)) Serial.printf("  AHT20    OK  temperatura %.1f C   humedad %.1f %%\n", t, h);
    else Serial.println("  AHT20    responde pero no entrega medición (revisar 3V3/GND del módulo)");
  } else Serial.println("  AHT20    NO responde (0x38)");

  // Batería
  uint32_t mv = 0; for (int i = 0; i < 16; i++) mv += analogReadMilliVolts(PIN_BATERIA);
  float v = mv / 16.0f * 2.0f / 1000.0f;
  Serial.printf("  Bateria  %.2f V  %s\n", v, v < 0.5f ? "(sin batería o divisor sin conectar; con USB solo es normal)" : "");
  delay(2000);
}
