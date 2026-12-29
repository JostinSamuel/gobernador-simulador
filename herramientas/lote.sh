#!/bin/bash
# lote.sh id  (usa nuevos.json)
cd "$(dirname "$0")"; mkdir -p log sal; i=$1; n=$(python3 -c "import json;print(json.load(open('nuevos.json'))['$i']['n'])")
s=$(date +%s); (python3 corta.py "$n" $i && python3 armar.py $i sal && python3 vida.py sal $i) > log/$i.txt 2>&1 && echo "ok $i $(( $(date +%s)-s ))s" || { echo "MAL $i"; tail -3 log/$i.txt; }
