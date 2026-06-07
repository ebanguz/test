# 🅿️ Sistema de Acomodadores de Estacionamiento

Solución visual e interactiva para gestionar las posiciones de acomodadores de estacionamiento
durante reuniones y eventos, integrada con Google Sheets y operable desde PC o celular.

> **Recomendación final:** una **Web App de Apps Script con plano SVG interactivo** que lee de
> un Google Sheets normalizado. Es la única opción que da clic-en-el-punto + modal + responsive +
> link único + actualización en vivo + costo cero. (Justificación completa en
> [`docs/02-arquitectura-y-recomendacion.md`](docs/02-arquitectura-y-recomendacion.md).)

---

## ⚡ Pruébalo en 30 segundos (sin instalar nada)
Abre **[`plano/plano-interactivo.html`](plano/plano-interactivo.html)** en cualquier navegador
(PC o celular). Cambia Día/Turno y **toca un punto** para ver al voluntario, su relevo y teléfono.
Usa datos de muestra extraídos de tu hoja real.

---

## 📁 Mapa de entregables

| # | Entregable | Archivo |
| --- | --- | --- |
| 1-3 | Inventario, estructura actual y problemas | [`docs/01-hallazgos.md`](docs/01-hallazgos.md) |
| 4,10,11,12 | Arquitectura, integración, navegación y **recomendación final** | [`docs/02-arquitectura-y-recomendacion.md`](docs/02-arquitectura-y-recomendacion.md) |
| 5,6 | Base de datos y diseño de hojas en Sheets | [`docs/03-modelo-datos-y-hojas.md`](docs/03-modelo-datos-y-hojas.md) |
| 7 | Fórmulas listas para usar | [`docs/04-formulas.md`](docs/04-formulas.md) |
| 8 | Apps Script listo para usar | [`apps-script/Codigo.gs`](apps-script/Codigo.gs) · [`Index.html`](apps-script/Index.html) · [`Plano.html`](apps-script/Plano.html) |
| 9 | Plano Ultra HD vectorial | [`plano/estacionamiento.svg`](plano/estacionamiento.svg) |
| — | Demo interactiva offline | [`plano/plano-interactivo.html`](plano/plano-interactivo.html) |

---

## 🔍 Qué encontré en tu Google Drive
- **Archivo fuente:** `Listado de Voluntarios` (tuyo). Contiene **3 tablas apiladas en una hoja**:
  voluntarios (~31), asignaciones por Día/Turno/Punto/Propietario, y una mini-tabla de relevos.
- **Puntos ya numerados 1–22** en tus datos (los formalizo como **P1–P22**, conservando el número).
- **Turnos:** Mañana (parqueo/apertura) · Intermedio (cobertura) · Tarde (cierre/relevo).
- **Problema principal:** todo se enlaza por **nombre de texto libre** con inconsistencias
  (`Esteban Guzmán`↔`Esteban Guzman`, `Varleny`↔`Varnely`, `Bacilio`↔`Basilio`…), lo que impide
  automatizar. La solución normaliza con **IDs estables + dropdowns**.

---

## 🚀 Instalación de la versión en producción (Web App)
1. Abre el Spreadsheet **Listado de Voluntarios** → menú **Extensiones → Apps Script**.
2. Crea 3 archivos y pega el contenido de `apps-script/`: `Codigo.gs`, `Index.html`, `Plano.html`.
3. Ejecuta la función **`setup()`** una vez (autoriza permisos). Crea y formatea las hojas
   `Voluntarios`, `Puntos`, `Asignaciones`, `Eventos`, `Config` con los datos ya normalizados.
4. **Implementar → Nueva implementación → Aplicación web** → *Quién accede:* según tu necesidad →
   copia el **link** y compártelo con los voluntarios.
5. Para operar: los coordinadores solo editan la hoja **Asignaciones** (con menús desplegables).
   El plano se actualiza solo. **Nunca se edita el plano a mano.**

---

## 🧭 Cómo se usa (voluntarios y coordinadores)
- **Voluntario:** abre el link en el celular → elige Fecha/Turno → toca su punto → ve su info, o
  usa el **buscador** por nombre.
- **Coordinador:** edita `Asignaciones` eligiendo voluntario y punto de **listas** (sin escribir).
  El formato condicional resalta puntos descubiertos y voluntarios sin teléfono.

## 📈 Escalabilidad
Listo para **más voluntarios, más puntos, más turnos, múltiples eventos** (hoja `Eventos`) y
varios coordinadores. Agregar un evento nuevo = una fila; el sistema ya lo soporta.
