# 6 · Integración con PLATO

Estado: **hecha** en Box-E 4 y PLATO 2.1. Lo de abajo es el diseño original; esto es lo que quedó:

- Box-E solo manda lo realizado, porque aún no tiene calendario. El código está en `js/datos/suite.js`.
- PLATO guarda el boxeo como `boxeo` (tipo, minutos e intensidad) junto a `running` y `fuerza`, no como un `cardio` genérico: hoy ninguna otra app lo usaría.
- Gasto: `(MET − 1) × peso × minutos totales ÷ 60`. Saco 5,8, y 7,0 si es duro. La sombra y los pies no tienen valor propio en el Compendio: se usan los de la calistenia (2,8 suave y 3,8 media) y 5,8 si es dura.
- Hidratos: desde 40 minutos y sin ser suave cuenta como una carrera suave; si no, como un día de fuerza.
- Garmin: PLATO lee ya el boxeo del CSV y sustituye al de Box-E ese día, así que no se suma dos veces.
- De la semana común, Box-E enseña un consejo en Hoy. No cambia ningún entreno.

## Conclusión

- Box-E se integra igual que DOMINADA y ZANCADA: deja un mensaje en el buzón y lee la semana común.
- **PLATO hoy ignoraría a Box-E.** `leerEntrenos` (`src/suite/entrenos.ts`) solo acepta `dominada.carga.v1` y `zancada.carga.v1`, y su modelo de carga solo conoce correr y fuerza. Hace falta un cambio en PLATO, que requiere tu autorización.
- Hasta entonces Box-E funciona completa; solo falta que PLATO sume el gasto.

## Quién es dueño de qué

| Dato | Dueño | Box-E |
|---|---|---|
| Perfil, peso, edad, sexo | PLATO | No lo pide ni lo recibe |
| Nutrición y kcal del día | PLATO | No calcula kcal |
| Semana común | PLATO | La lee |
| Sesiones, asaltos y golpes | Box-E | Los guarda |
| Marcas y estadísticas de boxeo | Box-E | – |
| Preferencias (guardia, voz) | Box-E | – |
| Cuenta, permisos, organizaciones | No existen | No se crean |

## Transporte

El del contrato actual (`docs/contrato-suite.md` de PLATO):

1. **Buzón:** base IndexedDB `suite`, almacén `buzon`, una clave por esquema. Mismo navegador y mismo origen.
2. **Archivo `.json`:** entre dispositivos y en iPhone.

Reglas que Box-E respeta: solo escribe sus claves, solo habla con PLATO, no envía peso ni motivos, y **nada cambia en la otra app sin que lo aceptes**.

## Mensaje de Box-E a PLATO: `boxe.carga.v1`

28 días atrás y 14 adelante, reescrito al cambiar.

```json
{
  "esquema": "boxe.carga.v1",
  "origen": "boxe",
  "versionApp": 1,
  "generado": "2027-01-14T19:02:11.000Z",
  "desde": "2026-12-17",
  "hasta": "2027-01-27",
  "datos": [
    {
      "id": "a1c4…",
      "fecha": "2027-01-14",
      "estado": "realizada",
      "tipo": "saco",
      "minutos": 20,
      "minutosTrabajo": 12,
      "asaltos": 4,
      "intensidad": "media",
      "piernaDura": false,
      "golpes": { "total": 412, "fuente": "camara", "estimado": true }
    },
    { "fecha": "2027-01-16", "estado": "planificada", "tipo": "sombra", "minutos": 20, "intensidad": "suave" },
    { "fecha": "2027-01-17", "estado": "planificada", "tipo": "descanso" }
  ]
}
```

| Campo | Obligatorio | Valores |
|---|---|---|
| `fecha` | Sí | AAAA-MM-DD |
| `estado` | Sí | `realizada`, `planificada` |
| `tipo` | Sí | `sombra`, `pies`, `saco`, `mixta`, `descanso` |
| `minutos` | Salvo descanso | Duración total |
| `minutosTrabajo`, `asaltos` | No | Sin descansos |
| `intensidad` | No | `suave`, `media`, `dura` |
| `piernaDura` | No | Mucho trabajo de pies |
| `golpes` | No | Solo si la fuente es fiable; `estimado` siempre presente |
| `kcalReloj` | No | Solo si las mide un dispositivo |

**No se envía:** imágenes, puntos del cuerpo, errores técnicos, molestias ni pulso. El encargo menciona el pulso, pero hoy PLATO no lo usa: se añadirá si llega a servir para algo.

## Mensaje de PLATO a Box-E: `plato.semana.v1`

Ya existe y no cambia.

| Campo | Qué hace Box-E |
|---|---|
| `carrera` dura o larga, o `evita_pierna` | Propone cambiar el trabajo de pies por técnica |
| `pierna_dura` | Propone suavizar los pies ese día |
| `deficit` | Sube la dificultad más despacio |

Siempre como propuesta que se acepta o se rechaza.

## Cambios necesarios en PLATO

