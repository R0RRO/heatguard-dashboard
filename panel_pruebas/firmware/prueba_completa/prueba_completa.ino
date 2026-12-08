// Prueba completa del HeatGuard Clip (XIAO ESP32-C6 o C3), sin librerías.
// Recorre todo una vez y deja un resumen; después muestra los sensores cada 3 s.
//   1 sensores I2C (MPU6050, AHT20, BMP280) · 2 batería · 3 LED de estado · 4 LED de batería · 5 motor
//   6 botón (hay que presionarlo) · 7 movimiento (hay que mover el clip)
#include <Wire.h>
const int SDA_PIN = D4, SCL_PIN = D8, PIN_BATERIA = D1;
const int LED_R = D6, LED_G = D3, LED_B = D2, BAT_R = D9, BAT_B = D10, MOTOR = D7, BOTON = D0, PIN_USB = D5;

bool okMPU, okAHT, okBMP, okBat, okBoton, okMov;
float tempAHT = NAN, humAHT = NAN, voltBat = 0;

bool existe(uint8_t a) { Wire.beginTransmission(a); return Wire.endTransmission() == 0; }
void escribir(uint8_t a, uint8_t r, uint8_t v) { Wire.beginTransmission(a); Wire.write(r); Wire.write(v); Wire.endTransmission(); }
int leer(uint8_t a, uint8_t r, uint8_t *d, int n) {
  Wire.beginTransmission(a); Wire.write(r); if (Wire.endTransmission(false) != 0) return 0;
  int k = Wire.requestFrom((int)a, n); for (int i = 0; i < k; i++) d[i] = Wire.read(); return k;
}
void led(int r, int g, int b) { analogWrite(LED_R, r); analogWrite(LED_G, g); analogWrite(LED_B, b); }
void ledBat(int r, int b) { analogWrite(BAT_R, r); analogWrite(BAT_B, b); }
void paso(const char *t) { Serial.printf("\n==== %s ====\n", t); }

bool leerMPU(float &ax, float &ay, float &az) {
  uint8_t d[6];
  if (leer(0x68, 0x3B, d, 6) != 6) return false;
  ax = (int16_t)(d[0] << 8 | d[1]) / 16384.0f; ay = (int16_t)(d[2] << 8 | d[3]) / 16384.0f; az = (int16_t)(d[4] << 8 | d[5]) / 16384.0f;
  return true;
}
void iniciarAHT() {
  Wire.beginTransmission(0x38); Wire.write(0xBA); Wire.endTransmission(); delay(25);
  uint8_t st = 0; if (Wire.requestFrom(0x38, 1) == 1) st = Wire.read();
  if (!(st & 0x08)) { Wire.beginTransmission(0x38); Wire.write(0xBE); Wire.write(0x08); Wire.write(0x00); Wire.endTransmission(); delay(15); }
}
bool leerAHT(float &t, float &h) {
  for (int intento = 0; intento < 2; intento++) {
    Wire.beginTransmission(0x38); Wire.write(0xAC); Wire.write(0x33); Wire.write(0x00);
    if (Wire.endTransmission() == 0) {
      delay(85);
      for (int e = 0; e < 5; e++) {
        uint8_t d[7] = {0}; int n = Wire.requestFrom(0x38, 7);
        for (int i = 0; i < n; i++) d[i] = Wire.read();
        if (n >= 6 && !(d[0] & 0x80)) {
          uint32_t rh = ((uint32_t)d[1] << 12) | ((uint32_t)d[2] << 4) | (d[3] >> 4);
          uint32_t rt = (((uint32_t)d[3] & 0x0F) << 16) | ((uint32_t)d[4] << 8) | d[5];
          if (rh || rt) { h = rh * 100.0 / 1048576.0; t = rt * 200.0 / 1048576.0 - 50.0; return true; }
        }
        delay(20);
      }
    }
    delay(500); iniciarAHT();
  }
  return false;
}
float leerBateria() { uint32_t mv = 0; for (int i = 0; i < 16; i++) mv += analogReadMilliVolts(PIN_BATERIA); return mv / 16.0f * 2.0f / 1000.0f; }
int porcentaje(float v) { return constrain((int)((v - 3.3f) / (4.2f - 3.3f) * 100), 0, 100); }

