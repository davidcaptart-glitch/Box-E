# 5 · Especificación técnica de Box-E

Estado: **propuesta**. No hay nada implementado.

## Decisiones

| # | Decisión | Motivo | Alternativa descartada |
|---|---|---|---|
| 1 | PWA local, sin cuenta ni servidor | Es el modelo de toda la suite | Backend propio |
| 2 | JavaScript con módulos nativos, como DOMINADA | Se reutiliza su código y no hay compilación | React y TypeScript de PLATO: más pesado y con menos código aprovechable |
| 3 | Motor de asaltos determinista e independiente del deporte | Se prueba sin pantalla y servirá a otras disciplinas | Temporizador dentro de la pantalla |
| 4 | El conteo es una fuente intercambiable | Cámara, sensores y manual comparten el mismo formato | Lógica atada a la cámara |
| 5 | MediaPipe `lite` incluido en la app | Funciona sin conexión | CDN |
| 6 | El entrenador funciona con reglas; la IA generativa es opcional y posterior | Ahora no hay IA en la suite y necesita servidor | IA desde el primer día |
| 7 | App nativa solo si hacen falta Apple Health o Bluetooth en iPhone | Safari no da acceso | Nativa desde el principio |

## Arquitectura

```mermaid
flowchart TD
  UI[Pantallas] --> PLAN[Planificador]
  UI --> MOTOR[Motor de asaltos]
  CAT[(Catálogo: golpes, combinaciones, pasos)] --> GEN[Generador de combinaciones]
  PLAN --> MOTOR
  GEN --> MOTOR
  MOTOR --> MEDIA[Voz, campana, vibración]
  MOTOR --> REG[Registro de la sesión]
  subgraph Fuentes
    CAM[Cámara] ; MOV[Sensores del móvil] ; IMU[IMU Bluetooth] ; IMP[Sensor de impacto] ; MAN[Manual]
  end
  Fuentes --> EV[Eventos normalizados]
  EV --> REG
  REG --> DB[(IndexedDB boxe)]
  DB --> EST[Estadísticas]
  EST --> COACH[Entrenador por reglas]
  COACH --> PLAN
  DB --> SUITE[suite.js] <--> PLATO[PLATO, por el buzón]
```

**Regla de dependencias:** el motor, el generador, los detectores y las estadísticas son funciones puras. No conocen la pantalla, la base de datos ni el reloj del sistema.

## Estructura

Es el destino. Lo que existe hoy está en el [documento 9](09-fase-1.md).

```
box-e/
  index.html  sw.js  manifest.webmanifest  package.json
  css/  fonts/  icons/
  data/     golpes.json  combinaciones.json  pasos.json  sesiones.json
  js/
    motor/      linea.js  reloj.js  sesion.js          (común a cualquier deporte)
    boxeo/      generador.js  carga.js  estadisticas.js  entrenador.js
    fuentes/    fuente.js  camara.js  movimiento.js  manual.js
    vision/     postura.js  encuadre.js  golpe.js  guardia.js  pies.js
    medios/     voz.js  campana.js  pantalla.js
    datos/      db.js  estado.js  suite.js
    pantallas/  hoy.js  asalto.js  informe.js  plan.js  progreso.js  ajustes.js
  vendor/pose/
  tests/
```

## Motor de asaltos

Una sesión es una lista de tramos sobre una línea de tiempo inmutable. El reloj compara instantes absolutos: si el móvil se retrasa, el asalto no se alarga.

```json
{
  "id": "tecnica-20",
  "version": 1,
  "nombre": "Técnica en 20 minutos",
  "disciplina": "sombra",
  "tramos": [
    { "tipo": "calentamiento", "segundos": 180 },
    { "tipo": "asalto", "segundos": 180, "objetivo": "tecnica", "intensidad": "suave" },
    { "tipo": "descanso", "segundos": 60 },
    { "tipo": "asalto", "segundos": 180, "objetivo": "combinaciones", "intensidad": "media" },
    { "tipo": "descanso", "segundos": 60 },
    { "tipo": "asalto", "segundos": 180, "objetivo": "pies", "intensidad": "media" },
    { "tipo": "descanso", "segundos": 60 },
    { "tipo": "asalto", "segundos": 180, "objetivo": "velocidad", "intensidad": "dura" },
    { "tipo": "vuelta_calma", "segundos": 120 }
  ],
  "avisos": { "cuentaAtras": 3, "ultimosSegundos": 10, "voz": true, "campana": true }
}
```

