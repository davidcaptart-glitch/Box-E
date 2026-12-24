# 9 · Fase 1: el núcleo

## Conclusión

Box-E ya se puede usar sin cámara: asaltos con campana y voz, pies guiados, pantalla grande, historial y copias. Funciona sin conexión en Chrome de escritorio. **Falta comprobarlo en un Android y un iPhone reales**, y hasta entonces la fase no está cerrada.

## Qué hay

| Parte | Estado |
|---|---|
| Motor de asaltos, con pausa, salto y sesión a medias | Real, probado |
| 7 sesiones y sesión libre configurable | Real, probado |
| Órdenes de pies, cambio de guardia, pivotes y giros | Real, probado. Los tiempos y el reparto son una propuesta sin revisar por un entrenador |
| Pantalla grande en una segunda ventana del mismo PC | Real, probado con dos ventanas en Chrome |
| Campana, voz y vibración | El código se ejecuta y se comprobó qué frases se piden. **Nadie ha escuchado aún el resultado** |
| Pantalla del móvil encendida | Programado, sin probar en un móvil |
| Instalación, Android, iPhone y tele | Sin probar |
| Cámara, combinaciones generadas, plan y PLATO | No existe |

## Órdenes de pies

En los asaltos de pies sale una orden cada 5, 7 o 9 segundos, según la intensidad, con un segundo de margen para que no se adivine. Reglas:

- No se repite la orden anterior.
- No te alejas más de un paso de donde empezaste.
- Los giros se compensan hacia los dos lados.
- Box-E lleva la cuenta de tu guardia: tras cada cambio dice y dibuja qué pie va delante. Cada asalto empieza en la tuya.

No sabe si lo haces bien: sin cámara solo dirige.

## Pantalla grande

| Cómo | Qué necesita | Desde dónde se controla |
|---|---|---|
| Segunda ventana en el PC, llevada a la tele o al monitor | Chrome o Edge | Desde las dos |
| Compartir la pantalla del móvil | La función del propio móvil | Desde el móvil |
| Navegador de la tele | Que la tele lo tenga y abra la app | Mando; los datos quedan en la tele |

**Límite:** el móvil no puede ser el mando de un PC o de una tele. Para eso haría falta un servidor o una conexión directa entre aparatos, y Box-E no tiene servidor.

## Cambios respecto a lo previsto

- **Motor propio.** Son dos archivos pequeños. Se leyó Corner para comparar el enfoque, pero no se copió código.
- **Tres pestañas**, no cinco. Entrenar está dentro de Hoy; Plan llega con la fase 2.
- **El tiempo se guarda en segundos**, no en minutos, para no perder los asaltos a medias.
- Si el equipo se detiene más de 3 segundos, la sesión se pausa y ese rato no cuenta.

## Código

```
js/motor/      linea (tiempo) · ordenes (pies) · plantillas (sesión libre) · guion (qué suena)
js/datos/      db · estado (validación y copias) · fechas
js/medios/     sonido · voz · pantalla · canal (con la pantalla grande)
js/pantallas/  hoy · asalto · cuadro · iconos · informe · ajustes
js/app.js      arranque y rutas          js/grande.js   pantalla grande
```

`js/motor/` no conoce la pantalla, el sonido ni la base de datos.

## Repetir las pruebas

Motor, datos y empaquetado, sin instalar nada:

```bash
node tests/run.js
```

En Chrome. `PW` es una carpeta donde hayas hecho `npm install playwright-core`:

```bash
PW=/ruta/a/la/carpeta node pruebas/fase1/entreno.mjs
PW=/ruta/a/la/carpeta node pruebas/fase1/datos.mjs
PW=/ruta/a/la/carpeta node pruebas/fase1/pantalla-grande.mjs
PW=/ruta/a/la/carpeta node pruebas/fase1/iconos-y-pestanas.mjs
PW=/ruta/a/la/carpeta node pruebas/fase1/landing.mjs
PW=/ruta/a/la/carpeta node pruebas/fase1/veinte-minutos.mjs
```

La última tarda 20 minutos: hace una sesión entera en tiempo real y sin conexión.

## Resultados

24 de diciembre de 2026, Chrome de escritorio en Windows 11, sin ventana visible:

| Prueba | Resultado |
|---|---|
| Motor, datos y empaquetado | 139 comprobaciones, 0 fallos |
| Entreno: pausa, recarga a medias, salto, informe, pantalla de 320 px | 18 de 18 |
| Datos: sin conexión, copia, copia dañada, restaurar | 11 de 11 |
| Pantalla grande: elegir, pausar, taparla, cerrarla | 12 de 12 |
| Dos pestañas abiertas a la vez | 2 de 2 |
| Landing: descargar, pestañas, móvil de 320 px, sin conexión | 13 de 13 |
| 20 minutos reales y sin conexión | 0,03 s de diferencia al final |

La sesión de 20 minutos se hizo antes de los últimos retoques en la pantalla grande y las flechas. No cambiaron cómo se mide el tiempo.

Las pruebas encontraron tres fallos, ya corregidos: las flechas de girar apuntaban al lado contrario, una pestaña sin configurar se quedaba con el control de la tele, y al cerrar la tele con la app tapada a veces no se pausaba.

![Orden de pies en la pantalla grande](../pruebas/capturas/fase1/43-tele-orden.png)

## Lo que falta para cerrar la fase

En un Android y en un iPhone, instalada desde <https://davidcaptart-glitch.github.io/Box-E/landing/>:

1. Una sesión de 20 minutos entera: ¿se oyen todas las campanas y las voces?
2. ¿Sigue la pantalla encendida?
3. Bloquear el móvil a mitad: al volver debe estar en pausa y decirlo.
4. Modo avión: ¿abre y habla?
5. Con música de otra app: ¿se oye la campana?