| # | Cambio | Dónde |
|---|---|---|
| 1 | Aceptar `boxe.carga.v1` y el origen `boxe` | `src/suite/entrenos.ts` |
| 2 | Carga genérica `cardio` junto a `running` y `fuerza` | `src/plan/tipos.ts`, `calculo.ts` |
| 3 | Paso "boxeo" en la explicación del gasto | `calculo.ts` |
| 4 | Decidir si un día de boxeo cuenta como suave o duro para los hidratos | `tipoDia` |
| 5 | No sumar dos veces si el mismo entreno viene del CSV de Garmin | `entrenos.ts` |
| 6 | Contrato, pruebas y migración de datos guardados | `docs/`, pruebas |

**Alternativas**

- **Enviarlo como fuerza:** casi no toca PLATO, pero lo llama "fuerza" y lo mezcla con DOMINADA. Descartada.
- **Escribir en la clave de DOMINADA:** rompe el contrato. Descartada.
- **Carga genérica `cardio`:** recomendada. Sirve también para natación, bici u otras apps futuras.

### Cómo calcularía PLATO el gasto

Box-E no conoce el peso, así que calcula PLATO. Propuesta:

`kcal = (MET − 1) × peso × minutos ÷ 60`

Se resta 1 porque PLATO ya cuenta el gasto en reposo. Valores del [Compendio de actividades físicas 2024](https://pacompendium.com/sports/):

| Actividad | MET |
|---|---|
| Saco, general | 5,8 |
| Saco a 60, 120 y 180 golpes por minuto | 7,0 · 8,5 · 10,8 |
| Sparring | 7,8 |
| Asalto simulado | 9,3 |

Ejemplo: 20 minutos de saco con 75 kg son (5,8 − 1) × 75 × 20 ÷ 60 = **120 kcal**, siempre como estimación.

**Sin resolver:** no he encontrado un valor propio para la sombra ni para el trabajo de pies. Hay que fijarlo antes de implementar, y decidir si se aplica a los minutos totales o solo a los de trabajo.

## Contratos que pide el encargo

| Contrato | Qué es en esta suite | Esquema |
|---|---|---|
| Autenticación | No aplica: no hay cuentas | – |
| Sesiones | Registro interno de Box-E | [Documento 5](05-especificacion-tecnica.md) |
| Historial | Copia de seguridad | `boxe.copia.v1` |
| Sincronización de actividad | Buzón o archivo | `boxe.carga.v1` |
| Objetivos | Propuesta ya descrita en PLATO, sin implementar | `objetivo.meta.v1` |
| Eventos | Internos, nunca salen de Box-E | `boxe.golpe.v1` |
| Comunicación con la IA | Futuro servicio común | `suite.propuesta.v1` |

Copia de seguridad:

```json
{ "esquema": "boxe.copia.v1", "generado": "2027-01-14T19:02:11.000Z", "versionApp": 1, "estado": {}, "sesiones": [] }
```

Propuesta de la IA, validada en la app antes de enseñarla:

```json
{
  "esquema": "suite.propuesta.v1",
  "id": "5d0e…",
  "app": "boxe",
  "accion": "cambiar_sesion",
  "fecha": "2027-01-16",
  "cambio": { "asaltos": 3, "intensidad": "suave" },
  "motivo": "Dos sesiones duras seguidas",
  "caduca": "2027-01-16T23:59:59.000Z"
}
```

**Identificadores:** `crypto.randomUUID()`, creado una vez y conservado al reenviar. **Versiones:** añadir campos opcionales no cambia la versión; quitar o cambiar el significado sube a `v2`, y el receptor acepta ambas durante la transición.

## Servicios deportivos comunes

La "capa común" que pide el encargo no debe ser un servidor, sino una **biblioteca de código**:

| Módulo | Sale de | Lo usarían |
|---|---|---|
| Buzón y sobre | `suite.js`, `buzon.ts` | Todas |
| Base y copias | `db.js` | DOMINADA, Box-E |
| Voz, campana y pantalla encendida | `entrenador.js` | DOMINADA, ZANCADA, Box-E |
| Cámara, encuadre y postura | `camara.js`, `pose.js` | DOMINADA, Box-E |
| Motor de tramos | Box-E | Box-E, series de ZANCADA, circuitos de DOMINADA |
| Estilos | `css/` | Todas |

**Cuándo:** Box-E empieza con copias adaptadas y anotadas con su origen. La biblioteca se extrae cuando haya dos usos reales y tú autorices tocar DOMINADA.

**Una cuenta central** solo tendría sentido si quisieras sincronizar varios dispositivos, un entrenador humano o la IA. Sería una decisión para toda la suite, no para Box-E.

## Cierre de la etapa

- **Decisión:** `boxe.carga.v1` y carga genérica `cardio` en PLATO.
- **Riesgo:** en iPhone cada app tiene su almacenamiento, y el paso por archivo es incómodo.
- **Siguiente paso:** autorizar o no el cambio en PLATO. No bloquea las primeras fases.
