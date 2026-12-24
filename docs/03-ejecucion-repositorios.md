# 3 · Informe de ejecución de repositorios

Ejecutado el 24-12-2026 sobre clones aislados, sin credenciales y sin tocar el código de cada repositorio. Los arreglos necesarios se aplicaron desde fuera, en [`pruebas/guiones`](../pruebas/guiones).

**Equipo:** Windows 11, 12 hilos, AMD Radeon RX 6800, Node 26.13.1, Python 3.11.9, Chrome 159. Sin Docker ni CUDA. **No se ha probado ningún móvil real.**

## Resumen

| Estado | Significado | Repositorios |
|---|---|---|
| ✅ Funciona | Se usó su función principal y respondió bien | OndiekOchieng/corner, ovidtubalinal, marcospmtech, plinkr, hisyamyasidp (cámara y detección) |
| 🟡 Parcial | Arranca, pero falla o no se pudo comprobar lo importante | barteg, moakun, JamesHandler28, just-box, jplanetx, PunchTracker, Punch Perfect, LevanAsatianiEpam, juanarther, DannyRoss123 |
| ❌ No funciona tal como está | Error propio del repositorio | ArantesVini, narasimhakarthik2 |
| ⏸ No ejecutado | Falta hardware, sistema o confianza | snarfnet, SerufuYua, GLabris, donnabell-s |

## Prueba común de los detectores

Seis detectores, los mismos vídeos y el mismo criterio: acierto si hay un golpe a ±0,3 s de la referencia.

- **Lateral:** 13 s de sparring, un boxeador de cuerpo entero. Referencia: 13 golpes marcados a ojo sobre fotogramas. Vídeo de Wikimedia Commons, usuario Evdcoldeportes, CC BY-SA 2.5 co.
- **Frontal:** 5,5 s de tren superior, con 1 golpe.

| Detector | Golpes (lateral) | Aciertos | Falsos | Perdidos | F1 | Frontal |
|---|---|---|---|---|---|---|
| **barteg** | 10 | 10 | 0 | 3 | **0,87** | 0 de 1 |
| just-box | 31 | 10 | 21 | 3 | 0,45 | 0 de 1 |
| JamesHandler28 | 14 | 6 | 8 | 7 | 0,44 | 0 de 1 y 5 falsos |
| PunchTracker, arreglado | 34 | 10 | 24 | 3 | 0,43 | 1 de 1 y 8 falsos |
| moakun | 4 | 3 | 1 | 10 | 0,35 | 0 de 1 |
| jplanetx | 0 | 0 | 0 | 13 | 0 | 0 de 1 |

**Cómo leerlo.** Es una muestra mínima: sirve para descartar, no para dar una precisión. La referencia es aproximada. `barteg` juega con ventaja, porque analiza el vídeo entero después de grabar y es el único pensado para la vista lateral. just-box no emite golpes, sino cambios de etiqueta, que se han contado como golpes.

Un tercer vídeo, junto a un saco, no se anotó y no se usa para puntuar.

## Fichas

En todas: `git clone <URL>` primero. Los entornos de Python se crean con `python -m venv`.

### OndiekOchieng/corner · `fec140c` · ✅

| | |
|---|---|
| Instalar | `npm install --ignore-scripts` |
| Ejecutar | `npx next build` y `npx next start -p 8932` |
| Pruebas propias | `npx vitest run`: 314 superadas |
| Comprobado | Biblioteca, detalle, inicio, cuenta atrás y primer asalto en marcha con consejo del entrenador |
| Sin comprobar | El audio (navegador sin sonido), terminar una sesión y el historial |
| Errores | Un recurso 404 que no afecta |

![Corner en marcha](../pruebas/capturas/flujo-corner-23s.png)

### barteg/boxing-analyzer · `82cc6e2` · 🟡

| | |
|---|---|
| Instalar | `pip install ultralytics lap scipy "pandas<3" scikit-learn plotly pyyaml` |
| Ejecutar | `python -m boxer VIDEO --people 2` |
| Hardware | Da por hecho CUDA. En CPU se lanzó con [`barteg.py`](../pruebas/guiones/barteg.py), `yolo11n-pose` y 640 px |
| Errores y solución | `Invalid CUDA device=0` → forzar CPU. `assignment destination is read-only` con pandas 3.1.2 → pandas 2. `UnicodeEncodeError` en Windows → `PYTHONUTF8=1` |
| Comprobado | Dos personas, golpes, guardia, centro de masas, pies e informe |
| Limitaciones | Confunde algún directo con un gancho y a veces asigna mal la mano. De frente no detecta nada |

### moakun/BoxingPunchDetection · `ec64625` · 🟡

| | |
|---|---|
| Instalar | Sus requisitos **y** `pip install mediapipe==0.10.21` |
| Ejecutar | `python main.py`. Aquí, su canalización sobre archivo con [`moakun.py`](../pruebas/guiones/moakun.py) |
| Errores y solución | El rango que indica instala 0.10.35, que ya no tiene `mp.solutions`: falla al arrancar. Fijar 0.10.21 |
| Pruebas propias | 38 superadas |
| Rendimiento | 35 ms por fotograma en CPU |
| Limitaciones | Pierde 10 de 13 golpes |

### tblakex01/PunchTracker · `cf74e41` · 🟡 (no detecta sin arreglo)

