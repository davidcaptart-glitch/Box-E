# 1 · Auditoría de DOMINADA (y del ecosistema)

Fecha: 24-12-2026. Solo lectura: las pruebas se hicieron sobre copias.

## Conclusión

**El ecosistema no es como lo describe el encargo.** PLATO no tiene usuarios, autenticación, organizaciones, backend, API ni IA generativa. DOMINADA, ZANCADA y TÁPER tampoco. Son aplicaciones web instalables (PWA) que guardan todo en el móvil y se pasan documentos JSON.

| Lo que pide el encargo | Lo que hay | Qué implica para Box-E |
|---|---|---|
| Reutilizar la autenticación de PLATO | No hay cuentas (`src/lib/auth.tsx`: el usuario es siempre `local`) | Box-E tampoco tiene login |
| Consumir las API de PLATO | `src/lib/api.ts` es una API simulada dentro del navegador. La única llamada externa es a Open Food Facts | El "contrato de API" es un mensaje JSON versionado |
| Reutilizar la IA de PLATO | El asistente funciona con reglas (`src/asistente`) | No hay servicio de IA que duplicar ni que reutilizar |
| Permisos y organizaciones | No existen | No se diseñan |

Crear un backend para Box-E rompería lo que hoy define a la suite: sin cuenta, sin servidor y sin conexión.

## Versiones auditadas

| App | Commit | Pruebas en copia |
|---|---|---|
| DOMINADA | Versión 12, con los cambios aún sin confirmar en ese momento (después quedó en `b463e92`) | 4.162 comprobaciones, 0 fallos |
| PLATO | `50e70b0` (1.0.1). A las 13:14 apareció `7c05953`, que no se ha probado | 184 pruebas superadas y compilación de tipos correcta |
| ZANCADA | `a74aa0f` (versión 6) | 6.187 comprobaciones de la app y 28 del buzón del reloj, 0 fallos |

Durante la auditoría hubo confirmaciones en DOMINADA y PLATO, y cambios sin confirmar en ZANCADA, que no proceden de este trabajo.

## Tecnología

| | DOMINADA | PLATO |
|---|---|---|
| Lenguaje | JavaScript con módulos nativos | TypeScript 5.6 |
| Framework | Ninguno | React 18, Vite 8, Tailwind 3, Radix |
| Dependencias en ejecución | Ninguna (MediaPipe va copiado en `vendor/pose`) | Las de npm |
| Estado | Objeto en memoria compartido (`comun.js`) + IndexedDB | IndexedDB tras una API local |
| Base de datos | IndexedDB `dominada`: `kv` y `sesiones` | IndexedDB propia |
| Navegación | Rutas con `#` | wouter |
| Pruebas | `node tests/run.js` | vitest y Playwright |
| Despliegue | GitHub Pages desde `main` | GitHub Actions a GitHub Pages |
| Tamaño | 3.249 líneas en `js/` | 15.759 líneas de JS y TS |

## Arquitectura de DOMINADA

```mermaid
flowchart TD
  P[Pantallas: hoy, sesión, plan, árbol, progreso, ajustes] --> L[Motor de entreno: logica.js y plazos.js]
  P --> E[Entrenador guiado: entrenador.js y guion.js]
  E --> C[Cámara: camara.js]
  C --> R[Reglas por ejercicio: pose.js]
  L --> D[(IndexedDB dominada)]
  E --> D
  D --> S[suite.js]
  S <--> B[(Buzón: IndexedDB suite)]
  B <--> PL[PLATO]
```

**Puntos fuertes**

- El motor de entreno no toca la pantalla, así que se prueba en Node.
- El entrenador es una máquina de estados: inicio, calentamiento, lista, serie, descanso y fin.
- La cámara funciona en local. La política de seguridad (`connect-src 'self'`) impide que MediaPipe envíe registros de uso.
- Las copias de seguridad se validan enteras antes de restaurar.

**Límites para boxeo**

- La cámara analiza una imagen cada 66 ms (unas 15 por segundo). Con esa cadencia, el pico de velocidad del puño sale en torno a un 40 % más bajo ([documento 4](04-investigacion-vision.md)).
- `pose.js` cuenta repeticiones por ángulos lentos y repetitivos. Un golpe es un gesto rápido y no cíclico.
- El reloj del entrenador va dentro de la pantalla. Los asaltos necesitan una línea de tiempo propia y comprobable.

