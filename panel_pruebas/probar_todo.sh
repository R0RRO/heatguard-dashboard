#!/usr/bin/env bash
# Prueba completa del clip: sube el programa de prueba y muestra en vivo lo que dice la XIAO (y lo guarda en
# prueba_completa.txt). Durante la prueba: mirar los LEDs, sentir el motor, presionar el botón y mover el clip.
# Al terminar, volver al firmware normal con ./subir_xiao.sh
set -e
cd "$(dirname "$0")"
NO_LEER=1 ./subir_xiao.sh firmware/prueba_completa
sleep 2
PORT=$(ls /dev/ttyACM* /dev/ttyUSB* 2>/dev/null | head -n 1)
echo ">> Mostrando la prueba (${SEGUNDOS:-90} s, Ctrl+C para cortar antes)..."
stty -F "$PORT" 115200 raw -echo -hupcl
timeout "${SEGUNDOS:-90}" cat "$PORT" | tee prueba_completa.txt || true
echo
echo ">> Guardado en prueba_completa.txt. Para volver al firmware del clip: ./subir_xiao.sh"