Suma 20 minutos: 3 + 4 × 3 + 3 × 1 + 2.

**Modos.** Todos generan esa misma estructura:

| Modo | Cómo se construye |
|---|---|
| Libre | Número de asaltos y duración |
| Guiado | Sesión del catálogo |
| Personalizado | Editor de tramos |
| Por objetivo, tiempo o intervalos | Plantilla con parámetros |
| Por combinaciones | Un tramo sin fin fijo, con tope de tiempo |
| Generado por IA | La misma estructura, revisada por el validador |

**Validador, obligatorio para cualquier origen:** como máximo 60 minutos y 15 asaltos, tramos de entre 10 y 600 segundos, y calentamiento si hay intensidad dura. Son valores iniciales por revisar.

## Generador de combinaciones

Numeración habitual en los gimnasios: 1 jab, 2 directo atrasado, 3 gancho adelantado, 4 gancho atrasado, 5 uppercut adelantado, 6 uppercut atrasado. Se añade 7 para el golpe por encima (*overhand*), que no es universal, y los defensivos con palabra.

```json
{ "id": "1-2-3", "pasos": ["1", "2", "3"], "nivel": 1, "tags": ["basica"], "ritmoMs": [0, 350, 750] }
```

- **Aleatorio con semilla:** misma semilla, misma sesión. Permite repetirla y probarla.
- **Reglas:** alternar brazos salvo dobles conocidos, acabar en guardia, no repetir la combinación más de dos veces seguidas y subir de nivel solo si la sensación lo permite.
- **Zurdos:** la numeración es por mano adelantada o atrasada, así que no cambia.
- **Voz:** el siguiente aviso espera a que haya tiempo de ejecutar el anterior y volver a guardia.

## Contrato de las fuentes

```json
{
  "esquema": "boxe.golpe.v1",
  "id": "0f7c1c52-7a53-4d0e-9d3c-0c8a4f1f6b11",
  "sesion": "a1c4…",
  "asalto": 2,
  "t": 43210,
  "fuente": "camara",
  "brazo": "adelantado",
  "tipo": null,
  "confianza": 0.82,
  "medidas": [
    { "nombre": "recogida_ms", "valor": 330, "clase": "estimada" }
  ]
}
```

- `t` son milisegundos desde el inicio de la sesión.
- `tipo` es `null` si no se sabe. Nunca se rellena con una suposición.
- `clase` vale `medida`, `estimada` o `relativa`. **`fuerza_n` solo se admite con `fuente: "impacto"` y un sensor calibrado**; el validador lo rechaza en los demás casos.

Cada fuente implementa cuatro funciones: `disponible()`, `preparar()`, `iniciar(alGolpear)` y `parar()`. Añadir un sensor nuevo no toca el motor ni las estadísticas.

## Datos guardados

Base `boxe` en IndexedDB, con dos almacenes como en DOMINADA: `kv` (configuración, plan y sesión abierta) y `sesiones`.

```json
{
  "id": "a1c4…",
  "version": 1,
  "fecha": "2027-01-14",
  "inicio": "2027-01-14T18:30:00+01:00",
  "disciplina": "saco",
  "plan": "tecnica-20",
  "asaltos": [
    { "n": 1, "segundos": 180, "objetivo": "tecnica", "pedidos": 64, "golpes": 58, "fuente": "camara", "fiable": true }
  ],
  "minutosTrabajo": 12,
  "minutosTotales": 20,
  "sensacion": "en_plan",
  "molestias": false
}
```

Los golpes sueltos se resumen por asalto al terminar. Los puntos del cuerpo no se guardan.

## Estadísticas

Asaltos, minutos y sesiones por semana; golpes por asalto y cadencia si la fuente es fiable; constancia; y marcas propias. **No se mezclan fuentes distintas en una misma gráfica.** Los datos pedidos y los contados se muestran por separado.

## Entrenador

