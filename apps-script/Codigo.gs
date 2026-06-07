/**
 * SISTEMA DE ACOMODADORES DE ESTACIONAMIENTO  (Entregable 8)
 * ---------------------------------------------------------------------------
 * Capa lógica en Google Apps Script para el archivo "Listado de Voluntarios".
 *
 * Qué hace:
 *   • setup()          -> crea y formatea las hojas relacionales, valida con
 *                         dropdowns y siembra el catálogo de Puntos + Config.
 *   • seedVoluntarios()-> carga los voluntarios actuales ya NORMALIZADOS (IDs).
 *   • doGet()          -> publica la Web App (plano SVG interactivo).
 *   • getPlanoData()   -> devuelve al frontend, en JSON, el catálogo de puntos
 *                         unido a las asignaciones del evento/día/turno elegido.
 *
 * Instalación: pega este archivo + Index.html + Plano.html en el editor de
 * Apps Script del Spreadsheet, ejecuta setup() una vez, luego Implementar > Web App.
 */

const SHEETS = {
  VOL:  'Voluntarios',
  PUN:  'Puntos',
  ASG:  'Asignaciones',
  EVT:  'Eventos',
  CFG:  'Config'
};

const TURNOS = ['Mañana', 'Intermedio', 'Tarde'];
const DIAS   = ['Viernes', 'Sábado', 'Domingo'];

/** Catálogo de los 22 puntos. X/Y coinciden con el viewBox del SVG (plano). */
const PUNTOS_SEED = [
  // id, numero, tipo, descripcion, x, y, requiereApertura
  ['P1', 1,'Fijo','Cabecera carril 1A (cierre)',435,700,true],
  ['P2', 2,'Fijo','Cabecera carril 2B',565,620,false],
  ['P3', 3,'Fijo','Entrada principal',250,820,true],
  ['P4', 4,'Fijo','Zona de salida',720,770,false],
  ['P5', 5,'Fijo','Control de salida',620,800,false],
  ['P6', 6,'Fijo','Cabecera carril 1A',435,300,true],
  ['P7', 7,'Fijo','Cabecera carril 2A',435,380,true],
  ['P8', 8,'Fijo','Cabecera carril 6B',565,700,false],
  ['P9', 9,'Fijo','Cabecera carril 5A',435,620,false],
  ['P10',10,'Fijo','Lote diagonal centro',950,470,false],
  ['P11',11,'Fijo','Lote diagonal inferior',935,600,false],
  ['P12',12,'Fijo','Cabecera carril 3A',435,460,true],
  ['P13',13,'Fijo','Cabecera carril 4A',435,540,false],
  ['P14',14,'Flotante','Flotante perímetro izq. (1A)',165,330,false],
  ['P15',15,'Flotante','Flotante perímetro izq. (3A)',165,450,false],
  ['P16',16,'Flotante','Flotante perímetro izq. (4A)',165,570,false],
  ['P17',17,'Flotante','Flotante perímetro izq. (6A)',165,690,false],
  ['P18',18,'Fijo','Lote diagonal superior',915,330,false],
  ['P19',19,'Fijo','Cabecera carril 1B',565,300,true],
  ['P20',20,'Fijo','Cabecera carril 2B sup.',565,380,false],
  ['P21',21,'Fijo','Cabecera carril 3B',565,460,false],
  ['P22',22,'Fijo','Cabecera carril 4B',565,540,false]
];