| | |
|---|---|
| Instalar | `pip install -r requirements.txt` (TensorFlow 2.22.1) |
| Ejecutar | `python main.py`. Aquí, su detector con [`tblake_lite.py`](../pruebas/guiones/tblake_lite.py) |
| Error propio | Convierte la imagen a `float32`, pero el modelo que descarga exige `int32`: falla en el primer fotograma |
| Solución | Convertir a `int32`. Con TensorFlow de escritorio tarda 1,3 s por fotograma; con los mismos pesos en TFLite, 7 ms |
| Pruebas propias | 4 superadas, que no detectan ese error |
| Limitaciones | 24 falsos positivos. La "potencia" no es real |

### JamesHandler28/CVboxing · `da08082` · 🟡

`mediapipe==0.10.21`. 20 pruebas propias superadas. Detector evaluado con [`james.py`](../pruebas/guiones/james.py). En el vídeo lateral atribuye todos los golpes a la izquierda.

### nlevarun/just-box · `9d69e23` · 🟡

Usa Ultralytics (YOLOv8n-pose). Evaluado con [`justbox.py`](../pruebas/guiones/justbox.py). 38-49 ms por fotograma. Casi todo sale como golpe "4".

### jplanetx/AI-Boxing-Trainer · `3948322` · 🟡

`mediapipe==0.10.21`. Evaluado con [`jplanetx.py`](../pruebas/guiones/jplanetx.py). Ve el cuerpo en casi todos los fotogramas, pero no cuenta ningún golpe, ni en sus propios vídeos.

### hisyamyasidp/Boxing-Pose-Estimation-3D · `bdaba7f` · ✅

| | |
|---|---|
| Instalar y ejecutar | `npm install --ignore-scripts`, `npx vite build` y `npx vite preview --port 8934` |
| Comprobado | Cámara simulada, 33 puntos, calibración, y acciones de golpe, bloqueo y esquiva |
| Sin comprobar | Un combate completo y la precisión del conteo |
| Dependencia externa | Descarga modelo y código de un CDN, así que no funciona sin conexión |

### AaronXu07/CV-Boxing-Game (Punch Perfect 2) · `90468ca` · 🟡

| | |
|---|---|
| Ejecutar | `npx vite build` y `npx vite preview --port 8935`, con variables de Supabase ficticias |
| Comprobado | Menú, cuenta atrás y control de encuadre. Se pausó con "Out of bounds", porque el vídeo es de cuerpo entero y pide estar a 1 m |
| Sin comprobar | El conteo, las cuentas y la clasificación. Su 80-85 % de acierto es una cifra propia sin verificar |
| Limitación | En pantalla de móvil pide usar un ordenador |

### LevanAsatianiEpam/ShadowBoxing · `5b5f029` · 🟡

`npx ng build --configuration production`. El temporizador arranca. **El análisis de técnica no analiza nada:** una barra de progreso y notas aleatorias (`technique-analysis.component.ts`, `getRandomScore`).

### DannyRoss123/CV_Boxing_game · `9f8a0c9` · 🟡

No se cargó su modelo, porque el formato `joblib` puede ejecutar código. Se reentrenó uno equivalente con sus datos: [`dataset.py`](../pruebas/guiones/dataset.py). Resultados en el [documento 4](04-investigacion-vision.md).

### Temporizadores

| Repositorio | Cómo | Resultado |
|---|---|---|
| ovidtubalinal `ee82c26` | Servidor estático | ✅ La cuenta avanza y cambia a pausa |
| marcospmtech `072952e` | Servidor estático | ✅ Completa 2 asaltos con descanso y se reinicia. Con todo a cero muestra `-1:-1` |
| plinkr `ec7b49b` | Su [versión web publicada](https://plinkr.github.io/training_timer_web/), sin compilar (no hay Flutter) | ✅ Cuenta atrás en marcha |
| juanarther `608d457` | Servidor estático | 🟡 Abre. Es un gestor de alumnos, no un entrenador |

### No funcionan o no se ejecutaron

| Repositorio | Motivo |
|---|---|
| ArantesVini `2fdf8f6` | Faltan los datos de entrenamiento, llama a una función sin su argumento y usa una variable sin definir. El propio cuaderno guarda el error |
| narasimhakarthik2 `6d26ad6` | Esqueleto de proyecto. Además carga calibraciones en `pickle`, que puede ejecutar código |
| donnabell-s `7960ba8` | Necesita CUDA, pesos e IMU. Solo se analizaron sus etiquetas |
| snarfnet `0dd96e4` | Necesita macOS y Xcode |
| SerufuYua `c92462e` | Sin el compilador necesario; no se ejecutan binarios sin verificar |
| GLabris `c7d9463` | Exige instalar un driver de mando virtual |

## Incompatibilidades encontradas

1. MediaPipe 0.10.35 para Python elimina `mp.solutions` y rompe todos los repositorios que lo usan.
2. pandas 3 rompe `barteg`.
3. El modelo de MoveNet v4 exige enteros y rompe PunchTracker.
4. Ultralytics implica AGPL en just-box, barteg y donnabell-s.

## Cierre de la etapa

- **Resultado:** el motor de asaltos de Corner es sólido. Ningún detector sirve tal cual.
- **Riesgo:** la muestra de vídeo es demasiado pequeña. Hace falta un conjunto propio antes de prometer un conteo.
- **Siguiente paso:** [investigación de visión](04-investigacion-vision.md).
