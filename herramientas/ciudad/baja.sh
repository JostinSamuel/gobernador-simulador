#!/bin/bash
mkdir -p L; B="-77.225 -12.545 -76.595 -11.555"
python3 baja.py transportation segment "names subtype class" L/segment.parquet $B
python3 baja.py places place "names basic_category confidence operating_status" L/place.parquet $B
python3 baja.py base land_use "names subtype class" L/land_use.parquet $B
python3 baja.py base land "subtype class" L/land.parquet $B
python3 baja.py buildings building "names subtype class height num_floors" L/building.parquet $B
