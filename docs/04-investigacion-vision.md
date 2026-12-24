# 4 · Investigación de visión artificial

## Conclusión

1. **Tecnología:** MediaPipe Pose Landmarker, el mismo que ya lleva DOMINADA. Modelo `lite` por defecto.
2. **Estado real:** el móvil ve el cuerpo, pero **contar golpes de frente está sin resolver** en todo lo probado, incluido mi prototipo.
3. **Producto:** Box-E tiene que ser útil sin cámara. El conteo entra como función experimental y solo tras superar un umbral con vídeos propios.
4. **Fuerza:** una cámara no la mide. No se muestra.

## Comparativa de tecnologías

| Tecnología | Puntos | En la web móvil | Licencia | Medido aquí | Decisión |
|---|---|---|---|---|---|
| **MediaPipe Pose Landmarker** | 33, con talón y punta del pie | Sí | Apache 2.0 | Sí | **Elegida** |
| MediaPipe Holistic | Cuerpo, cara y manos | [Sí](https://developers.google.com/edge/mediapipe/solutions/vision/holistic_landmarker/web_js) | Apache 2.0 | No | No: los guantes tapan los dedos y cuesta más |
| MoveNet Lightning | 17, sin pies | Sí, con TensorFlow.js | Sin confirmar | TFLite en CPU: 7 ms | Reserva para tren superior |
| YOLO Pose (Ultralytics) | 17, sin pies | Sí, con ONNX | [AGPL-3.0 o de empresa](https://www.ultralytics.com/license) | Solo dentro de los repositorios | Descartada por licencia |
| OpenPose | 25, con pies | No es práctico | [Solo uso no comercial](https://github.com/CMU-Perceptual-Computing-Lab/openpose/blob/master/LICENSE) | No | Descartada |
| OpenCV | No estima la postura | Sí | Apache 2.0 | Como lector de vídeo | Innecesaria |
| TFLite (LiteRT) | Motor de ejecución | Dentro de MediaPipe | Apache 2.0 | Sí | Ya incluido |
| ONNX Runtime Web | Motor de ejecución | Sí | MIT | No en web | Solo si hay un clasificador propio |
| PyTorch | Entrenamiento | No | BSD | No | Solo en el ordenador |

Los pies son decisivos: solo MediaPipe y OpenPose dan talón y punta, y OpenPose queda fuera por licencia.

## Latencia de MediaPipe en Chrome

Versión 1.5.0, la de DOMINADA. 49 imágenes de 640×480 en un ordenador con RX 6800. **Estas cifras no son de un móvil.**

| Modelo | Tamaño | GPU, mediana | GPU, p95 | CPU, mediana | CPU, p95 |
|---|---|---|---|---|---|
| lite | 5,8 MB | 9,4 ms | 10,2 ms | 33,8 ms | 35,9 ms |
| full | 9,4 MB | 10,3 ms | 12,0 ms | 50,8 ms | 64,4 ms |
| heavy | 30,7 MB | 12,5 ms | 14,2 ms | 181,8 ms | 194,0 ms |
| lite, CPU frenada ×4 | 5,8 MB | 20,1 ms | 36,8 ms | 230,8 ms | 391,8 ms |

Para analizar 30 imágenes por segundo hay 33 ms por imagen. **Sin GPU, un móvil modesto no llegará**: Box-E debe medirlo al empezar y, si no llega, desactivar el conteo en lugar de contar mal.

Repetir la medición en un móvil es la primera tarea de la fase de visión.

## ¿Cuántas imágenes por segundo?

Con las 699 secuencias de DannyRoss123, 9 puntos del tren superior y validación por bloques de grabación:

| Imágenes por segundo | Acierto al clasificar golpes sueltos | Pico de velocidad frente a 30 |
|---|---|---|
| 30 | 94,0 % | 100 % |
| 15 | 92,8 % | 57-61 % |
| 10 | 94,0 % | 44-49 % |

- Reconocer un golpe **aislado** no depende apenas de la cadencia.
- La **velocidad** sí: a 15 imágenes por segundo se pierde un 40 % del pico.
- Este conjunto no contiene combinaciones, que es donde se espera que 15 sean pocas.

**Decisión:** pedir 30 y no comparar velocidades entre sesiones con cadencias distintas. A 60, el autor de `barteg` indica que mejora; no se ha comprobado.

## Precisión: por qué no creerse los porcentajes

| Validación del mismo conjunto | Acierto |
|---|---|
| Reparto al azar | 97,1 % |
| Por bloques de grabación | 93,1 % |

- Muy probablemente lo grabó **una sola persona**. Nada de esto demuestra que funcione con otra.
- La profundidad (`z`) no aporta: 93,1 % con ella y 93,6 % sin ella.
- En esos vídeos los tobillos tienen una visibilidad media de 0,02. **Con el encuadre de golpes no se pueden analizar los pies.**

## Prueba propia: detector temporal

Un prototipo de investigación ([`prototipo.py`](../pruebas/guiones/prototipo.py)) sobre MediaPipe `lite`: velocidad de la muñeca respecto a la cadera, medida en torsos, más el recorrido del brazo y un rearme al recogerlo.

| Ajuste | Aciertos de 13 | Falsos | F1 | Frontal |
|---|---|---|---|---|
| 30 imágenes/s, sensible | 13 | 15 | 0,63 | 0 de 1 |
| 15 imágenes/s, sensible | 12 | 5 | 0,80 | 0 de 1 |
| 15 imágenes/s, estricto | 7 | 0 | 0,70 | 0 de 1 |

**Los ajustes se eligieron mirando el mismo vídeo, así que estas cifras son optimistas.** Lo que se aprende:

- De lado, la señal existe y supera a cinco de los seis repositorios.
- A 30 aparece más ruido: hace falta un filtro mejor, no solo más imágenes.
- De frente, el puño viene hacia la cámara y casi no se mueve en la imagen. Es un problema de geometría, no de ajuste.

## Colocación del móvil

| Colocación | Directos | Ganchos | Pies | Uso |
|---|---|---|---|---|
| De frente, a 1-2 m | Mal | Medio | No se ven | No recomendada para contar |
| **En diagonal, 30-45°, cuerpo entero** | Bien, por comprobar | Medio | Se ven | **Por defecto; a validar primero** |
| De lado, cuerpo entero | Bien | Mal | Bien, un pie tapa al otro | Técnica del directo y base |

**¿Basta la cámara frontal para los pies?** En parte. Con el cuerpo entero visible se pueden observar pasos laterales, anchura de la base, cruce de pies y ritmo. No son fiables la distancia en metros, los pasos hacia la cámara, el giro fino del pie ni el reparto real del peso. Un móvil fijo no ve bien a alguien que circula.

## Diseño del detector

```mermaid
stateDiagram-v2
  [*] --> Guardia
  Guardia --> Salida: velocidad por encima de tu línea base
  Salida --> Extensión: el brazo sigue abriéndose
  Salida --> Guardia: se detiene pronto, amago
  Extensión --> Impacto: máximo alcance
  Impacto --> Recogida: la mano vuelve
  Recogida --> Guardia: mano junto a la cara
  Recogida --> Salida: nuevo golpe encadenado
```

1. **Señales:** una máquina por brazo, con puntos centrados en la cadera y escalados por el torso.
2. **Línea base propia:** los primeros segundos en guardia fijan qué es quieto para ti.
3. **Filtro** adaptable, que suaviza en reposo y no recorta los golpes.
4. **Primero contar, después el tipo.** El orden es: golpe, brazo, recto o circular, y al final los seis tipos.
5. **Confianza en cada golpe.** Si baja la visibilidad, no se cuenta.
6. **El plan ayuda.** Si la voz ha pedido "uno, dos", se comprueba esa combinación en lugar de adivinar entre seis.

## Qué se puede medir

| Métrica | Fiabilidad esperable | Etiqueta en la app |
|---|---|---|
| Tiempo de asalto, descanso y ritmo pedido | Exacta | Sin etiqueta |
| Golpes pedidos por la voz | Exacta | "Pedidos", nunca "lanzados" |
| Número de golpes y cadencia | Por validar, en diagonal o de lado | "Contados por cámara" |
| Brazo izquierdo o derecho | Por validar | "Contados por cámara" |
| Mano en guardia entre golpes | Buena si se ve la cara y la mano | Porcentaje |
| Ángulo del codo en extensión | Aproximada, mejor de lado | "Aproximado" |
| Tiempo de recogida | Aproximada, en pasos de 33 ms | "Aproximado" |
| Inclinación del tronco y anchura de la base | Aproximada | "Aproximado" |
| Giro de cadera y hombros | Baja: depende de la profundidad estimada | No mostrar al principio |
| Coordinación entre pie y mano | Baja | No mostrar |
| Velocidad del puño | Solo relativa a ti y con la misma colocación | "Tu índice", sin m/s |
| Tipo de golpe | Sin demostrar | Experimental |
| Esquivas | Desplazamiento de cabeza visible; intención no | Experimental |
| Fuerza o potencia | **No medible** | No existe |

## Saco: los cinco caminos

| Opción | Mide | No mide | iPhone (web) | Android (web) | Prioridad |
|---|---|---|---|---|---|
| 1. Cámara | Golpes y ritmo aproximados | Fuerza. El saco tapa el cuerpo | Sí | Sí | Tercera |
| 2. Sensores del móvil | Sacudidas, si el móvil va sujeto al cuerpo | Qué brazo ha sido | Sí, [con permiso](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static) | Sí | Segunda, a probar |
| 3. IMU de muñeca (Bluetooth) | Golpes por brazo y aceleración | Fuerza real | [No: Safari no tiene Web Bluetooth](https://caniuse.com/web-bluetooth) | Sí | Cuarta |
| 4. Sensor de impacto en el saco | Impacto calibrado | Qué brazo y qué golpe | No | Sí | Quinta |
| 5. Híbrido: 3 o 4 con cámara | Todo lo anterior | – | No | Sí | Futuro |

**Lo primero es el registro manual**, que no falla. Merece probarse también el **micrófono**, porque el golpe contra el saco suena: es una idea propia sin probar, que puede confundirse con la música o con otros sacos.

**Lo que dice la literatura**

- Un IMU en la muñeca logró un 91,1 % entre personas distintas y un 98,9 % con la misma persona, solo con la mano atrasada ([BoxerSense, 2021](https://ipsj.ixsq.nii.ac.jp/record/213082/files/IPSJ-DICOMO2021184.pdf)).
- Un sistema comercial de inercia correlaciona bien con captura de movimiento en aceleración y velocidad ([Frontiers, 2026](https://www.frontiersin.org/articles/10.3389/fphys.2026.1726442)).
- La fuerza se ha validado con sensores de fuerza frente a una plataforma Kistler ([Sensors, 2021](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8588074/)).
- En una búsqueda breve no he encontrado ningún estudio que valide la fuerza deducida de un IMU de muñeca.

De ahí la regla: **aceleración con IMU, sí; fuerza, solo con un sensor de fuerza calibrado.**

## Flujo de cámara

1. Coloca el móvil: dibujo con la diagonal y la altura.
2. Encuadre: silueta de cuerpo entero.
3. Detecta el cuerpo.
4. Comprueba visibilidad, luz y velocidad de análisis.
5. Guardia de 3 segundos para fijar tu línea base.
6. Asalto: solo tiempo, consejo y conteo.
7. Si sales del encuadre, avisa y deja de contar; el asalto sigue.
8. Informe final con lo que se pudo medir y lo que no.

Todo en el móvil. Las imágenes no se guardan ni se envían.

## Condición para publicar el conteo

Grabar un conjunto propio, con consentimiento, y evaluar con **personas que no estén en el ajuste**:

- Mínimo orientativo: 8 personas, diestras y zurdas, tres colocaciones, con y sin guantes, y unos 1.500 golpes anotados.
- Conteo: error de un 10 % o menos por asalto y F1 de 0,90 o más.
- Brazo: 95 % o más. Tipo: 85 % o más por cada tipo, o no se muestra.
- Pausas y movimiento sin golpes: menos de 1 falso por minuto.

Los umbrales son una propuesta de producto, no un estándar.

## Cierre de la etapa

- **Decisión:** MediaPipe `lite` en diagonal, conteo experimental y nada de fuerza.
- **Riesgo principal:** que el conteo no llegue al umbral. El producto no depende de él.
- **Siguiente paso:** [especificación técnica](05-especificacion-tecnica.md).
