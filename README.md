# Box-E

Entrena boxeo por asaltos, con voz y campana. Sin cuenta, sin servidor y sin conexión. Forma parte de la suite de PLATO: le cuenta tus entrenos y recibe un consejo si tienes carrera o pierna fuerte cerca.

**[Descargar](https://davidcaptart-glitch.github.io/Box-E/landing/)** · **[Abrir la app](https://davidcaptart-glitch.github.io/Box-E/)**

**Fase 1 construida y probada en Chrome de escritorio. Falta probarla en un Android y un iPhone reales.**

## Abrirla

Necesita un servidor de archivos; con doble clic en `index.html` no funciona.

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Después, abre <http://127.0.0.1:4173>. En el PC, «Abrir pantalla grande» saca el entreno a la tele o a otro monitor.

## Cambiarla

- `node tests/run.js` antes de dar nada por bueno.
- Con cada cambio, sube `VERSION` en `sw.js` y `VERSION_APP` en `js/comun.js`. Si no, el navegador sigue enseñando la versión guardada.
- Qué hay, cómo está hecho y cómo repetir las pruebas: [documento 9](docs/09-fase-1.md).

La página de presentación está en `landing/` y se sirve en `/landing/`.

## Lo que salió de la investigación

1. **PLATO y DOMINADA no tienen cuentas, servidor ni IA.** Son apps web locales que se pasan mensajes. Box-E debe ser igual.
2. **La cámara ve el cuerpo, pero contar golpes de frente no lo resuelve nada de lo probado.** Box-E tiene que valer sin cámara; el conteo entra solo si supera una validación propia.
3. **Una cámara no mide la fuerza.** No se mostrará.
4. **Un solo proyecto podía aportar código:** el motor de asaltos de `OndiekOchieng/corner` (MIT). Al final el motor es propio.
5. **PLATO necesita un cambio** para sumar los entrenos de boxeo. No bloquea el inicio.

## Documentos

| # | Documento |
|---|---|
| 1 | [Auditoría de DOMINADA y del ecosistema](docs/01-auditoria-dominada.md) |
| 2 | [Investigación de GitHub](docs/02-investigacion-github.md) |
| 3 | [Ejecución de repositorios](docs/03-ejecucion-repositorios.md) |
| 4 | [Investigación de visión artificial](docs/04-investigacion-vision.md) |
| 5 | [Especificación técnica](docs/05-especificacion-tecnica.md) |
| 6 | [Integración con PLATO](docs/06-integracion-plato.md) |
| 7 | [UX y UI](docs/07-especificacion-ux.md) |
| 8 | [Hoja de ruta](docs/08-roadmap.md) |
| 9 | [Fase 1: el núcleo](docs/09-fase-1.md) |

Los guiones, salidas y capturas están en [`pruebas/`](pruebas/README.md).
