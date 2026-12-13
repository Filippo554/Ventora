#!/bin/bash
cd "$(dirname "$0")"
echo "Ventora in esecuzione su http://localhost:8765/ — chiudi questa finestra per fermarlo."
(sleep 1; open "http://localhost:8765/") &
python3 -m http.server 8765 --bind 127.0.0.1
