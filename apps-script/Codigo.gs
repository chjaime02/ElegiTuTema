/**
 * Elegí tu tema — guarda en esta planilla el tema que elige cada invitado.
 * Va pegado en Extensiones > Apps Script de la planilla (ver LEEME.md).
 *
 * Hoja "Temas": una fila por invitado. Si alguien cambia su tema, se reemplaza su fila.
 * No deja repetir una canción que ya eligió otro invitado.
 */

const HOJA = 'Temas';
const COLUMNAS = ['Fecha', 'Nombre', 'Tema', 'Artista', 'Buscar en YouTube', 'Apple Music', 'Portada', 'Vista previa', 'ID invitado', 'Clave'];

function doGet(e) {
  const id = String((e && e.parameter && e.parameter.id) || '');
  const temas = leer_().map(f => ({
    nombre: f.nombre, titulo: f.titulo, artista: f.artista,
    portada: f.portada, preview: f.preview, mio: !!id && f.id === id
  }));
  return json_({ ok: true, temas: temas });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const d = JSON.parse(e.postData.contents);
    const id = texto_(d.id, 80);
    const nombre = texto_(d.nombre, 60);
    const titulo = texto_(d.titulo, 120);
    const artista = texto_(d.artista, 120);
    if (!id || !nombre || !titulo) return json_({ ok: false, error: 'faltan datos' });

    const clave = clave_(titulo, artista);
    const filas = leer_();
    const otro = filas.find(f => f.clave === clave && f.id !== id);
    if (otro) return json_({ ok: false, error: 'repetido', por: otro.nombre });

    const yt = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(titulo + ' ' + artista);
    const fila = [
      new Date(), seguro_(nombre), seguro_(titulo), seguro_(artista), yt,
      url_(d.link), url_(d.portada), url_(d.preview), id, clave
    ];
    const h = hoja_();
    const mia = filas.find(f => f.id === id);
    if (mia) h.getRange(mia.fila, 1, 1, fila.length).setValues([fila]);
    else h.appendRow(fila);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function hoja_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let h = ss.getSheetByName(HOJA);
  if (!h) {
    h = ss.insertSheet(HOJA);
    h.appendRow(COLUMNAS);
    h.setFrozenRows(1);
    h.getRange(1, 1, 1, COLUMNAS.length).setFontWeight('bold');
  }
  return h;
}

function leer_() {
  const h = hoja_();
  const n = h.getLastRow() - 1;
  if (n < 1) return [];
  return h.getRange(2, 1, n, COLUMNAS.length).getValues()
    .map((v, i) => ({
      fila: i + 2, nombre: String(v[1]), titulo: String(v[2]), artista: String(v[3]),
      portada: String(v[6]), preview: String(v[7]), id: String(v[8]),
      clave: String(v[9]) || clave_(v[2], v[3])
    }))
    .filter(f => f.titulo);
}

function texto_(s, max) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max); }

// Que nada de lo que escriban se tome como fórmula en la planilla
function seguro_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }

function url_(s) { s = texto_(s, 500); return /^https:\/\//.test(s) ? s : ''; }

function clave_(titulo, artista) {
  const n = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\(.*?\)|\[.*?\]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  return n(titulo) + '|' + n(artista);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Ejecutar una vez desde el editor (botón "Ejecutar") para autorizar el script
 * y crear la hoja "Temas" con sus columnas.
 */
function preparar() {
  hoja_();
}
