# 8 · Hoja de ruta

## Conclusión

La auditoría cambia el orden propuesto en el encargo:

- **El saco pasa delante de los pies.** Con campana, voz y registro manual ya es útil, sin depender de la visión.
- **La integración con PLATO se adelanta.** Es un mensaje, no un backend.
- **La visión se valida antes de construirse** y no bloquea ninguna versión.
- **La IA va al final**, porque es lo único que necesita servidor.

```mermaid
flowchart LR
  F0[0 Auditoría ✓] --> F1[1 Núcleo: falta el móvil real]
  F1 --> F2[2 Sombra y saco sin cámara]
  F2 --> F3[3 Conexión con PLATO]
  F1 --> V[V Validar la visión]
  V -->|supera el umbral| F4[4 Conteo con cámara]
  F2 --> F4
  F4 --> F5[5 Pies y técnica]
  F2 --> F6[6 Sensores]
  F3 --> F7[7 Entrenador con IA]
```

## Fases

| Fase | Contenido | Depende de | Tamaño | Terminada cuando |
|---|---|---|---|---|
| **0 Auditoría** | Estos 8 documentos | – | – | Validas la arquitectura |
| **1 Núcleo** | PWA, datos y copias, motor de asaltos, voz, campana, ajustes | 0 | M | Una sesión de 20 minutos termina sin desvío en Android e iPhone, con pausa y sin conexión |
| **2 Sombra y saco** | Catálogo, generador, tres disciplinas, plan, historial, estadísticas y reglas del entrenador. Pies guiados por voz | 1 | L | Usable a diario **sin cámara** |
| **3 PLATO** | `boxe.carga.v1`, lectura de la semana y cambio en PLATO | 2 y tu permiso | S | Un entreno llega, se acepta y suma una sola vez |
| **V Validación** | Medir en móviles, grabar el conjunto propio, comparar colocaciones | 1; voluntarios | M, sobre todo grabar y anotar | Se cumple o no el umbral del [documento 4](04-investigacion-vision.md) |
| **4 Conteo** | Preparación de cámara, conteo, guardia e informe | V superada y 2 | L | El umbral se mantiene con personas nuevas |
| **5 Pies y técnica** | Base, cruces, pasos laterales, recogida y tipo de golpe | 4 | L | Cada métrica pasa su validación o no se publica |
| **6 Sensores** | Móvil en el cuerpo, micrófono, IMU en Android | 2 | L, incierto | Cada fuente supera al registro manual |
| **7 IA** | Servicio común de la suite | 3; decisión sobre servidor, coste y privacidad | L | La app funciona igual al apagarla |

**Tamaños.** Son relativos: S es como `suite.js` de DOMINADA (unas 100 líneas y su contrato); M, como su entrenador, su base de datos y sus ajustes juntos; L, como su motor y sus pantallas. No doy semanas: el historial de la suite cubre solo dos días y no sirve de base. Grabar y anotar golpes no se acelera programando.

**Estado a 24 de diciembre de 2026.** La fase 1 está construida y probada en Chrome de escritorio. **No está cerrada:** faltan el Android y el iPhone reales. Se adelantaron dos cosas a petición tuya: las órdenes de pies, guardia y giros (eran de la fase 2) y la pantalla grande para tele o PC (no estaba prevista). Detalle en el [documento 9](09-fase-1.md).

## Prioridades

1. **Imprescindible:** fases 1 y 2.
2. **Muy recomendable:** 3 y V, que puede ir en paralelo a la 2.
3. **Según resultado:** 4 y 5.
4. **Más adelante:** 6 y 7.

## Riesgos

| Riesgo | Probabilidad | Impacto | Respuesta |
|---|---|---|---|
| El conteo no llega al umbral | Alta | Medio | El producto no depende de él |
| Móviles modestos no dan 30 imágenes por segundo | Media | Medio | Medir al empezar y desactivar |
| El iPhone corta la voz o la pantalla | Media | Alto | Probarlo en la primera semana de la fase 1 |
| Se copia código sin licencia | Baja | Alto | Solo `OndiekOchieng/corner` (MIT), con su aviso |
| El código común diverge entre apps | Alta | Medio | Anotar el origen y extraer la biblioteca tras la fase 2 |
| El gasto se cuenta dos veces | Media | Medio | Regla de duplicados en PLATO |
| Lesión por exceso | Baja | Alto | Topes del validador, avisos y sensación |
| Hay cambios simultáneos en DOMINADA y PLATO | Ya ocurre | Medio | Rama propia y contrato antes que código |

## Lo que hay que decidir

| Decisión | Recomendación | Bloquea |
|---|---|---|
| Arquitectura: PWA local como DOMINADA | Sí | Fase 1 |
| Usar código MIT de Corner con atribución | Al final no hizo falta: motor propio | Fase 1 |
| Cambiar PLATO para aceptar boxeo | Sí, en la fase 3 | Fase 3 |
| Extraer una biblioteca común | Después de la fase 2 | Nada |
| Grabar un conjunto propio con voluntarios | Sí | Fase V |
| Servidor para IA | Más adelante, para toda la suite | Fase 7 |

## Cierre

**Siguiente paso:** hacer una sesión entera en un Android y un iPhone reales, y con eso cerrar la fase 1.