void setup() {
  Serial.begin(115200);
  pinMode(MOTOR, OUTPUT); digitalWrite(MOTOR, LOW);
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(PIN_USB, INPUT_PULLDOWN);
  pinMode(BAT_R, OUTPUT); pinMode(BAT_B, OUTPUT);
  led(0, 0, 0); ledBat(0, 0);
#if defined(ARDUINO_XIAO_ESP32C6)
  pinMode(3, OUTPUT); digitalWrite(3, LOW); pinMode(14, OUTPUT); digitalWrite(14, LOW);
#endif
  uint32_t t0 = millis(); while (!Serial && millis() - t0 < 15000) delay(10);
  delay(4000);                                           // tiempo para que se abra el monitor
  Serial.println("\n######## PRUEBA COMPLETA HEATGUARD CLIP ########");
  Wire.begin(SDA_PIN, SCL_PIN); Wire.setClock(100000);

  paso("1/7 SENSORES I2C");
  Serial.print("Dispositivos:"); for (uint8_t a = 1; a < 127; a++) if (existe(a)) Serial.printf(" 0x%02X", a); Serial.println();
  if (existe(0x68)) { escribir(0x68, 0x6B, 0x00); escribir(0x68, 0x1C, 0x00); delay(50);
    float ax, ay, az; okMPU = leerMPU(ax, ay, az);
    float g = sqrtf(ax * ax + ay * ay + az * az);
    Serial.printf("MPU6050: acel %.2f %.2f %.2f g  |a| = %.2f g (quieto debe ser ~1)\n", ax, ay, az, g);
    okMPU = okMPU && g > 0.8f && g < 1.2f;
  } else Serial.println("MPU6050: NO responde (0x68)");
  if (existe(0x38)) { iniciarAHT(); okAHT = leerAHT(tempAHT, humAHT);
    if (okAHT) Serial.printf("AHT20: %.1f C  %.1f %%\n", tempAHT, humAHT); else Serial.println("AHT20: responde pero no mide (revisar alimentación del módulo)");
  } else Serial.println("AHT20: NO responde (0x38)");
  uint8_t bmp = existe(0x77) ? 0x77 : (existe(0x76) ? 0x76 : 0), id = 0;
  if (bmp) leer(bmp, 0xD0, &id, 1);
  okBMP = (id == 0x58 || id == 0x60);
  Serial.printf("BMP280: %s\n", okBMP ? "OK" : "NO responde");

  paso("2/7 BATERIA");
  voltBat = leerBateria();
  okBat = voltBat > 3.0f && voltBat < 4.35f;
  Serial.printf("Detector de USB (D5): %s\n", digitalRead(PIN_USB) ? "USB enchufado (OK si está por USB)" : "sin USB (o divisor 10k/20k sin conectar)");
  Serial.printf("Voltaje %.2f V (~%d %%)  %s\n", voltBat, porcentaje(voltBat),
                voltBat < 0.5f ? "(sin batería o divisor sin conectar)" : (okBat ? "" : "(fuera de rango: revisar divisor 220k/220k)"));

  paso("3/7 LED DE ESTADO (mirar el LED)");
  const char *nom[] = {"ROJO", "VERDE", "AZUL (si no lo conectaste, no se ve)", "AMARILLO (rojo + verde)"};
  int col[][3] = {{255, 0, 0}, {0, 255, 0}, {0, 0, 255}, {255, 60, 0}};
  for (int i = 0; i < 4; i++) { Serial.printf("  ahora debería verse: %s\n", nom[i]); led(col[i][0], col[i][1], col[i][2]); delay(2000); }
  led(0, 0, 0);

  paso("4/7 LED DE BATERIA (mirar el LED)");
  Serial.println("  ahora debería verse: ROJO"); ledBat(255, 0); delay(2000);
  Serial.println("  ahora debería verse: VERDE"); ledBat(0, 255); delay(2000);
  ledBat(0, 0);

  paso("5/7 MOTOR (debe vibrar)");
  Serial.println("  3 pulsos fuertes");
  for (int i = 0; i < 3; i++) { analogWrite(MOTOR, 255); delay(300); analogWrite(MOTOR, 0); delay(300); }
  Serial.println("  de suave a fuerte");
  for (int v = 90; v <= 255; v += 15) { analogWrite(MOTOR, v); delay(150); }
  analogWrite(MOTOR, 0);

  paso("6/7 BOTON: presionalo en los próximos 10 s");
  uint32_t t = millis();
  while (millis() - t < 10000 && !okBoton) { if (digitalRead(BOTON) == LOW) okBoton = true; delay(5); }
  Serial.println(okBoton ? "  botón detectado" : "  no se detectó el botón (revisar D0 y GND)");
  if (okBoton) { led(0, 255, 0); delay(400); led(0, 0, 0); }

  paso("7/7 MOVIMIENTO: mueve o sacude el clip durante 5 s");
  float maxDev = 0; t = millis();
  while (millis() - t < 5000) { float ax, ay, az; if (leerMPU(ax, ay, az)) maxDev = max(maxDev, fabsf(sqrtf(ax * ax + ay * ay + az * az) - 1.0f)); delay(20); }
  okMov = maxDev > 0.3f;
  Serial.printf("  variación máxima %.2f g  %s\n", maxDev, okMov ? "" : "(muy poca: ¿se movió?)");

  Serial.println("\n######## RESUMEN ########");
  Serial.printf("  MPU6050 ......... %s\n", okMPU ? "OK" : "FALLA");
  Serial.printf("  Movimiento ...... %s\n", okMov ? "OK" : "FALLA");
  Serial.printf("  AHT20 ........... %s\n", okAHT ? "OK" : "FALLA");
  Serial.printf("  BMP280 .......... %s\n", okBMP ? "OK" : "FALLA (no lo usa el firmware)");
  Serial.printf("  Batería ......... %s (%.2f V)\n", okBat ? "OK" : "FALLA", voltBat);
  Serial.printf("  Botón ........... %s\n", okBoton ? "OK" : "FALLA");
  Serial.println("  LEDs y motor .... revisar a la vista (no se pueden medir solos)");
  Serial.println("\nDesde aquí, sensores cada 3 s (presiona el botón para repetir la vibración):");
}

void loop() {
  float ax = 0, ay = 0, az = 0, t = NAN, h = NAN;
  bool m = existe(0x68) && leerMPU(ax, ay, az);
  bool a = existe(0x38) && leerAHT(t, h);
  float v = leerBateria();
  Serial.printf("MPU %s %.2f %.2f %.2f g | AHT20 %s %.1f C %.1f %% | bat %.2f V | botón %s\n",
                m ? "ok" : "--", ax, ay, az, a ? "ok" : "--", t, h, v, digitalRead(BOTON) == LOW ? "PRESIONADO" : "suelto");
  if (digitalRead(BOTON) == LOW) { analogWrite(MOTOR, 255); delay(250); analogWrite(MOTOR, 0); }
  delay(3000);
}
