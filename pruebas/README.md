# Cómo repetir las pruebas

Código de investigación, no de producto. Los repositorios de terceros, los modelos y los vídeos no se incluyen: hay que descargarlos.

## Preparación

Los guiones esperan esta estructura en una carpeta de trabajo, y se lanzan desde ella:

```
repos/<autor>__<repositorio>/   clones
venv/mp      mediapipe opencv-python scikit-learn numpy
venv/mpold   mediapipe==0.10.21 opencv-python
venv/yolo    ultralytics lap scipy "pandas<3" scikit-learn plotly pyyaml
venv/tf      tensorflow tensorflow-hub opencv-python
video/  out/  shots/  bench/
harness/     estos guiones (bench.html va en bench/index.html)
```

**Vídeo lateral:** `EVD-boxeo-003.ogv` de Wikimedia Commons, usuario Evdcoldeportes, CC BY-SA 2.5 co. Recortes de 13 s desde el segundo 6, a 30 imágenes por segundo:

```bash
ffmpeg -ss 6 -t 13 -i EVD-boxeo-003.ogv -vf "crop=200:200:118:12,scale=480:480,pad=640:480:80:0,fps=30" -c:v mjpeg -q:v 3 video/rojo.mjpeg
ffmpeg -f mjpeg -framerate 30 -i video/rojo.mjpeg -c:v libx264 -crf 16 -pix_fmt yuv420p video/rojo.mp4
ffmpeg -ss 6 -t 13 -i EVD-boxeo-003.ogv -vf "crop=300:196:10:14,scale=960:-2,fps=30" video/dos.mp4
```

`rojo.mjpeg` es además la cámara simulada de Chrome. **Vídeo frontal:** `session001.mp4`, del repositorio de jplanetx.

## Guiones

| Guion | Qué hace |
|---|---|
| `moakun.py`, `james.py`, `jplanetx.py`, `justbox.py` | Pasan los vídeos por el detector de cada repositorio, sin modificarlo |
| `tblake.py`, `tblake_lite.py` | PunchTracker con el arreglo de `int32`; el segundo usa los pesos en TFLite |
| `movenet_t.py` | Tiempo de MoveNet con TensorFlow |
| `barteg.py` | Lanza su analizador en CPU |
| `dataset.py`, `fps.py` | Clasificación y efecto de la cadencia con los datos de DannyRoss123 |
| `poses.py`, `prototipo.py` | Puntos del cuerpo y detector temporal propio |
| `comparar.py` | Tabla final con el mismo criterio para todos |
| `bench.html`, `bench.mjs` | Latencia de MediaPipe en Chrome |
| `web2.mjs`, `web4.mjs`, `web5.mjs` | Recorren las webs en Chrome con cámara simulada |
| `estatico.mjs` | Servidor local de archivos |

Ejemplos:

```bash
venv/mpold/Scripts/python harness/moakun.py repos/moakun__BoxingPunchDetection video/rojo.mp4
venv/mp/Scripts/python harness/comparar.py
```

## Salidas y capturas

Las capturas de apps de terceros se quedan en el ordenador y no están en el repositorio público, porque son de sus autores.

`salidas/` guarda los resultados tal como salieron. `comparacion.txt` es la tabla del documento 3.

Las capturas muestran la interfaz de proyectos de terceros, solo como prueba. `flujo-hisyam-calib-activa.png` contiene un fotograma del vídeo de Evdcoldeportes, CC BY-SA 2.5 co.

La referencia de 13 golpes se marcó a ojo y es aproximada.