/** Voluntarios actuales, NORMALIZADOS (resuelve P2/P3/P4 con ID + teléfono E.164). */
const VOL_SEED = [
  // id, nombre, telE164, telDisplay, congregacion, manana, tarde, restricciones, exp
  ['V001','Robert Marte','+18297616366','(829) 761-6366','El Doral',true,true,'',true],
  ['V002','Malvin Rijo','+18496204020','(849) 620-4020','Ámbar',true,true,'',false],
  ['V003','Esteban Guzmán','+18099138413','(809) 913-8413','Ámbar',true,true,'',true],
  ['V004','Adiel Marte','+18297612610','(829) 761-2610','El Doral',true,true,'También está en Video',false],
  ['V005','Delvis Muñoz','+18292083866','(829) 208-3866','El Doral',true,true,'',false],
  ['V006','Robert Burgos','+18096353507','(809) 635-3507','El Doral',true,true,'',false],
  ['V007','Ucene García','+18094041263','(809) 404-1263','El Doral',true,true,'No puede el sábado',false],
  ['V008','Valentín Núñez','+18496317337','(849) 631-7337','El Doral',true,true,'Abrir el domingo / también Bautismo',false],
  ['V009','Edison Padilla (hijo)','+18294991212','(829) 499-1212','El Doral',true,true,'',false],
  ['V010','Juan Luis Pérez','+18293917575','(829) 391-7575','El Doral',true,true,'',false],
  ['V011','Guillermo Sánchez','+18098869418','(809) 886-9418','El Doral',true,true,'Abrir el domingo',false],
  ['V012','José Vargas','+18095098299','(809) 509-8299','El Doral',true,true,'',false],
  ['V013','Varleny López','+18099136359','(809) 913-6359','El Doral',true,true,'Tiene experiencia',true],
  ['V014','Densy García','+18096976032','(809) 697-6032','El Doral',true,true,'',false],
  ['V015','Bacilio Muñoz','+18494321487','(849) 432-1487','El Doral',true,true,'',false],
  ['V016','Aris Acosta','+18293276400','(829) 327-6400','Mata Larga',true,true,'Poner en guagua',false],
  ['V017','Alfredo Marte','+18098585815','(809) 858-5815','Capotillo',false,false,'Por confirmar',false],
  ['V018','Juan Álvarez','+18097430195','(809) 743-0195','La Yagüiza',true,true,'Solo el domingo',false],
  ['V019','Douglas Bournigal','+18296863777','(829) 686-3777','El Doral',false,true,'',false],
  ['V020','Gregorio Guillén','+18293536070','(829) 353-6070','El Doral',true,true,'',false],
  ['V021','Natanael Marte','+18498464983','(849) 846-4983','Pimentel',true,true,'',false],
  ['V022','José Pérez','+18098808797','(809) 880-8797','Simón Bolívar',true,true,'',false],
  ['V023','Francisco Jiménez','+18093037846','(809) 303-7846','Simón Bolívar',true,true,'',false],
  ['V024','Abdías Ledoux','+18297271195','(829) 727-1195','27 de Febrero',true,true,'',false],
  ['V025','Eliezer Castillo','+18298169446','(829) 816-9446','',true,true,'',false],
  ['V026','Robles','+18298563240','(829) 856-3240','Simón Bolívar',true,true,'',false],
  ['V027','Carlos Jeudy','','','Capotillo',false,false,'⚠ Falta teléfono',false],
  ['V028','Alex Rodríguez','','','Capotillo',false,false,'⚠ Falta teléfono',false],
  ['V029','Miguel Suárez','','','El Doral',true,false,'Solo domingo / está en Video',false],
  ['V030','Natanael Sánchez','','','','',false,'Por confirmar',false],
  ['V031','Bernardo Rodríguez','','','',true,true,'⚠ Falta teléfono',false]
];

/* ============================ INSTALACIÓN ================================= */

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  buildConfig_(ss);
  buildPuntos_(ss);
  buildVoluntarios_(ss);
  buildAsignaciones_(ss);
  buildEventos_(ss);
  SpreadsheetApp.getUi().alert('✅ Sistema instalado. Revisa las hojas Voluntarios, Puntos, Asignaciones, Eventos y Config.');
}

function header_(sheet, headers) {
  sheet.clear();
  sheet.getRange(1, 1, 1, headers.length).setValues([headers])
    .setBackground('#1f3a5f').setFontColor('#ffffff').setFontWeight('bold');
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, headers.length);
}

