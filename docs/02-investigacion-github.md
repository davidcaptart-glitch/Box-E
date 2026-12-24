# 2 · Investigación de GitHub

Datos leídos con la API de GitHub el 24-12-2026. Cada nombre del encargo es ambiguo: se indica qué repositorio se ha identificado y con qué certeza. Lo que se ejecutó está en el [documento 3](03-ejecucion-repositorios.md).

## Conclusión

- **Uno merece reutilizar código:** `OndiekOchieng/corner` (MIT), por su motor de asaltos.
- **Dos merecen reutilizar ideas:** `barteg/boxing-analyzer` (AGPL-3.0) y `moakun/BoxingPunchDetection` (sin licencia).
- **Ninguno resuelve el conteo de golpes con el móvil de frente**, que es el caso principal de Box-E.

## Fichas

"Sin licencia" significa todos los derechos reservados: se puede leer, pero no copiar, modificar ni distribuir.

| Nombre del encargo | Repositorio | Creado / último envío | ★ | Autores | Lenguaje | Licencia | Certeza |
|---|---|---|---|---|---|---|---|
| Just Box | [nlevarun/just-box](https://github.com/nlevarun/just-box) | 28-06-26 / 05-07-26 | 0 | 1 | Python | Sin licencia | Media |
| Shadow Boxing Workout | No encontrado. El más cercano: [LevanAsatianiEpam/ShadowBoxing](https://github.com/LevanAsatianiEpam/ShadowBoxing) | 18-04-25 / 21-04-25 | 0 | 1 | TypeScript | Sin licencia | Baja |
| PunchTracker AI | [tblakex01/PunchTracker-AI-Boxing-Assistant](https://github.com/tblakex01/PunchTracker-AI-Boxing-Assistant) | 23-03-25 / 30-07-26 | 2 | 2 | Python | MIT | Alta |
| Shadowboxing Analyzer | [ArantesVini/shadowboxing-analyzer](https://github.com/ArantesVini/shadowboxing-analyzer) | 02-11-23 / 03-11-23 | 3 | 1 | Jupyter | MIT | Alta |
| Boxing Punch Detection | [moakun/BoxingPunchDetection](https://github.com/moakun/BoxingPunchDetection) | 21-07-26 / 21-08-26 | 2 | 1 | Python | Sin licencia | Alta; hay homónimos |
| CV-Boxing-Game | [AaronXu07/CV-Boxing-Game](https://github.com/AaronXu07/CV-Boxing-Game) | 13-11-23 / 07-03-26 | 6 | 3 | JavaScript | Sin licencia | Alta |
| (homónimo) | [DannyRoss123/CV_Boxing_game](https://github.com/DannyRoss123/CV_Boxing_game) | 20-04-26 / 23-04-26 | 0 | 1 | Python | Sin licencia | – |
| ShadowBox | [snarfnet/ShadowBoxing](https://github.com/snarfnet/ShadowBoxing) | 28-05-26 | 0 | 1 | Swift | Sin licencia | Baja |
| (alternativa) | [ovidtubalinal/shadowbox-timer](https://github.com/ovidtubalinal/shadowbox-timer) | 25-11-26 / 30-11-26 | 0 | 1 | HTML | Sin licencia | Baja |
| Training Timer | [plinkr/training_timer](https://github.com/plinkr/training_timer) | 07-08-24 / 08-08-24 | 2 | 1 | Dart | MIT | Media |
| (alternativa) | [SerufuYua/training_timer_2](https://github.com/SerufuYua/training_timer_2) | 10-03-26 / 03-08-26 | 2 | 1 | Pascal | GPL-2.0 | Media |
| Corner | [OndiekOchieng/corner](https://github.com/OndiekOchieng/corner) | 13-07-26 / 11-08-26 | 4 | 1 | TypeScript | MIT | Alta |
| (homónimo) | [marcospmtech/corner](https://github.com/marcospmtech/corner) | 21-05-26 / 29-05-26 | 0 | 1 | JavaScript | CC BY-NC-ND 4.0 | – |
| Boxing Pose Estimation | [hisyamyasidp/Boxing-Pose-Estimation-3D](https://github.com/hisyamyasidp/Boxing-Pose-Estimation-3D) | 08-12-26 | 0 | 1 | JavaScript | Sin licencia | Media |
| (alternativa) | [narasimhakarthik2/3D-Boxing-Pose-Estimation](https://github.com/narasimhakarthik2/3D-Boxing-Pose-Estimation) | 29-11-24 / 31-12-24 | – | 1 | Python | MIT | Media |
| CVboxing | [JamesHandler28/CVboxing](https://github.com/JamesHandler28/CVboxing) | 09-09-26 / 11-09-26 | 0 | 1 | Python | Sin licencia | Alta |
| Depth Pose Boxing | [donnabell-s/depth-pose-boxing](https://github.com/donnabell-s/depth-pose-boxing) | 30-04-26 / 15-07-26 | 0 | 2 | Jupyter | Sin licencia | Alta |

**Añadidos por su interés:** [jplanetx/AI-Boxing-Trainer](https://github.com/jplanetx/AI-Boxing-Trainer) (MIT), [barteg/boxing-analyzer](https://github.com/barteg/boxing-analyzer) (AGPL-3.0) y [GLabris/Boxing_NewEra](https://github.com/GLabris/Boxing_NewEra) (MIT).

**Mantenimiento:** ninguno está archivado, pero casi todos son proyectos personales de días o semanas. No conviene depender de ninguno como paquete; si se usa código, se copia con su licencia.

## Qué hace de verdad cada uno

| Repositorio | Técnica | Terminado | A medias o falso | Para Box-E |
|---|---|---|---|---|
| **OndiekOchieng/corner** | Next 16, React 19. Motor sin framework en `src/lib` | Asaltos, voz, política de silencio, léxico 1-6, historial | Sin visión | **Código (MIT)** |
| **barteg/boxing-analyzer** | YOLO11-pose, análisis posterior del vídeo | Golpes, guardia, centro de masas, pies | Solo vídeo lateral; no es en vivo | **Ideas**: velocidad normalizada por la altura |
| **moakun** | MediaPipe. Rasgos, máquina de estados por brazo y reglas | Estructura limpia y 38 pruebas | Detecta poco | **Ideas**: separación en capas |
| **JamesHandler28** | MediaPipe. Ventanas temporales y autocalibración | Notas de diseño honestas | Conteo poco fiable | **Ideas**: línea base que se adapta |
| tblakex01 (PunchTracker) | MoveNet y SQLite | Interfaz y base de datos | No arranca sin arreglo; la "potencia" no es una medida | Nada |
| nlevarun (Just Box) | Dice MediaPipe; usa YOLOv8 | Demo | Umbrales por fotograma | Nada |
| jplanetx | MediaPipe | Demo | 0 golpes en los tres vídeos | Nada |
| AaronXu07 (Punch Perfect) | React y MediaPipe en web | Juegos con cámara | Bloqueado en móvil por tamaño de pantalla | Idea: pausar si te sales del encuadre |
| DannyRoss123 | Random Forest y LSTM | 699 secuencias etiquetadas | Muy probablemente una sola persona | Referencia de método |
| hisyamyasidp | Three.js y MediaPipe en web | Juego en 3D | Tipos de golpe básicos | Idea: pantalla de calibración |
| LevanAsatianiEpam | Angular | Temporizador | **El análisis de técnica es simulado: notas con `Math.random()`** | Nada |
| donnabell-s | YOLOv8, Depth Anything V2, ST-GCN, IMU de muñeca | Investigación amplia | Necesita CUDA; la fuerza es derivada | Idea: sincronizar IMU y vídeo |
| ArantesVini | Clasificador en cuaderno | No | Faltan datos y el cuaderno termina en error | Nada |
| narasimhakarthik2 | Varias cámaras | No, es un esqueleto | – | Nada |
| plinkr, ovidtubalinal, marcospmtech, SerufuYua | Temporizadores | Sí | Sin análisis | Referencia de uso |
| snarfnet | Swift, iOS | No comprobado | – | Nada |
| GLabris | Mando virtual para videojuegos | No comprobado | Necesita un driver | Nada |

## La "fuerza" en estos proyectos

- **PunchTracker** multiplica por una masa de brazo fija de 5 kg y una escala fija de 100 píxeles por metro. En las pruebas dio picos de hasta 3.924 unidades sobre una persona casi quieta.
- **donnabell-s** publica `peak_force`, pero en sus 3.300 filas es exactamente `0,023 × peso × aceleración`. Es una fórmula, no una medición.

Box-E no debe mostrar newtons ni kilos sin un sensor de fuerza.

## Licencias

| Licencia | Uso comercial | Modificar | Integrar en Box-E | Obligación |
|---|---|---|---|---|
| MIT, BSD, Apache 2.0 | Sí | Sí | Sí | Conservar el aviso; Apache añade avisos de cambios y patentes |
| GPL-2.0 | Sí | Sí | Solo si Box-E se publica con GPL | Entregar el código fuente |
| AGPL-3.0 | Sí | Sí | Solo si Box-E se publica con AGPL | También obliga si se usa a través de la red |
| CC BY | Sí | Sí | Contenidos | Citar al autor |
| CC BY-NC | No | Sí | No, si Box-E llega a ser comercial | Citar |
| CC BY-NC-ND | No | No | No | – |
| Sin licencia | No | No | No | Pedir permiso al autor |

**Las ideas no están protegidas; el código, los modelos y los datos sí.** Normalizar la velocidad por la altura corporal es una idea. Copiar la función de `barteg` obligaría a publicar Box-E con AGPL.

**Ultralytics** exige AGPL-3.0 o licencia de empresa para el código, los modelos y los modelos reentrenados ([licencias de Ultralytics](https://www.ultralytics.com/license)). Eso descarta YOLO dentro de Box-E, salvo que se publique bajo AGPL. Es una lectura técnica, no asesoramiento legal.

## Cierre de la etapa

- **Decisión:** adaptar con atribución partes del motor de `OndiekOchieng/corner`. Del resto, solo ideas.
- **Alternativa:** escribir el motor desde cero. Es viable, pero se pierden 314 pruebas ya hechas.
- **Riesgo:** repositorios jóvenes de una sola persona. Se mitiga copiando el código en lugar de depender de él.
- **Siguiente paso:** [ejecución](03-ejecucion-repositorios.md).
