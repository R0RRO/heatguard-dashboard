#!/usr/bin/env bash
# Compila y sube un programa a la XIAO (ESP32-C6 por defecto; PLACA=C3 para la C3) sin Arduino IDE (usa arduino-cli).
# Uso: ./subir_xiao.sh [carpeta_del_programa]        ej.: ./subir_xiao.sh firmware/prueba_sensores
#      PLACA=C3 ./subir_xiao.sh
#   Sin argumento sube el firmware del clip (firmware/heatguard_clip, en la raíz del repositorio).
#   La carpeta puede darse relativa a donde estás parado o relativa a panel_pruebas/.
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"
SKETCH="${1:-$AQUI/../firmware/heatguard_clip}"
if [ -d "$SKETCH" ]; then SKETCH="$(cd "$SKETCH" && pwd)"; else SKETCH="$AQUI/$SKETCH"; fi
if [ ! -d "$SKETCH" ]; then echo "ERROR: no existe la carpeta $SKETCH"; exit 1; fi
cd "$AQUI"
PLACA="${PLACA:-C6}"
FQBN="esp32:esp32:XIAO_ESP32$PLACA"
CORE="esp32:esp32@3.3.0"      # la 4.0 cambió toda la API de Bluetooth: el firmware usa la 3.x
URL="https://espressif.github.io/arduino-esp32/package_esp32_index.json"
export PATH="$HOME/.local/bin:$PATH"

if ! command -v arduino-cli >/dev/null; then
  echo ">> Instalando arduino-cli en ~/.local/bin ..."
  mkdir -p "$HOME/.local/bin"
  curl -fsSL https://raw.githubusercontent.com/arduino/arduino-cli/master/install.sh | BINDIR="$HOME/.local/bin" sh
fi

if ! arduino-cli core list | grep -qE "^esp32:esp32 +3\.3\.0"; then
  echo ">> Instalando el soporte para ESP32 3.3.0 (descarga grande, solo la primera vez) ..."
  arduino-cli core update-index --additional-urls "$URL"
  arduino-cli core install "$CORE" --additional-urls "$URL"
fi

PORT=$(ls /dev/ttyACM* /dev/ttyUSB* 2>/dev/null | head -n 1)
if [ -z "$PORT" ]; then echo "ERROR: no encuentro la XIAO por USB. Desconéctala, mantén el botón B, conéctala y suelta."; exit 1; fi
if [ ! -w "$PORT" ]; then echo "ERROR: sin permiso sobre $PORT. Ejecuta: sudo usermod -aG $(stat -c %G "$PORT") $USER  (y cierra sesión), o usa sudo."; exit 1; fi

echo ">> Compilando $SKETCH para la XIAO ESP32-$PLACA ..."
arduino-cli compile --fqbn "$FQBN" "$SKETCH"
echo ">> Subiendo a $PORT ..."
arduino-cli upload --fqbn "$FQBN" -p "$PORT" "$SKETCH"
[ -n "$NO_LEER" ] && exit 0
echo ">> Listo. Leyendo la XIAO ..."
sleep 3
./leer_xiao.sh