function getOrCreate_(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function buildConfig_(ss) {
  const sh = getOrCreate_(ss, SHEETS.CFG);
  header_(sh, ['Clave', 'Valor']);
  sh.getRange(2, 1, 4, 2).setValues([
    ['EventoActivo', 'EVT-2026-06'],
    ['Turnos', TURNOS.join(',')],
    ['Dias', DIAS.join(',')],
    ['Congregaciones', 'Ámbar,El Doral,Mata Larga,Capotillo,La Yagüiza,Pimentel,Simón Bolívar,27 de Febrero']
  ]);
}

function buildPuntos_(ss) {
  const sh = getOrCreate_(ss, SHEETS.PUN);
  header_(sh, ['ID_Punto','Numero','Tipo','Descripcion','X','Y','Requiere_Apertura','Activo']);
  const rows = PUNTOS_SEED.map(p => [p[0],p[1],p[2],p[3],p[4],p[5],p[6],true]);
  sh.getRange(2, 1, rows.length, 8).setValues(rows);
}

function buildVoluntarios_(ss) {
  const sh = getOrCreate_(ss, SHEETS.VOL);
  header_(sh, ['ID_Voluntario','Nombre','Telefono','Telefono_Display','Congregacion','Disp_Manana','Disp_Tarde','Restricciones','Experiencia','Activo']);
  const rows = VOL_SEED.map(v => [v[0],v[1],v[2],v[3],v[4],v[5],v[6],v[7],v[8],true]);
  sh.getRange(2, 1, rows.length, 10).setValues(rows);
  // teléfonos faltantes en rojo suave (control P4)
  const rule = SpreadsheetApp.newConditionalFormatRule()
    .whenCellEmpty().setBackground('#fce8e6')
    .setRanges([sh.getRange(2, 3, rows.length, 1)]).build();
  sh.setConditionalFormatRules([rule]);
}

function buildEventos_(ss) {
  const sh = getOrCreate_(ss, SHEETS.EVT);
  header_(sh, ['ID_Evento','Nombre','Fecha_Viernes','Fecha_Sabado','Fecha_Domingo','Activo']);
  sh.getRange(2, 1, 1, 6).setValues([
    ['EVT-2026-06','Asamblea Junio 2026','2026-06-12','2026-06-13','2026-06-14',true]
  ]);
}

function buildAsignaciones_(ss) {
  const sh = getOrCreate_(ss, SHEETS.ASG);
  header_(sh, ['ID_Asignacion','ID_Evento','Dia','Turno','ID_Punto','ID_Voluntario','Accion','Nota']);
  const data = ASIGNACIONES_SEED();
  if (data.length) sh.getRange(2, 1, data.length, 8).setValues(data);

  // Dropdowns (lo que elimina P3 de raíz)
  const lastRow = Math.max(sh.getMaxRows(), 400);
  setListValidation_(sh, 3, lastRow, DIAS);                      // Dia
  setListValidation_(sh, 4, lastRow, TURNOS);                    // Turno
  setRangeValidation_(sh, 5, lastRow, ss, SHEETS.PUN, 'A2:A23'); // ID_Punto
  setRangeValidation_(sh, 6, lastRow, ss, SHEETS.VOL, 'A2:A32'); // ID_Voluntario
  setListValidation_(sh, 7, lastRow, ['Parquear','Abrir','Cerrar','Cubrir']);

  // Fila ámbar cuando un punto queda sin voluntario
  const ruleNoVol = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($E2<>"";$F2="")').setBackground('#fff3cd')
    .setRanges([sh.getRange(2, 1, lastRow, 8)]).build();
  sh.setConditionalFormatRules([ruleNoVol]);
}

function setListValidation_(sh, col, lastRow, values) {
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(values, true).build();
  sh.getRange(2, col, lastRow - 1, 1).setDataValidation(rule);
}

function setRangeValidation_(sh, col, lastRow, ss, sheetName, a1) {
  const src = ss.getSheetByName(sheetName).getRange(a1);
  const rule = SpreadsheetApp.newDataValidation().requireValueInRange(src, true).build();
  sh.getRange(2, col, lastRow - 1, 1).setDataValidation(rule);
}

/* ============================ WEB APP ==================================== */

function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Acomodadores de Estacionamiento')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** Permite incrustar el SVG (Plano.html) dentro de Index.html. */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function sheetObjects_(name) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  const values = sh.getDataRange().getValues();
  const headers = values.shift();
  return values
    .filter(r => r.join('') !== '')
    .map(r => headers.reduce((o, h, i) => (o[h] = r[i], o), {}));
}

function getConfig() {
  const cfg = {};
  sheetObjects_(SHEETS.CFG).forEach(r => cfg[r.Clave] = r.Valor);
  return cfg;
}

/**
 * Devuelve el plano "armado": catálogo de puntos + quién está en cada uno
 * para el evento/día/turno solicitado, incluido el relevo (turno "Tarde").
 */