| Modo | Qué hace | Red |
|---|---|---|
| **Manual** | Tú eliges todo | No |
| **Híbrido**, por defecto | Las reglas proponen y tú aceptas | No |
| **IA** | Conversación que propone cambios | Sí, con consentimiento |

**Reglas de partida**

- Dos sesiones seguidas "Duro" → propone una más corta.
- Tres "Fácil" → propone subir un solo factor: asaltos, ritmo o dificultad.
- Una disciplina sin tocar en 10 días → la propone.
- Molestias → no propone intensidad dura y recuerda el aviso de salud.

**Detectar errores técnicos** solo cuando haya datos suficientes y fiables. Si no, el entrenador dice que no lo sabe.

**IA generativa, más adelante.** Sigue lo que ya diseñó ZANCADA en `docs/ZANCADA_AI_COACH_SPEC.md`: los motores calculan y deciden; la IA entiende, consulta y explica.

- Herramientas de lectura y una sola de escritura, `proponer_cambio`, que pasa por el validador y espera tu aceptación.
- Un único servicio para toda la suite, no uno por app.
- La clave vive en el servidor, nunca en la app. El proveedor queda detrás de una interfaz propia.
- Se envían resúmenes, nunca imágenes ni puntos del cuerpo.
- Si falla o no hay red, todo lo demás sigue igual.

**Voz.** Salida con la voz del móvil. La entrada por voz ("más rápido", "para") se pospone: durante un asalto hay golpes, música y respiración, y el reconocimiento del navegador puede enviar audio fuera.

## Integraciones futuras

Solo se identifican datos y límites.

| Integración | Datos | Límite |
|---|---|---|
| Garmin, por archivo | Duración, pulso, kcal | PLATO ya lee el CSV; ZANCADA lee FIT |
| Garmin, por API | Actividades | [Nuevas altas pausadas](https://tryterra.co/blog/garmin-connect-developer-program-pause), según un socio |
| Strava | Actividades | Requiere servidor. Su [acuerdo de API](https://www.strava.com/legal/api) cambió en junio de 2026 y [limita el uso con IA](https://www.techrepublic.com/article/news-strava-api-scraping-crackdown/). Consultar antes a Strava |
| Apple Health | Entrenos de boxeo, pulso | Es una API nativa; una web no puede acceder |
| Health Connect | [Tipo de ejercicio boxeo](https://developer.android.com/health-and-fitness/health-connect/data-types), pulso | Es una API nativa de Android |
| Pulsómetro Bluetooth | Pulso en directo | Web Bluetooth en Android; no en Safari de iPhone |
| IMU, saco, micrófono | Ver el [documento 4](04-investigacion-vision.md) | Sin validar |
| Auriculares Bluetooth | Salida de voz | Los gestiona el sistema. El retraso puede desajustar los avisos |

## Seguridad y privacidad

| Riesgo | Medida |
|---|---|
| Cámara | Permiso al usarla, indicador visible y apagado al salir del asalto |
| Vídeo | No se graba. Si algún día se ofrece, con consentimiento propio y borrado visible |
| Datos en el móvil | Copia y restauración validadas; borrado completo |
| Salida de datos | `connect-src 'self'` en la política de seguridad |
| Mensajes de otras apps | Se valida cada campo y se ignora lo que no se entiende |
| Mismo origen que la suite | Cachés y base con nombre propio. **Cualquier app del mismo dominio puede leer los datos de las demás:** es un límite del modelo actual |
| Salud | Aviso inicial, "para si te duele" y sin diagnósticos |
| Menores | Sin decidir. PLATO fija 18 años |

## Pruebas

- **Motor:** línea de tiempo, pausas, reanudación y retrasos, con reloj simulado.
- **Generador:** miles de semillas comprobando reglas.
- **Detector:** conjunto propio guardado como puntos, no como vídeo.
- **Contratos:** mensajes válidos, incompletos y maliciosos.
- **Navegador:** cámara simulada, como en [`pruebas/guiones`](../pruebas/guiones).
- **Móvil real:** calor, batería, voz con pantalla bloqueada y conexión cortada.

## Cierre de la etapa

- **Decisión:** la arquitectura anterior, pendiente de tu validación.
- **Riesgo:** copiar módulos de DOMINADA crea una quinta versión del mismo código. Ver la biblioteca común en el [documento 6](06-integracion-plato.md).
