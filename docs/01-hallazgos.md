# 01 · Hallazgos del descubrimiento (Entregables 1, 2 y 3)

> Análisis automático realizado sobre el Google Drive de `estebanguzman9301@gmail.com`.
> Fecha del análisis: 2026-06-07.

---

## 1. Inventario de archivos encontrados

Se exploraron todos los Google Spreadsheets accesibles. Solo **uno** es relevante para el
sistema de acomodadores de estacionamiento. El resto son de finanzas, facturas, gaming o
una boda, y se descartaron.

| Archivo | Tipo | Propietario | Relevancia | Motivo |
| --- | --- | --- | --- | --- |
| **Listado de Voluntarios** | Spreadsheet | tú | ⭐ **ALTA — fuente principal** | Contiene voluntarios, asignaciones por punto y relevos |
| Asignaciones | Doc | tú | ❌ Nula | Roles de una boda (L&E), no estacionamiento |
| Datos Plan ante Emergencia | Spreadsheet | terceros | ❌ Nula | Otro proyecto |
| Presupuesto mensual L&E / Cálculo de gastos / LIRECOM INVOICE / Clientes MKW | Spreadsheets | tú | ❌ Nula | Finanzas / facturación |
| MK8DX - Best Known Splits | Spreadsheet | terceros | ❌ Nula | Gaming |

**ID del archivo fuente:** `1EDz08VLUXnft_nNSxxN0doYMTI2c8uhXBn53yT2712Q`
**URL:** https://docs.google.com/spreadsheets/d/1EDz08VLUXnft_nNSxxN0doYMTI2c8uhXBn53yT2712Q/edit

---

## 2. Estructura actual de los datos

El archivo **"Listado de Voluntarios"** tiene **tres tablas apiladas verticalmente en una
sola hoja** (no son hojas/pestañas separadas). Esto es el principal problema estructural.

### Tabla A — Listado de Voluntarios (~31 personas activas + filas vacías)

| Columna | Ejemplo | Observación |
| --- | --- | --- |
| Nombre | `Esteban Guzmán` | Texto libre, con acentos |
| Teléfono | `1 (809) 913-8413` | Formatos mixtos; varios vacíos |
| Congregación | `Ámbar`, `El Doral` | ~10 congregaciones |
| Horario disponible | `Mañana, Tarde` | Texto libre; también `Por confirmar` |
| Notas | `No puede el sábado`, `Abrir el domingo` | Restricciones operativas clave |

### Tabla B — Asignaciones por punto (≈115 filas: 3 días × 3 turnos)

| Columna | Valores | Observación |
| --- | --- | --- |
| Día | `Viernes`, `Sábado`, `Domingo` | Recurrente de fin de semana |
| Hora de inicio | `Mañana`, `Intermedio`, `Tarde` | **3 turnos** |
| Punto de estacionamiento | `1`–`22` (vacío en "Mañana") | Numeración existente 1–22 |
| Propietario | `Robert Marte` | Texto libre → **no enlaza con la Tabla A por ID** |
| Notas | `Parquear`, `Cerrar`, `Llegará 8:30` | Acción del turno |

**Lógica detectada:**
- **Mañana** = cuadrilla de apertura/parqueo (sin punto fijo; `Punto` vacío, nota `Parquear`).
- **Intermedio** = cobertura de puntos fijos durante la reunión.
- **Tarde** = cierre; quien está en `Tarde` en el **mismo punto** **releva** a quien estuvo en `Intermedio`.
- Puntos efectivamente usados: `1,2,6,7,8,9,12,13,14,15,16,17,18,19,20,21,22`.
  Los números `3,4,5,10,11` existen en la nomenclatura pero **no están asignados** este fin de semana.

### Tabla C — Mini-tabla de relevos (huérfana)

`| Sabado | Bernardo Rodríguez | Francisco Jiménez | Robles |` y una fila `Domingo` vacía.
Sin encabezados claros; parece un apunte manual de relevos de apertura. **Dato no estructurado.**

---

## 3. Problemas encontrados

| # | Problema | Impacto | Severidad |
| --- | --- | --- | --- |
| P1 | **3 tablas en una sola hoja** | No es relacional; imposible automatizar consultas limpias | 🔴 Alta |
| P2 | **El enlace voluntario↔asignación es por NOMBRE de texto libre** | Las búsquedas (teléfono, notas) fallan por mínimas diferencias | 🔴 Alta |
| P3 | **Inconsistencias de nombres** entre Tabla A y B | Imposible un `VLOOKUP` confiable | 🔴 Alta |
| P4 | **Teléfonos faltantes** (Carlos Jeudy, Alex Rodríguez, Miguel Suárez, Natanael Sánchez, Bernardo Rodríguez) | El plano no podrá mostrar teléfono | 🟠 Media |
| P5 | **Nombres asignados que no existen en el listado** (`Robert A. Marte`, `Natanael Perez Marte`) | Personas "fantasma" sin datos de contacto | 🟠 Media |
| P6 | **Formatos de teléfono mixtos** (`1 (809)...`, `829 761 2610`) | Clic-para-llamar inconsistente | 🟡 Baja |
| P7 | **Sin identificador de evento/fecha** | No escala a múltiples eventos; solo "este" fin de semana | 🟠 Media |
| P8 | **Mini-tabla C sin estructura** | Información de relevos que se pierde | 🟡 Baja |
| P9 | **El plano (imagen) no está vinculado** a ningún dato | Hoy hay que editar el plano a mano | 🔴 Alta |

### Detalle de inconsistencias de nombres (P3)

| En el Listado (Tabla A) | En Asignaciones (Tabla B) |
| --- | --- |
| Esteban Guzmán | Esteban Guzman |
| Bacilio Muñoz | Basilio Munoz |
| Varleny López | Varnely Lopez *(letras transpuestas)* |
| Delvis Muñoz | Delvis Munoz |
| Alfredo Marte | Alfredo **Mare** *(typo)* |
| Natanael Marte | Natanael Perez Marte / Nathanael Perez Marte |
| Edison Padilla (hijo) | Edison Padilla |
| Juan Álvarez | Juan Alvarez |
| José Pérez / José Vargas | Jose Perez / Jose Vargas |

> **Conclusión:** los datos son buenos y completos en contenido, pero su **estructura** impide
> automatizar. La solución parte de **normalizar con un ID estable por voluntario** y
> **separar las tablas en hojas relacionales**, sin perder nada de lo existente.
