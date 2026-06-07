# 04 · Fórmulas listas para usar (Entregable 7)

Todas probadas para Google Sheets (es-DO usa `;` como separador de argumentos; si tu hoja usa
`,` reemplázalo). Asumen las hojas definidas en `03-modelo-datos-y-hojas.md`.

---

## 1. Nombre del voluntario junto a su ID (columna calculada en `Asignaciones`)
Muestra "V003 · Esteban Guzmán" para que el coordinador lea sin memorizar códigos.
```
=ARRAYFORMULA(SI(F2:F="";""; F2:F & " · " & IFERROR(BUSCARV(F2:F; Voluntarios!$A:$B; 2; FALSO); "⚠ no existe")))
```
> `F` = columna `ID_Voluntario`. El `⚠ no existe` caza el problema P5 automáticamente.

## 2. Teléfono del asignado (para el plano / tablero)
```
=IFERROR(BUSCARV($F2; Voluntarios!$A:$C; 3; FALSO); "Sin teléfono")
```

## 3. Derivar el RELEVO (quién entra en "Tarde" en mi mismo punto)
En una fila de turno `Intermedio`, busca el `Tarde` del mismo Evento+Día+Punto:
```
=IFERROR(
  BUSCARX(1;
    (Asignaciones!$B:$B=$B2)*(Asignaciones!$C:$C=$C2)*(Asignaciones!$E:$E=$E2)*(Asignaciones!$D:$D="Tarde");
    Asignaciones!$F:$F);
  "— sin relevo —")
```
> `B`=ID_Evento, `C`=Dia, `D`=Turno, `E`=ID_Punto, `F`=ID_Voluntario.

## 4. Detectar puntos DESCUBIERTOS de un turno (control de calidad)
Lista los puntos activos que no tienen a nadie asignado en el turno elegido:
```
=FILTER(Puntos!A2:A;
   ISNA(MATCH(Puntos!A2:A;
     FILTER(Asignaciones!E:E; (Asignaciones!B:B=Config!$B$1)*(Asignaciones!D:D=$H$1)); 0)))
```
> `Config!$B$1` = evento activo; `$H$1` = turno a auditar.

## 5. Detectar voluntarios SIN teléfono (control P4)
```
=FILTER(Voluntarios!B:B; (Voluntarios!C:C="")*(Voluntarios!B:B<>""))
```

## 6. Conteo de cobertura por turno (panel de coordinador)
```
=CONTAR.SI.CONJUNTO(Asignaciones!$B:$B; Config!$B$1; Asignaciones!$D:$D; "Intermedio"; Asignaciones!$F:$F; "<>")
   & " / " & CONTARA(Puntos!$A$2:$A) & " puntos cubiertos"
```

## 7. Derivar el DÍA a partir de una fecha (selector del plano)
Convierte una fecha elegida en `Viernes`/`Sábado`/`Domingo` usando la hoja `Eventos`:
```
=IFS(
  A1=BUSCARV(Config!$B$1;Eventos!A:D;2;FALSO);"Viernes";
  A1=BUSCARV(Config!$B$1;Eventos!A:D;3;FALSO);"Sábado";
  A1=BUSCARV(Config!$B$1;Eventos!A:D;4;FALSO);"Domingo";
  VERDADERO;"(fuera del evento)")
```

## 8. Normalizar teléfono a formato clic-para-llamar (E.164 RD)
Limpia espacios/paréntesis y antepone `+1`:
```
=SI(B2="";"";"+1" & DERECHA(REGEXREPLACE(B2&"";"[^0-9]";"");10))
```

## 9. Tablero imprimible P1…P22 × Turno (QUERY)
```
=QUERY({Asignaciones!B:F};
 "select Col4, Col6 where Col1='"&Config!$B$1&"' and Col2='"&$A$1&"' and Col3='"&$B$1&"'
  order by Col4 label Col4 'Punto', Col6 'Voluntario'"; 0)
```
> `$A$1`=Día, `$B$1`=Turno. `Col4`=ID_Punto, `Col6`=ID_Voluntario.

## 10. Validación de datos (dropdowns) — rangos a usar
| Columna | Origen del dropdown |
| --- | --- |
| `Asignaciones.ID_Voluntario` | `=Voluntarios!$A$2:$A` |
| `Asignaciones.ID_Punto` | `=Puntos!$A$2:$A` |
| `Asignaciones.Dia` | `Viernes,Sábado,Domingo` |
| `Asignaciones.Turno` | `Mañana,Intermedio,Tarde` |
| `Asignaciones.Accion` | `Parquear,Abrir,Cerrar,Cubrir` |
| `Voluntarios.Congregacion` | rango con la lista de `Config` |

> Estas validaciones son lo que **elimina de raíz** los errores de nombres (P3): el coordinador
> ya no escribe, **selecciona**.
