# 02 · Arquitectura, integración y recomendación final (Entregables 4, 10, 11, 12)

---

## 4. Arquitectura recomendada

```
┌──────────────────────────────────────────────────────────────────┐
│  GOOGLE SHEETS  (única fuente de verdad — "base de datos")         │
│                                                                    │
│  Voluntarios · Puntos · Asignaciones · (Eventos) · Config          │
│  Hojas relacionales unidas por IDs estables (V001, P07, EVT-2026…) │
└───────────────┬──────────────────────────────────────────────────┘
                │  (lectura en vivo vía Apps Script)
                ▼
┌──────────────────────────────────────────────────────────────────┐
│  APPS SCRIPT  (capa lógica)                                        │
│  • setup()  → construye/normaliza las hojas y validaciones         │
│  • doGet()  → publica la Web App                                   │
│  • getAsignaciones(evento, dia, turno) → JSON al frontend          │
└───────────────┬──────────────────────────────────────────────────┘
                │  google.script.run  /  fetch
                ▼
┌──────────────────────────────────────────────────────────────────┐
│  WEB APP  (plano SVG interactivo — PC y celular)                   │
│  Selector Fecha + Turno → clic en punto Pn → modal con datos       │
└──────────────────────────────────────────────────────────────────┘
```

**Principios:**
1. **Una sola fuente de verdad:** los coordinadores solo editan Google Sheets. El plano nunca se edita a mano.
2. **IDs estables, no nombres:** se enlaza por `ID_Voluntario` y `ID_Punto`, no por texto. Resuelve P2/P3.
3. **El plano es una *vista*, no un dato:** el SVG lee posiciones y asignaciones; cambiar una asignación en Sheets se refleja al instante (resuelve P9).
4. **Sin servidores ni costos:** todo vive dentro de Google Workspace.

---

## 10. Estrategia de integración plano ↔ Google Sheets

| Capa | Qué guarda | Quién lo edita |
| --- | --- | --- |
| Hoja **Puntos** | `ID_Punto`, etiqueta (P1…P22), coordenadas `x,y` en el SVG, tipo (Fijo/Flotante), descripción | Una sola vez (lo dejamos listo) |
| Hoja **Asignaciones** | Quién está en cada punto, por evento/día/turno | Coordinadores, semana a semana |
| SVG del plano | Solo el dibujo + marcadores numerados | Nadie (se genera) |
| Apps Script | Une todo y lo sirve | Nadie (queda instalado) |

**El enlace mágico:** cada marcador del SVG tiene `id="P07"`. El backend devuelve un objeto
`{ "P07": {voluntario, telefono, turno, releva_a, relevado_por, notas} }`. El frontend pinta el
color del punto (ocupado/libre/sin teléfono) y, al hacer clic, abre el modal con esos datos.
**No hay edición manual del plano jamás.**

---

## 11. Flujo completo de navegación

```
Abrir Web App (link único, funciona en celular)
        │
        ▼
[ Selector de FECHA ]──┐
                       ├──► el sistema deriva el DÍA (Viernes/Sábado/Domingo)
[ Selector de TURNO ]──┘     y el EVENTO activo
        │
        ▼
El plano se repinta:
   • verde  = punto cubierto
   • ámbar  = cubierto pero sin teléfono registrado
   • gris   = punto sin asignar
   • rojo   = acomodador flotante
        │
        ├─► CLIC en un punto (ej. P7) ─► MODAL:
        │       Nombre · Teléfono (toca para llamar) · Turno
        │       Próximo relevo (quién entra en "Tarde")
        │       A quién releva · Notas · Congregación
        │
        └─► BUSCADOR: escribe un nombre ─► resalta su punto y turno
```

Vistas auxiliares de la Web App:
- **Tablero por turno:** lista P1…P22 con el responsable (para imprimir).
- **Mi asignación:** un voluntario abre el link y ve solo dónde le toca.

---

## 12. Recomendación final — qué implementaría y por qué

### ✅ Solución elegida: **Web App de Apps Script con plano SVG interactivo, leyendo Google Sheets normalizado**

**Por qué esta y no las otras opciones evaluadas:**

| Opción | Veredicto | Razón |
| --- | --- | --- |
| **Web App de Apps Script + SVG** | ✅ **ELEGIDA** | Clic real en puntos, modal, responsive, multiplataforma, link único, 0 costo, actualización en vivo |
| Google Drawings con hipervínculos | ❌ | Los hipervínculos son estáticos; no muestran datos en vivo ni modal; no escala |
| Solo Google Sheets (celdas) | ⚠️ Complemento | Es la **base de datos**, pero como "plano" en celular es incómodo y no es visual |
| Sidebar / Modal de Sheets | ❌ | Solo funciona con el archivo abierto en PC; inútil en celular para voluntarios |
| Hipervínculos puros | ❌ | No hay interactividad ni datos dinámicos |
| App externa (web server) | ❌ | Costo, hosting, mantenimiento; innecesario para esta escala |

**Razón de fondo:** los coordinadores quieren editar **una hoja sencilla**; los voluntarios
quieren **abrir un link en el celular y ver su punto**. La Web App de Apps Script es lo único que
satisface ambos a la vez, gratis, dentro de su Google, y con el plano siempre sincronizado.

### Plan de implementación (incluido en este repo)
1. Abrir el editor de Apps Script del archivo "Listado de Voluntarios".
2. Pegar `apps-script/Codigo.gs` + `apps-script/Index.html` + `apps-script/Plano.html`.
3. Ejecutar `setup()` una vez → crea las hojas **Voluntarios / Puntos / Asignaciones / Config** ya normalizadas y migra los datos actuales.
4. **Implementar → Nueva implementación → Aplicación web** → copiar el link y compartirlo.
5. (Demo inmediata sin desplegar: abrir `plano/plano-interactivo.html` en cualquier navegador.)

> Ver detalle de hojas y fórmulas en `03-modelo-datos-y-hojas.md` y `04-formulas.md`.
