# 7 · Especificación de UX y UI

Estado: **propuesta**. Sin pantallas construidas.

## Principios

1. **Con guantes no se toca la pantalla.** Una vez empieza la sesión, todo va por voz, campana y tiempo.
2. **Se lee a dos metros.** Durante el asalto, una cifra grande y una frase.
3. **Misma familia que DOMINADA.** Mismas formas, letras y navegación; otro color.
4. **Nunca un número que no se ha medido.** Lo aproximado se dice.
5. **Sin cámara también es una app completa.**

## Navegación

El encargo pide ocho secciones. En un móvil caben cinco pestañas, como en DOMINADA:

| Pestaña | Contiene |
|---|---|
| **Hoy** | Panel del día, accesos a las tres disciplinas y propuesta del entrenador |
| **Entrenar** | Catálogo, sesión libre y editor |
| **Plan** | Semana, objetivos y avisos de PLATO |
| **Progreso** | Historial, estadísticas y marcas |
| **Ajustes** | Guardia, voz, cámara, copias, conexión con PLATO y privacidad |

El entrenador no es una pestaña: aparece donde ayuda (Hoy, informe y Plan). El perfil vive en PLATO; aquí solo quedan las preferencias de boxeo.

## Hoy

```
┌──────────────────────────────┐
│ JUEVES 14 ENERO              │
│ Hoy toca técnica             │
│                              │
│ ┌──────────────────────────┐ │
│ │ Técnica en 20 minutos    │ │
│ │ 4 asaltos de 3 min       │ │
│ │ [ Empezar ]              │ │
│ └──────────────────────────┘ │
│                              │
│  1  Sombra           ›       │
│  2  Pies             ›       │
│  3  Saco             ›       │
│                              │
│ Mañana tienes carrera dura.  │
│ ¿Dejamos los pies suaves?    │
│ [ Sí ]  [ No ]               │
├──────────────────────────────┤
│ Hoy Entrenar Plan Progreso ⚙ │
└──────────────────────────────┘
```

De abrir la app a oír la campana: **dos toques**.

## Preparar la cámara

Solo si se activa. Cada paso avanza solo cuando se cumple, con aviso por voz.

| Paso | Pantalla | Voz |
|---|---|---|
| Colocar | Dibujo del móvil en diagonal, a unos 3 metros | "Apoya el móvil y aléjate" |
| Encuadrar | Silueta que se rellena | "Un paso atrás" |
| Comprobar | Luz, cuerpo entero y velocidad | "Te veo bien" |
| Guardia | Cuenta de 3 segundos | "Ponte en guardia" |

Si algo falla: "No te veo bien. Seguimos sin contar golpes". La distancia de 3 metros está por comprobar en móviles reales.

## Asalto

```
┌──────────────────────────────┐
│ ASALTO 2 DE 4     ▬ ▬ ▭ ▭   │
│                              │
│           2:14               │
│                              │
│        1 · 2 · 3             │
│   jab · directo · gancho     │
│                              │
│ 31 golpes, contados por cámara│
│                              │
│ [         Pausa            ] │
└──────────────────────────────┘
```

- Fondo oscuro, para que se lea a distancia y gaste menos en pantallas OLED.
- Campana al empezar y terminar, y aviso a los 10 segundos.
- El **descanso** cambia de color y de posición, no solo de texto. Muestra lo siguiente y nada más.
- Pausa enorme. Terminar pide confirmación.
- Si se bloquea la pantalla o entra una llamada, se pausa y lo cuenta al volver.
- La cámara encendida siempre muestra su indicador.

### Asaltos de pies

En lugar de la combinación, una orden grande con su flecha, y debajo tus dos pies vistos desde arriba con el de delante relleno. Al cambiar de guardia, la voz dice qué pie queda delante.

### Pantalla grande

Una segunda ventana para la tele o el monitor enseña lo mismo, más grande y a lo ancho, y permite elegir entreno, pausar y saltar. El sonido sale de la ventana principal.

## Informe

1. ¿Cómo ha ido? **Fácil, En plan o Duro**, igual que en DOMINADA.
2. Asaltos y minutos.
3. Golpes por asalto, si se pudieron contar.
4. **Una** cosa que mejorar, solo con datos fiables.
5. Lo que no se pudo medir y por qué.

Ejemplo: "En el tercer asalto bajaste la mano atrasada en un 40 % del tiempo. Mañana, menos golpes y más guardia."

## Voz

- Frases de menos de dos segundos durante el asalto. Las explicaciones, en el descanso.
- Primero nombres ("jab, directo"); los números se enseñan antes de usarlos.
- Un aviso no pisa a otro: el de seguridad manda, luego el tiempo y después la técnica.
- Tres niveles: mucho, poco o solo campana.
- Cada voz y cada sonido tiene su equivalente en pantalla y en vibración, donde el móvil la permita.

## Estilo

Se conservan los valores de DOMINADA (`--fondo`, `--papel`, `--tinta`, `--gris`, `--linea`, `--facil`, `--plan`, `--duro`, `--radio`), las letras Geist e Instrument Serif, la columna de 520 px y las tarjetas.

**Color propio: ámbar.** Verde y tomate ya son de otras apps de la suite, y el rojo significa "Duro".

| Uso | Valor | Contraste |
|---|---|---|
| Botón principal | `#FFC247` con texto `#14171C` | 11,2 |
| Texto de acento sobre papel | `#855200` | 6,6 |
| Texto de acento sobre fondo | `#855200` | 5,6 |
| Reloj en el asalto | `#FFFFFF` sobre `#14171C` | 18,0 |

Todos superan el mínimo de 4,5.

## Accesibilidad

- Botones de 48 px como mínimo, y de 72 px durante la sesión.
- El color nunca es la única señal.
- Respeta el texto ampliado y la reducción de movimiento.
- Foco visible y nombres para lector de pantalla.

## Estados que hay que diseñar

| Estado | Respuesta |
|---|---|
| Primera vez | Tres preguntas: guardia, experiencia y material. Aviso de salud |
| Sin permiso de cámara | Entrena igual; explica cómo activarla |
| Móvil lento | "Este móvil no llega para contar golpes" |
| Sesión a medias | "¿Seguimos donde lo dejaste?" |
| Sin PLATO | No se menciona, salvo en Ajustes |
| Sin conexión | Todo funciona |
| Historial vacío | Una frase y un botón para empezar |

## Cierre de la etapa

- **Decisión:** cinco pestañas, dos toques hasta la campana y pantalla de asalto oscura.
- **Alternativa:** modo claro en el asalto, peor a distancia.
- **A validar con guantes puestos:** tamaño del reloj, volumen de la voz y colocación del móvil.