function getPlanoData(evento, dia, turno) {
  const cfg = getConfig();
  evento = evento || cfg.EventoActivo;
  const puntos = sheetObjects_(SHEETS.PUN).filter(p => p.Activo === true || p.Activo === 'TRUE');
  const vols = {};
  sheetObjects_(SHEETS.VOL).forEach(v => vols[v.ID_Voluntario] = v);
  const asgs = sheetObjects_(SHEETS.ASG)
    .filter(a => String(a.ID_Evento) === String(evento) && String(a.Dia) === String(dia));

  const byPuntoTurno = {};
  asgs.forEach(a => { byPuntoTurno[a.ID_Punto + '|' + a.Turno] = a; });

  const puntosOut = puntos.map(p => {
    const a = byPuntoTurno[p.ID_Punto + '|' + turno];
    const relevo = byPuntoTurno[p.ID_Punto + '|Tarde'];   // quién cierra ese punto
    const v = a ? vols[a.ID_Voluntario] : null;
    const r = (relevo && relevo !== a) ? vols[relevo.ID_Voluntario] : null;
    return {
      id: p.ID_Punto, numero: p.Numero, tipo: p.Tipo,
      x: Number(p.X), y: Number(p.Y), descripcion: p.Descripcion,
      ocupado: !!v,
      voluntario: v ? v.Nombre : '',
      telefono: v ? v.Telefono : '',
      telDisplay: v ? v.Telefono_Display : '',
      congregacion: v ? v.Congregacion : '',
      accion: a ? a.Accion : '',
      nota: a ? a.Nota : '',
      relevoNombre: r ? r.Nombre : '',
      relevoTel: r ? r.Telefono : ''
    };
  });

  return { evento: evento, dia: dia, turno: turno, puntos: puntosOut };
}

/** Para el buscador: lista plana de voluntarios. */
function buscarVoluntarios() {
  return sheetObjects_(SHEETS.VOL).map(v => ({
    id: v.ID_Voluntario, nombre: v.Nombre, tel: v.Telefono_Display, cong: v.Congregacion
  }));
}

/* ===================== SIEMBRA DE ASIGNACIONES (demo/migración) =========== */
/* Migración normalizada de la Tabla B actual. Punto vacío = parqueo general. */
function ASIGNACIONES_SEED() {
  const E = 'EVT-2026-06';
  // [Dia, Turno, ID_Punto, ID_Voluntario, Accion, Nota]
  const r = [
    // ---- Viernes Intermedio ----
    ['Viernes','Intermedio','P6','V001','Cubrir',''],
    ['Viernes','Intermedio','P19','V002','Cubrir',''],
    ['Viernes','Intermedio','P7','V003','Cubrir',''],
    ['Viernes','Intermedio','P12','V005','Cubrir',''],
    ['Viernes','Intermedio','P9','V021','Cubrir',''],
    ['Viernes','Intermedio','P1','V007','Cubrir',''],
    ['Viernes','Intermedio','P2','V006','Cubrir',''],
    ['Viernes','Intermedio','P13','V015','Cubrir',''],
    ['Viernes','Intermedio','P14','V031','Cubrir',''],
    ['Viernes','Intermedio','P15','V023','Cubrir',''],
    ['Viernes','Intermedio','P16','V026','Cubrir',''],
    ['Viernes','Intermedio','P17','V017','Cubrir',''],
    // ---- Viernes Tarde (relevo/cierre) ----
    ['Viernes','Tarde','P6','V001','Cerrar',''],
    ['Viernes','Tarde','P19','V002','Cerrar',''],
    ['Viernes','Tarde','P7','V003','Cerrar',''],
    ['Viernes','Tarde','P1','V011','Cerrar',''],
    ['Viernes','Tarde','P20','V014','Cubrir',''],
    ['Viernes','Tarde','P22','V010','Cerrar',''],
    ['Viernes','Tarde','P21','V009','Cubrir',''],
    ['Viernes','Tarde','P12','V013','Cerrar',''],
    ['Viernes','Tarde','P13','V008','Cerrar',''],
    ['Viernes','Tarde','P9','V016','Cubrir',''],
    ['Viernes','Tarde','P18','V022','Cubrir',''],
    ['Viernes','Tarde','P17','V024','Cubrir',''],
    // ---- Domingo Intermedio (muestra) ----
    ['Domingo','Intermedio','P6','V001','Cubrir',''],
    ['Domingo','Intermedio','P7','V002','Cubrir',''],
    ['Domingo','Intermedio','P19','V003','Cubrir',''],
    ['Domingo','Intermedio','P1','V014','Cubrir',''],
    ['Domingo','Intermedio','P18','V020','Cubrir',''],
    ['Domingo','Intermedio','P2','V007','Cubrir',''],
    ['Domingo','Tarde','P6','V001','Cerrar',''],
    ['Domingo','Tarde','P19','V002','Cerrar',''],
    ['Domingo','Tarde','P7','V003','Cerrar','']
  ];
  let n = 0;
  return r.map(x => ['A' + String(++n).padStart(4, '0'), E, x[0], x[1], x[2], x[3], x[4], x[5]]);
}
