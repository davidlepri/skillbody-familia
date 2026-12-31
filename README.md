# SKILLBODY Familia

Registro de gimnasio para el celular. Cada persona anota sus series, ve si subió su fuerza y recibe mensajes cortos con la fuente a la vista.

- Los datos quedan solo en el celular de cada persona. No hay cuentas ni servidor.
- Un ejercicio no se puede repetir hasta que pasen 24 horas desde su última serie.
- Funciona sin internet después de abrirla una vez.

## Instalar

- **iPhone:** abrila en Safari, tocá Compartir y después Agregar a inicio.
- **Android:** abrila en Chrome, tocá el menú ⋮ y después Instalar app.

## Archivos

- `index.html`: pantallas.
- `logica.js`: reglas de progreso, mensajes y bloqueo.
- `fuentes.js`: resúmenes de los profesionales, con su enlace.
- `sw.js`: uso sin internet.

## Probar

```
node --test test/logica.test.js
node test/app.e2e.js   # necesita Playwright y Python 3
```
