# Portal de monitoreos UGEL 06

Página para que los directores vean el avance de los monitoreos y lo que le falta a su IE:
https://dahir32.github.io/portal-monitoreos-ugel06/

## Cómo se actualiza

Los archivos de trabajo están en la computadora del responsable, no en este repositorio.

- `MONITOREOS EXCEL/MONITOREOS ACTIVOS`: monitoreos activos.
- `MONITOREOS EXCEL/MONITOREOS CONCLUIDOS`: monitoreos concluidos. La carpeta define la situación que muestra la página.
- `Ficha de monitoreos.xlsx`: nombre, meta, fecha de cierre y si aún permite registro.
- `DOCUMENTOS ADJUNTOS POR MONITOREO`: instructivos, oficios y protocolos.

A partir de esos archivos se generan:

- `docs/data/datos.json`: monitoreos y avance por IE.
- `docs/data/documentos.json`: lista de documentos. Los PDF van en `docs/documentos`.

## Cambiar el logo

Reemplaza `docs/img/logo.png` por otra imagen con el mismo nombre.

## Importante

El repositorio es público. No subas los Excel originales ni archivos con DNI, teléfonos o correos.
