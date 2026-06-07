# 03 · Modelo de datos y diseño de hojas (Entregables 5 y 6)

Base de datos relacional **dentro de Google Sheets**. Cinco hojas, unidas por IDs estables.
Resuelve P1, P2, P3, P5 y P7. Nada de la información actual se pierde: se **migra y normaliza**.

```
Voluntarios (1) ───< Asignaciones >─── (1) Puntos
                          │
                          └──< (1) Eventos
Config  = parámetros globales (turnos, mapeo fecha→día, evento activo)
```

---

## 5 · Diseño de base de datos (esquema)

### Hoja `Voluntarios`  — catálogo maestro de personas
| Columna | Tipo | Ejemplo | Notas |
| --- | --- | --- | --- |
| `ID_Voluntario` | texto (PK) | `V001` | Estable. **Nunca cambia.** Resuelve P2/P3 |
| `Nombre` | texto | `Esteban Guzmán` | Nombre canónico (con acentos) |
| `Telefono` | texto | `+18099138413` | Normalizado E.164 para clic-llamar |
| `Telefono_Display` | texto | `(809) 913-8413` | Cómo se muestra |
| `Congregacion` | lista | `Ámbar` | Validado contra `Config` |
| `Disp_Manana` | bool | `TRUE` | Derivado de "Horario disponible" |
| `Disp_Tarde` | bool | `TRUE` | |
| `Restricciones` | texto | `No puede el sábado` | Antes "Notas" |
| `Experiencia` | bool | `TRUE` | Para asignar puntos de apertura/cierre |
| `Activo` | bool | `TRUE` | Baja lógica sin borrar |

### Hoja `Puntos`  — catálogo de posiciones del plano
| Columna | Tipo | Ejemplo | Notas |
| --- | --- | --- | --- |
| `ID_Punto` | texto (PK) | `P07` | Coincide con `id` del marcador en el SVG |
| `Numero` | número | `7` | Numeración existente 1–22 |
| `Tipo` | lista | `Fijo` / `Flotante` | Leyenda del plano |
| `Descripcion` | texto | `Cabecera carril 2A` | Ubicación legible |
| `X` | número | `415` | Coordenada en el viewBox del SVG (0–1200) |
| `Y` | número | `400` | Coordenada en el viewBox del SVG (0–1100) |
| `Requiere_Apertura` | bool | `FALSE` | Marca puntos que abren/cierran |
| `Activo` | bool | `TRUE` | |

### Hoja `Asignaciones`  — hecho central (quién, dónde, cuándo)
| Columna | Tipo | Ejemplo | Notas |
| --- | --- | --- | --- |
| `ID_Asignacion` | texto (PK) | `A0042` | Autogenerado |
| `ID_Evento` | texto (FK) | `EVT-2026-06` | → `Eventos` |
| `Dia` | lista | `Viernes` | Validado |
| `Turno` | lista | `Intermedio` | `Mañana`/`Intermedio`/`Tarde` |
| `ID_Punto` | texto (FK) | `P07` | Vacío si es tarea de parqueo general |
| `ID_Voluntario` | texto (FK) | `V003` | **Dropdown**, no texto libre |
| `Accion` | lista | `Cerrar` | `Parquear`/`Abrir`/`Cerrar`/`Cubrir` |
| `Nota` | texto | `Llegará 8:30` | |

> El **relevo** no se guarda como columna: se **deriva**. Para un mismo `ID_Evento+Dia+ID_Punto`,
> quien tiene `Turno=Tarde` releva a quien tiene `Turno=Intermedio`. Esto evita datos duplicados
> y elimina la mini-tabla huérfana (P8).

### Hoja `Eventos`  — escalabilidad multi-evento (resuelve P7)
| Columna | Ejemplo |
| --- | --- |
| `ID_Evento` (PK) | `EVT-2026-06` |
| `Nombre` | `Asamblea Regional Junio 2026` |
| `Fecha_Viernes` | `2026-06-12` |
| `Fecha_Sabado` | `2026-06-13` |
| `Fecha_Domingo` | `2026-06-14` |
| `Activo` | `TRUE` |

### Hoja `Config`  — parámetros (sin tocar código)
| Clave | Valor |
| --- | --- |
| `EventoActivo` | `EVT-2026-06` |
| `Turnos` | `Mañana,Intermedio,Tarde` |
| `Dias` | `Viernes,Sábado,Domingo` |
| `Congregaciones` | `Ámbar,El Doral,Mata Larga,…` |

---

## 6 · Diseño visual de las hojas (formato y usabilidad)

Pautas que `setup()` aplica automáticamente, pensadas para coordinadores **no técnicos**:

- **Fila de encabezado** congelada, fondo azul `#1f3a5f`, texto blanco, negrita.
- **Validación de datos (dropdowns)** en toda columna que sea FK o lista:
  `ID_Voluntario`, `ID_Punto`, `Dia`, `Turno`, `Accion`, `Congregacion`, `ID_Evento`.
  → Imposible escribir un nombre mal: **se elige de una lista**. (Esto es lo que mata P3 de raíz.)
- **Formato condicional:**
  - Asignación sin `ID_Voluntario` → fila ámbar ("punto descubierto").
  - Voluntario sin teléfono → celda roja suave.
  - `Activo=FALSE` → fila gris atenuada.
- **Columnas calculadas** (en gris claro, solo lectura) que muestran el **Nombre** junto al ID,
  para que el coordinador lea "V003 · Esteban Guzmán" sin memorizar códigos.
- **Hoja `Tablero`** (opcional, generada): tabla dinámica P1…P22 × Turno para imprimir.
- **Protección de rango:** las columnas de ID y las calculadas quedan protegidas para evitar
  ediciones accidentales; los coordinadores solo editan los dropdowns.

> Las fórmulas exactas listas para pegar están en `04-formulas.md`. El `setup()` de
> `apps-script/Codigo.gs` deja todas estas hojas creadas, formateadas y con los datos migrados.