## Las 15 preguntas del encargo

1. **¿Cómo está construida?** Módulos nativos de JavaScript, sin compilación ni framework.
2. **¿Qué se reutiliza?** Ver la tabla siguiente.
3. **¿Qué componentes son comunes?** Tarjetas, botones, anillo de tiempo, selector de sensación, ajustes, avisos y navegación inferior.
4. **¿Qué servicios se comparten?** Solo el buzón (IndexedDB `suite`) y su contrato.
5. **¿Cómo gestiona los usuarios?** No hay. Un dispositivo equivale a una persona.
6. **¿Cómo se conecta con PLATO?** Escribe `dominada.carga.v1` y lee `plato.semana.v1`.
7. **¿Cómo gestiona los entrenamientos?** Catálogo en JSON, rotación por días, regulador según la sensación y plan por etapas.
8. **¿Cómo guarda los resultados?** Una fila por sesión en `sesiones`.
9. **¿Cómo usa la IA?** No usa IA generativa. El único modelo es el de postura.
10. **¿Cómo gestiona las sesiones activas?** Guarda la sesión abierta y permite retomarla. Se pausa al ocultar la pantalla.
11. **¿Qué se extrae para el ecosistema?** Base de datos y copias, voz y sonidos, cámara y encuadre, enlace con la suite y estilos.
12. **¿Qué es exclusivo de calistenia?** Cadenas de progresión, regulador de repeticiones y segundos, reglas de postura, pruebas de nivel y árbol.
13. **¿Qué se aplica a Box-E?** El esqueleto, el entrenador por voz, el selector de sensación, la planificación semanal y las marcas.
14. **¿Qué se crea?** Motor de asaltos, generador de combinaciones, detector de golpes, análisis de pies y estadísticas de boxeo.
15. **¿Qué se convierte en servicio de PLATO?** Ninguno como servidor. PLATO ya centraliza perfil, nutrición y coordinación semanal, y debe seguir así.

## Qué se reutiliza en Box-E

| Pieza | Archivo | Decisión |
|---|---|---|
| Instalación y uso sin conexión | `sw.js`, `manifest.webmanifest` | Adaptar, con cachés `boxe-` |
| Base de datos y copias | `db.js`, `estado.js` | Adaptar |
| Voz, silbato y anillo | `entrenador.js` | Extraer la voz y los sonidos; el reloj se rehace |
| Cámara y encuadre | `camara.js`, `encuadre()` en `pose.js` | Adaptar a 30 imágenes por segundo |
| Modelo de postura | `vendor/pose` | Igual |
| Enlace con PLATO | `suite.js` | Adaptar con `boxe.carga.v1` |
| Salud y privacidad | `legal.js` | Adaptar el texto |
| Estilos | `css/` | Mismos valores, otro color de acento |
| Figuras animadas | `dibujo.js` | Reutilizar el motor con posturas nuevas |
| Catálogo y reglas de calistenia | `catalogo.json`, `REGLAS` | No |

## Riesgos

- **Origen compartido.** Todas las apps viven en el mismo dominio. Un service worker que borre cachés ajenas rompe a las demás. Box-E solo debe borrar las que empiecen por `boxe-`.
- **iPhone.** Cada app instalada tiene almacenamiento aislado: el buzón no pasa datos y hay que usar el archivo JSON. Así lo documenta el contrato; no se ha comprobado en un iPhone.
- **Voz.** Si el móvil no tiene voz local en español, el navegador puede recurrir a una voz en línea.
- **Código copiado.** Cuatro apps con los mismos módulos acabarán divergiendo. Ver la biblioteca común en el [documento 6](06-integracion-plato.md).

## Cierre de la etapa

- **Resultado:** la premisa de backend e identidad central no se cumple; el resto sí es reutilizable.
- **Decisión:** Box-E será otra PWA local de la suite.
- **Alternativas:** backend propio (rompe el modelo) y módulo dentro de PLATO (mezcla nutrición y deporte).
- **Siguiente paso:** [investigación de GitHub](02-investigacion-github.md).
