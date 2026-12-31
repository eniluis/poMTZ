const STORAGE_KEY = 'matanuzka_catalogo_v1';

// Catálogo oficial de respaldo (se actualiza automáticamente desde Supabase)
let CATALOGO_TAREAS = [
  { id: 0,  tarea: 'SIN TAREA', area: 'General' },
  { id: 1,  tarea: 'Sembrar maíz', area: 'Campo' },
  { id: 2,  tarea: 'Sembrar avena y triticale', area: 'Campo' },
  { id: 3,  tarea: 'Sembrar alfalfa', area: 'Campo' },
  { id: 4,  tarea: 'Tirar cintilla', area: 'Campo' },
  { id: 5,  tarea: 'Subsuelear', area: 'Campo' },
  { id: 6,  tarea: 'Rastrear', area: 'Campo' },
  { id: 7,  tarea: 'Cultivar (escardar)', area: 'Campo' },
  { id: 8,  tarea: 'Sellar', area: 'Campo' },
  { id: 9,  tarea: 'Fumigar', area: 'Campo' },
  { id: 11, tarea: 'Tirar composta', area: 'Campo' },
  { id: 12, tarea: 'Compostear', area: 'Campo' },
  { id: 13, tarea: 'Formar chorizos de estiércol', area: 'Campo' },
  { id: 14, tarea: 'Ensilar maíz', area: 'Campo' },
  { id: 15, tarea: 'Cortar alfalfa', area: 'Campo' },
  { id: 16, tarea: 'Juntar alfalfa', area: 'Campo' },
  { id: 17, tarea: 'Triturar alfalfa (ensilar alfalfa)', area: 'Campo' },
  { id: 18, tarea: 'Transportar alfalfa cortada y triturada', area: 'Campo' },
  { id: 19, tarea: 'Subir y pisar alfalfa', area: 'Campo' },
  { id: 21, tarea: 'Transportar maíz cortado y triturado', area: 'Campo' },
  { id: 22, tarea: 'Subir y pisar maíz', area: 'Campo' },
  { id: 23, tarea: 'Pasturear', area: 'Alimentación' },
  { id: 26, tarea: 'Rastrear corrales', area: 'Establo' },
  { id: 27, tarea: 'Juntar estiércol de corrales', area: 'Establo' },
  { id: 29, tarea: 'Vaciar fosas', area: 'Establo' },
  { id: 30, tarea: 'Trasladar estiércol', area: 'Establo' },
  { id: 31, tarea: 'Pichonear', area: 'Establo' },
  { id: 37, tarea: 'Triturar maíz (ensilar)', area: 'Campo' },
  { id: 38, tarea: 'Tirar camas', area: 'Establo' },
  { id: 39, tarea: 'Peinar camas', area: 'Establo' },
  { id: 41, tarea: 'Moler pacas', area: 'Alimentación' },
  { id: 44, tarea: 'Trasladar ganado', area: 'Traslados' },
  { id: 45, tarea: 'Trasladar pastura', area: 'Traslados' },
  { id: 46, tarea: 'Trasladar composta', area: 'Composta' },
  { id: 48, tarea: 'Fumigar corrales', area: 'Establo' },
  { id: 49, tarea: 'Nivelar tierra', area: 'Campo' },
  { id: 50, tarea: 'Recoger sobrantes', area: 'Alimentación' },
  { id: 51, tarea: 'Desbarar', area: 'Campo' },
  { id: 52, tarea: 'Quesería', area: 'Quesería' },
  { id: 55, tarea: 'Varios', area: 'Traslados' },
  { id: 56, tarea: 'Fumigar (Establo)', area: 'Establo' },
  { id: 58, tarea: 'Ordeña', area: 'Ordeña' },
  { id: 59, tarea: 'Podar pasto', area: 'Establo' },
  { id: 60, tarea: 'Moler cebada', area: 'Alimentación' },
  { id: 62, tarea: 'Rellenar agujeros', area: 'Establo' },
  { id: 64, tarea: 'Riegos', area: 'Campo' },
  { id: 65, tarea: 'Tirar estiércol', area: 'Campo' },
  { id: 68, tarea: 'Tepetate', area: 'Campo' }
].sort((a, b) => a.id - b.id);

let CATALOGO_TRACTORES = [];

const todayISO = () => new Date().toISOString().split('T')[0];
const tomorrowISO = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let calDate = new Date();
let selectedDate = todayISO();

const saveTasks = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
};

// ==========================================
// CONEXIÓN Y SINCRONIZACIÓN CON SUPABASE
// ==========================================
function hasSupabase() {
  return Boolean(window.supabaseClient);
}

async function cargarTractores() {
  if (!hasSupabase()) return;
  try {
    const { data, error } = await window.supabaseClient
      .from('tractores')
      .select('id_tractor, modelo, serie, id_rancho_base, estatus_operativo')
      .eq('estatus_operativo', 'ACTIVO')
      .order('id_tractor', { ascending: true });

    if (error) throw error;
    CATALOGO_TRACTORES = data || [];
    populateTractorSelect('mTractor');
    populateTractorSelect('pTractor');
  } catch (err) {
    console.warn('No se pudo cargar la tabla tractores:', err.message);
  }
}

function populateTractorSelect(selectId, ranchoFiltro = '') {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  const lista = ranchoFiltro
    ? CATALOGO_TRACTORES.filter(t => t.id_rancho_base === ranchoFiltro)
    : CATALOGO_TRACTORES;

  sel.innerHTML =
    '<option value="">— Sin tractor —</option>' +
    lista.map(t =>
      `<option value="${t.id_tractor}">${t.id_tractor} · ${t.modelo} (${t.id_rancho_base})</option>`
    ).join('');
}

async function cargarDesdeSupabase() {
  if (!hasSupabase()) {
    console.warn('window.supabaseClient no encontrado. Revisa js/config.js.');
    renderAll();
    return;
  }

  try {
    // 1. Cargar catálogo oficial
    const { data: catData, error: catErr } = await window.supabaseClient
      .from('catalogo_actividades')
      .select('id, tarea, area')
      .eq('activo', true)
      .order('id', { ascending: true });

    if (!catErr && catData && catData.length) {
      CATALOGO_TAREAS = catData;
      populateCatalogSelect('mCatalogo', 'mArea');
      populateCatalogSelect('pCatalogo', 'pArea');
    }

    // 2. Cargar tractores activos
    await cargarTractores();

    // 3. Cargar programación diaria
    const { data: progData, error: progErr } = await window.supabaseClient
      .from('programacion_actividades')
      .select(`
        id,
        actividad_id,
        tractor_id,
        responsable,
        ubicacion_texto,
        fecha,
        hora,
        prioridad,
        estado,
        texto_dictado,
        notas,
        catalogo_actividades ( tarea, area )
      `)
      .order('fecha', { ascending: true })
      .order('hora', { ascending: true });

    if (progErr) throw progErr;

    tasks = (progData || []).map((row) => ({
      id: row.id,
      tarea_id: row.actividad_id,
      tractor_id: row.tractor_id || null,
      tarea: row.catalogo_actividades?.tarea || 'Sin nombre',
      area: row.catalogo_actividades?.area || 'General',
      rancho: 'Matanuzka',
      ubicacion: row.ubicacion_texto || 'Por definir',
      responsable: row.responsable || 'Por asignar',
      prioridad: row.prioridad,
      fecha: row.fecha,
      hora: (row.hora || '06:00').slice(0, 5),
      notas: row.notas || row.texto_dictado || '',
      estado: row.estado
    }));

    saveTasks();
    renderAll();
  } catch (err) {
    console.warn('Error al sincronizar con Supabase, usando caché local:', err.message);
    renderAll();
  }
}

window.cargarDesdeSupabase = cargarDesdeSupabase;

async function guardarEnSupabase(nueva) {
  if (!nueva.tarea_id && nueva.tarea_id !== 0) {
    alert('Selecciona una tarea válida del catálogo.');
    return false;
  }
  if (!nueva.fecha) {
    alert('Selecciona una fecha válida.');
    return false;
  }
  if (nueva.fecha < todayISO()) {
    const seguir = confirm(`La fecha (${nueva.fecha}) ya pasó. ¿Seguro que quieres guardarla así?`);
    if (!seguir) return false;
  }

  if (!hasSupabase()) {
    tasks.unshift({ ...nueva, id: crypto.randomUUID(), estado: 'Pendiente' });
    saveTasks();
    renderAll();
    return true;
  }

  const payload = {
    actividad_id: Number(nueva.tarea_id),
    tractor_id: nueva.tractor_id || null,
    responsable: (nueva.responsable && nueva.responsable !== 'Sin asignar') ? nueva.responsable : null,
    ubicacion_texto: `${nueva.rancho ? nueva.rancho + ' · ' : ''}${nueva.ubicacion || 'Por definir'}`,
    fecha: nueva.fecha,
    hora: nueva.hora || '06:00',
    prioridad: nueva.prioridad || 'Media',
    estado: 'Pendiente',
    texto_dictado: nueva.notas || null,
    notas: nueva.responsable && nueva.responsable !== 'Sin asignar'
      ? `Responsable: ${nueva.responsable}${nueva.notas ? ' | ' + nueva.notas : ''}`
      : (nueva.notas || null)
  };

  const { error } = await window.supabaseClient
    .from('programacion_actividades')
    .insert([payload]);

  if (error) {
    console.error('Error al guardar en Supabase:', error);
    alert('No se pudo guardar en Supabase: ' + error.message);
    return false;
  }

  await cargarDesdeSupabase();
  return true;
}

async function actualizarEstadoSupabase(id, nuevoEstado) {
  if (!hasSupabase()) return;
  const { error } = await window.supabaseClient
    .from('programacion_actividades')
    .update({ estado: nuevoEstado })
    .eq('id', id);

  if (error) console.error('Error al actualizar estado en Supabase:', error);
}

async function eliminarEnSupabase(id) {
  if (!hasSupabase()) return;
  const { error } = await window.supabaseClient
    .from('programacion_actividades')
    .delete()
    .eq('id', id);

  if (error) console.error('Error al eliminar en Supabase:', error);
}

// ==========================================
// UI Y CATÁLOGO
// ==========================================
function populateCatalogSelect(selectId, areaInputId) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  sel.innerHTML = CATALOGO_TAREAS.map(
    t => `<option value="${t.id}">#${t.id} — ${t.tarea} (${t.area})</option>`
  ).join('');
  sel.onchange = () => {
    const found = CATALOGO_TAREAS.find(t => t.id === Number(sel.value));
    if (found) document.getElementById(areaInputId).value = found.area;
  };
  const first = CATALOGO_TAREAS[0];
  if (first) document.getElementById(areaInputId).value = first.area;
}
populateCatalogSelect('mCatalogo', 'mArea');
populateCatalogSelect('pCatalogo', 'pArea');

// Navegación
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const view = btn.dataset.view;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${view}`));
    document.getElementById('voiceCard').style.display = view === 'nueva' ? 'none' : 'block';
    const titles = { lista: 'Actividades', calendario: 'Calendario', nueva: 'Nueva Actividad' };
    document.getElementById('viewTitle').textContent = titles[view];
    if (view === 'calendario') renderCalendar();
  });
});

// ==========================================
// NORMALIZACIÓN Y PARSER A PRUEBA DE ERRORES
// ==========================================
function normalizeVoiceText(raw) {
  let s = String(raw || '').trim();
  // Corrige errores comunes del dictado de voz
  s = s.replace(/\bcontractor\b/gi, 'con tractor');
  s = s.replace(/[¿?¡!,;.]+/g, ' ').replace(/\s+/g, ' ').trim();

  const nums = {
    'una': '1', 'uno': '1', 'dos': '2', 'tres': '3', 'cuatro': '4',
    'cinco': '5', 'seis': '6', 'siete': '7', 'ocho': '8', 'nueve': '9',
    'diez': '10', 'once': '11', 'doce': '12'
  };

  s = s.replace(
    /\b(a las|tabla|corral|lote|potrero|fosa)\s+(una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b/gi,
    (_, pref, word) => `${pref} ${nums[word.toLowerCase()] || word}`
  );

  s = s.replace(/\b(\d{1,2})\s+y\s+media\b/gi, '$1:30');
  s = s.replace(/\b(\d{1,2})\s+y\s+cuarto\b/gi, '$1:15');
  s = s.replace(/\bmediod[ií]a\b/gi, '12:00');
  s = s.replace(/\bmedianoche\b/gi, '00:00');

  return s;
}

function stripAccents(str) {
  return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function nextWeekdayISO(targetDay) {
  const d = new Date();
  let diff = targetDay - d.getDay();
  if (diff <= 0) diff += 7;
  d.setDate(d.getDate() + diff);
  return d.toISOString().split('T')[0];
}

function detectCatalogTask(lowerNoAccents) {
  const rules = [
    { id: 13, keys: ['chorizo', 'choriso', 'formar chorizo', 'pilas de estiercol', 'pila de estiercol'] },
    { id: 48, keys: ['fumigar corrales', 'fumigar corral'] },
    { id: 56, keys: ['fumigar establo'] },
    { id: 9,  keys: ['fumigar', 'fumigacion', 'fumigar campo', 'fumigar tabla'] },
    { id: 15, keys: ['cortar alfalfa', 'corte de alfalfa', 'corte alfalfa', 'segar alfalfa'] },
    { id: 16, keys: ['juntar alfalfa', 'amontonar alfalfa'] },
    { id: 17, keys: ['triturar alfalfa', 'ensilar alfalfa', 'picar alfalfa'] },
    { id: 18, keys: ['transportar alfalfa', 'acarrear alfalfa', 'llevar alfalfa'] },
    { id: 19, keys: ['subir y pisar alfalfa', 'pisar alfalfa'] },
    { id: 14, keys: ['ensilar maiz', 'silo de maiz'] },
    { id: 37, keys: ['triturar maiz', 'picar maiz'] },
    { id: 21, keys: ['transportar maiz', 'acarrear maiz'] },
    { id: 22, keys: ['subir y pisar maiz', 'pisar maiz'] },
    { id: 1,  keys: ['sembrar maiz', 'siembra de maiz'] },
    { id: 2,  keys: ['avena', 'titrical', 'triticale', 'tritical'] },
    { id: 3,  keys: ['sembrar alfalfa', 'siembra de alfalfa'] },
    { id: 4,  keys: ['cintilla', 'tirar cintilla', 'poner cintilla'] },
    { id: 5,  keys: ['subsuelear', 'subsuelo', 'subsolear'] },
    { id: 26, keys: ['rastrear corrales', 'rastrear corral'] },
    { id: 6,  keys: ['rastrear', 'rastreo', 'rastra'] },
    { id: 7,  keys: ['cultivar', 'escardar', 'escarda'] },
    { id: 8,  keys: ['sellar', 'sellado'] },
    { id: 11, keys: ['tirar composta', 'esparcir composta'] },
    { id: 46, keys: ['trasladar composta', 'mover composta', 'llevar composta'] },
    { id: 12, keys: ['compostear', 'composta', 'voltear composta'] },
    { id: 27, keys: ['juntar estiercol', 'recoger estiercol'] },
    { id: 30, keys: ['trasladar estiercol', 'mover estiercol', 'llevar estiercol'] },
    { id: 65, keys: ['tirar estiercol', 'esparcir estiercol'] },
    { id: 23, keys: ['pasturear', 'pastorear', 'pastoreo'] },
    { id: 29, keys: ['vaciar fosas', 'vaciar fosa', 'fosa'] },
    { id: 31, keys: ['pichonear', 'pichoneo'] },
    { id: 38, keys: ['tirar camas', 'echar camas', 'poner camas'] },
    { id: 39, keys: ['peinar camas', 'peinar cama'] },
    { id: 41, keys: ['moler pacas', 'moler paca', 'paca'] },
    { id: 60, keys: ['moler cebada', 'cebada'] },
    { id: 44, keys: ['trasladar ganado', 'mover ganado', 'cambiar ganado', 'ganado'] },
    { id: 45, keys: ['trasladar pastura', 'mover pastura', 'pastura'] },
    { id: 49, keys: ['nivelar', 'tieraa', 'tierra', 'nivelacion'] },
    { id: 50, keys: ['recoger sobrantes', 'sobrantes', 'sobrante'] },
    { id: 51, keys: ['desbarar', 'desvarar', 'desvare'] },
    { id: 52, keys: ['queseria'] },
    { id: 58, keys: ['ordena', 'ordenar'] },
    { id: 59, keys: ['podar pasto', 'podar', 'poda'] },
    { id: 62, keys: ['rellenar agujeros', 'agujeros', 'baches', 'tapar hoyos'] },
    { id: 64, keys: ['riego', 'regar', 'riegos'] },
    { id: 68, keys: ['tepetate'] },
    { id: 55, keys: ['varios'] }
  ];

  for (const rule of rules) {
    if (rule.keys.some(k => lowerNoAccents.includes(k))) {
      return CATALOGO_TAREAS.find(t => t.id === rule.id) || CATALOGO_TAREAS[0];
    }
  }
  return CATALOGO_TAREAS.find(t => t.id === 55) || CATALOGO_TAREAS[0];
}

function detectTractor(lowerNoAccents, rancho) {
  if (!CATALOGO_TRACTORES.length) return '';

  // Limpia espacios y guiones para que "5415a" coincida con "5415-A"
  const compactText = lowerNoAccents.replace(/[\s-]+/g, '');
  const ranchoKey = rancho.includes('Edén')
    ? 'EDEN'
    : rancho.includes('Principal')
      ? 'MATANUZKA'
      : '';

  let candidatos = CATALOGO_TRACTORES.filter((t) => {
    const idClean = stripAccents(t.id_tractor || '').replace(/[\s-]+/g, '');
    const serieClean = stripAccents(t.serie || '').replace(/[\s-]+/g, '');
    if (idClean && compactText.includes(idClean)) return true;
    if (serieClean && serieClean.length >= 3 && compactText.includes(serieClean)) return true;
    return false;
  });

  if (candidatos.length) {
    const delRancho = ranchoKey
      ? candidatos.find((t) => t.id_rancho_base === ranchoKey)
      : null;
    return (delRancho || candidatos[0]).id_tractor;
  }

  return '';
}

function parseVoiceText(raw) {
  const original = String(raw || '').trim();
  const text = normalizeVoiceText(original);
  const lowerNoAccents = stripAccents(text);
  const matched = detectCatalogTask(lowerNoAccents);

  // 1. Rancho
  let rancho = 'El Edén';
  if (/(queseria|la queseria)/.test(lowerNoAccents)) {
    rancho = 'La Quesería';
  } else if (/(principal|matanuzka|matanusca|matanuska|matanuzca|la principal)/.test(lowerNoAccents)) {
    rancho = 'Matanuzka Principal';
  } else if (/(el eden|eden)/.test(lowerNoAccents)) {
    rancho = 'El Edén';
  }

  // 2. Tractor (autodetección por id_tractor o serie)
  const tractor_id = detectTractor(lowerNoAccents, rancho);

  // 3. Ubicación (evita capturar palabras como "de", "del", "den", "en")
  let ubicacion = '';
  const ubMatch = text.match(/\b(tabla|corral|corrales|lote|potrero|fosa|bodega|silo)\s+(?!de\b|del\b|den\b|en\b|el\b|la\b)([a-z0-9-]+(?:\s*-\s*\d+)?)/i);
  if (ubMatch) {
    const tipo = ubMatch[1].charAt(0).toUpperCase() + ubMatch[1].slice(1).toLowerCase();
    ubicacion = `${tipo} ${ubMatch[2].replace(/\s+/g, '')}`;
  } else if (lowerNoAccents.includes('establo')) {
    ubicacion = 'Establo';
  } else if (lowerNoAccents.includes('composta')) {
    ubicacion = 'Área de composta';
  }

  // 4. Prioridad
  let prioridad = 'Media';
  if (/(urgente|alta|critic|prioritario|inmediato|ahora mismo)/.test(lowerNoAccents)) {
    prioridad = 'Alta';
  } else if (/(baja|tranquilo|cuando se pueda|sin prisa)/.test(lowerNoAccents)) {
    prioridad = 'Baja';
  }

  // 5. Fecha
  let fecha = todayISO();
  if (/pasado manana/.test(lowerNoAccents)) {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    fecha = d.toISOString().split('T')[0];
  } else if (/\bmanana\b/.test(lowerNoAccents) && !/de la manana/.test(lowerNoAccents)) {
    fecha = tomorrowISO();
  } else if (/el domingo|para el domingo/.test(lowerNoAccents)) fecha = nextWeekdayISO(0);
  else if (/el lunes|para el lunes/.test(lowerNoAccents)) fecha = nextWeekdayISO(1);
  else if (/el martes|para el martes/.test(lowerNoAccents)) fecha = nextWeekdayISO(2);
  else if (/el miercoles|para el miercoles/.test(lowerNoAccents)) fecha = nextWeekdayISO(3);
  else if (/el jueves|para el jueves/.test(lowerNoAccents)) fecha = nextWeekdayISO(4);
  else if (/el viernes|para el viernes/.test(lowerNoAccents)) fecha = nextWeekdayISO(5);
  else if (/el sabado|para el sabado/.test(lowerNoAccents)) fecha = nextWeekdayISO(6);

  // 6. Hora
  let hora = '06:00';
  const timeMatch = lowerNoAccents.match(/\b(?:a las|a la|hora)\s+(\d{1,2})(?::(\d{2}))?\s*(?:de la (manana|tarde|noche)|am|pm|hrs|horas)?/i);
  if (timeMatch) {
    let h = parseInt(timeMatch[1], 10);
    const m = timeMatch[2] || '00';
    const periodo = (timeMatch[3] || '').toLowerCase();
    const fullMatch = timeMatch[0].toLowerCase();

    if ((periodo === 'tarde' || periodo === 'noche' || fullMatch.includes('pm')) && h < 12) {
      h += 12;
    } else if ((periodo === 'manana' || fullMatch.includes('am')) && h === 12) {
      h = 0;
    }

    if (h >= 0 && h <= 23 && parseInt(m, 10) >= 0 && parseInt(m, 10) <= 59) {
      hora = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
  }

  // 7. Responsable (en cualquier posición de la frase)
  let responsable = 'Sin asignar';
  const respMatch = text.match(/\b(?:con|para|por|a cargo de|encargado)\s+([A-ZÁÉÍÓÚÑa-záéíóúñ]{2,})/i);
  if (respMatch && !/^(el|la|los|las|tractor|urgente|alta|media|baja|hoy|manana)$/i.test(stripAccents(respMatch[1]))) {
    const clean = respMatch[1];
    responsable = clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
  } else {
    const excluidas = /^(tabla|corral|corrales|lote|potrero|fosa|bodega|silo|tractor|eden|matanuzka|matanusca|matanuska|matanuzca|queseria|establo|campo|alimentacion|ordena|composta|traslados|principal|alta|media|baja|urgente|hoy|manana|pasado|lunes|martes|miercoles|jueves|viernes|sabado|domingo|alfalfa|maiz|avena|estiercol|pacas|cebada|ganado|pastura|camas|riego|varios|pichonear|rastrear|fumigar|cortar|sembrar|moler|peinar|tirar|subir|pisar|vaciar|juntar|trasladar|nivelar|recoger|desbarar|podar|rellenar|tepetate)$/i;
    const palabras = text.split(/\s+/);
    for (let i = 1; i < palabras.length; i++) {
      const limpia = palabras[i].replace(/[^A-ZÁÉÍÓÚÑa-záéíóúñ]/g, '');
      const sinAc = stripAccents(limpia);
      if (/^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{2,}$/.test(limpia) && !excluidas.test(sinAc)) {
        responsable = limpia;
        break;
      }
    }
  }

  return {
    tarea_id: matched.id,
    area: matched.area,
    rancho,
    tractor_id,
    ubicacion,
    responsable,
    prioridad,
    fecha,
    hora,
    notas: original
  };
}

function openPreview(parsed) {
  document.getElementById('pCatalogo').value = parsed.tarea_id;
  document.getElementById('pArea').value = parsed.area;
  document.getElementById('pRancho').value = parsed.rancho;
  if (document.getElementById('pTractor')) {
    document.getElementById('pTractor').value = parsed.tractor_id || '';
  }
  document.getElementById('pUbicacion').value = parsed.ubicacion;
  document.getElementById('pResponsable').value = parsed.responsable;
  document.getElementById('pPrioridad').value = parsed.prioridad;
  document.getElementById('pFecha').value = parsed.fecha;
  document.getElementById('pHora').value = parsed.hora;
  document.getElementById('pNotas').value = parsed.notas;
  document.getElementById('previewModal').classList.remove('hidden');
  const card = document.querySelector('#previewModal .modal-card');
  if (card) card.scrollTop = 0;
}

const closeModal = () => document.getElementById('previewModal').classList.add('hidden');
document.getElementById('closeModal').onclick = closeModal;
document.getElementById('cancelPreview').onclick = closeModal;

document.getElementById('previewForm').addEventListener('submit', async e => {
  e.preventDefault();
  const cat = CATALOGO_TAREAS.find(t => t.id === Number(document.getElementById('pCatalogo').value));
  const ok = await guardarEnSupabase({
    tarea_id: cat.id,
    tarea: cat.tarea,
    area: cat.area,
    rancho: document.getElementById('pRancho').value,
    tractor_id: document.getElementById('pTractor')?.value || null,
    ubicacion: document.getElementById('pUbicacion').value || 'Por definir',
    responsable: document.getElementById('pResponsable').value || 'Sin asignar',
    prioridad: document.getElementById('pPrioridad').value,
    fecha: document.getElementById('pFecha').value,
    hora: document.getElementById('pHora').value || '06:00',
    notas: document.getElementById('pNotas').value
  });
  if (ok) closeModal();
});

// Reconocimiento de voz Web Speech API (es-MX)
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
const btnMic = document.getElementById('btnMic');
const micStatus = document.getElementById('micStatus');
const micTranscript = document.getElementById('micTranscript');

if (SpeechRec) {
  const recognition = new SpeechRec();
  recognition.lang = 'es-MX';
  recognition.interimResults = false;

  btnMic.addEventListener('click', () => {
    try {
      recognition.start();
      btnMic.classList.add('listening');
      micStatus.textContent = 'Escuchando... habla ahora';
    } catch {
      recognition.stop();
    }
  });

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    micTranscript.textContent = `"${transcript}"`;
    openPreview(parseVoiceText(transcript));
  };

  recognition.onend = () => {
    btnMic.classList.remove('listening');
    micStatus.textContent = 'Toca el micrófono para dictar una actividad';
  };

  recognition.onerror = (e) => {
    btnMic.classList.remove('listening');
    micStatus.textContent = `No se pudo escuchar (${e.error}). Usa los botones de prueba o Chrome.`;
  };
} else {
  btnMic.addEventListener('click', () => {
    alert('Tu navegador no soporta reconocimiento de voz nativo. Usa Google Chrome o los botones de prueba rápida.');
  });
}

// Botones de simulación rápida
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    const text = chip.dataset.sim;
    micTranscript.textContent = `"${text}"`;
    openPreview(parseVoiceText(text));
  });
});

// Formulario manual
document.getElementById('mFecha').value = todayISO();
document.getElementById('manualForm').addEventListener('submit', async e => {
  e.preventDefault();
  const cat = CATALOGO_TAREAS.find(t => t.id === Number(document.getElementById('mCatalogo').value));
  const ok = await guardarEnSupabase({
    tarea_id: cat.id,
    tarea: cat.tarea,
    area: cat.area,
    rancho: document.getElementById('mRancho').value,
    tractor_id: document.getElementById('mTractor')?.value || null,
    ubicacion: document.getElementById('mUbicacion').value || 'Por definir',
    responsable: document.getElementById('mResponsable').value || 'Sin asignar',
    prioridad: document.getElementById('mPrioridad').value,
    fecha: document.getElementById('mFecha').value,
    hora: document.getElementById('mHora').value || '06:00',
    notas: document.getElementById('mNotas').value
  });
  if (ok) {
    e.target.reset();
    document.getElementById('mFecha').value = todayISO();
    document.getElementById('mArea').value = CATALOGO_TAREAS[0].area;
    document.querySelector('.nav-btn[data-view="lista"]').click();
  }
});

// Filtros
['filterSearch', 'filterRancho', 'filterArea', 'filterPrioridad'].forEach(id => {
  document.getElementById(id).addEventListener('input', renderList);
});

async function cycleStatus(id) {
  const order = ['Pendiente', 'En proceso', 'Completada'];
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  const nextStatus = order[(order.indexOf(t.estado) + 1) % order.length];
  t.estado = nextStatus;
  saveTasks();
  renderAll();
  await actualizarEstadoSupabase(id, nextStatus);
}

async function deleteTask(id) {
  if (!confirm('¿Eliminar esta actividad?')) return;
  tasks = tasks.filter(x => x.id !== id);
  saveTasks();
  renderAll();
  await eliminarEnSupabase(id);
}

function renderTaskCard(t) {
  const div = document.createElement('div');
  div.className = `task-card ${t.estado === 'Completada' ? 'done' : ''}`;
  const tractorObj = t.tractor_id
    ? CATALOGO_TRACTORES.find(tr => tr.id_tractor === t.tractor_id)
    : null;
  const tractorLabel = tractorObj
    ? `${tractorObj.id_tractor} · ${tractorObj.modelo}`
    : t.tractor_id;

  div.innerHTML = `
    <div>
      <h4>#${t.tarea_id} · ${t.tarea}</h4>
      <div class="task-meta">
        <span class="badge badge-${t.prioridad}">${t.prioridad}</span>
        <span class="badge badge-cat">${t.area}</span>
        ${t.tractor_id ? `<span class="badge badge-cat">🚜 ${tractorLabel}</span>` : ''}
        <span>📍 ${t.ubicacion}</span>
        <span>📅 ${t.fecha} · ${t.hora}</span>
        ${t.responsable && t.responsable !== 'Por asignar' ? `<span>👤 ${t.responsable}</span>` : ''}
        ${t.notas ? `<span>📝 ${t.notas}</span>` : ''}
      </div>
    </div>
    <div class="task-actions">
      <button class="status-btn ${t.estado}" onclick="cycleStatus('${t.id}')">${t.estado}</button>
      <button class="btn-icon" title="Eliminar" onclick="deleteTask('${t.id}')">🗑️</button>
    </div>
  `;
  return div;
}

function renderStats() {
  const total = tasks.length;
  const pend = tasks.filter(t => t.estado === 'Pendiente').length;
  const proc = tasks.filter(t => t.estado === 'En proceso').length;
  const done = tasks.filter(t => t.estado === 'Completada').length;
  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card"><span>Total</span><strong>${total}</strong></div>
    <div class="stat-card"><span>Pendientes</span><strong>${pend}</strong></div>
    <div class="stat-card"><span>En proceso</span><strong>${proc}</strong></div>
    <div class="stat-card"><span>Completadas</span><strong>${done}</strong></div>
  `;
}

function renderList() {
  const q = document.getElementById('filterSearch').value.toLowerCase();
  const r = document.getElementById('filterRancho').value.toLowerCase();
  const a = document.getElementById('filterArea').value;
  const p = document.getElementById('filterPrioridad').value;

  const filtered = tasks.filter(t =>
    (!q || `${t.tarea_id} ${t.tarea} ${t.area} ${t.tractor_id || ''} ${t.ubicacion} ${t.responsable || ''} ${t.notas}`.toLowerCase().includes(q)) &&
    (!r || `${t.rancho} ${t.ubicacion}`.toLowerCase().includes(r)) &&
    (!a || t.area === a) &&
    (!p || t.prioridad === p)
  );

  const container = document.getElementById('tasksList');
  container.innerHTML = '';
  if (!filtered.length) {
    container.innerHTML = '<p class="subtitle">No hay actividades con esos filtros.</p>';
    return;
  }
  filtered.forEach(t => container.appendChild(renderTaskCard(t)));
}

// Calendario
function renderCalendar() {
  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  const monthNames = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  document.getElementById('calendarMonthLabel').textContent = `${monthNames[month]} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const grid = document.getElementById('calendarGrid');
  grid.innerHTML = '';

  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement('div');
    empty.className = 'cal-day empty';
    grid.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayTasks = tasks.filter(t => t.fecha === iso);
    const cell = document.createElement('div');
    cell.className = `cal-day ${iso === selectedDate ? 'selected' : ''}`;
    cell.innerHTML = `
      <div class="cal-day-num">${d}</div>
      <div class="cal-dot-wrap">
        ${dayTasks.map(t => `<span class="cal-dot ${t.estado === 'Completada' ? 'done' : ''}"></span>`).join('')}
      </div>
    `;
    cell.onclick = () => { selectedDate = iso; renderCalendar(); };
    grid.appendChild(cell);
  }

  const panel = document.getElementById('calendarDayTasks');
  const selTasks = tasks.filter(t => t.fecha === selectedDate);
  panel.innerHTML = `<h4>Actividades del ${selectedDate} (${selTasks.length})</h4>`;
  selTasks.forEach(t => panel.appendChild(renderTaskCard(t)));
}

document.getElementById('prevMonth').onclick = () => { calDate.setMonth(calDate.getMonth() - 1); renderCalendar(); };
document.getElementById('nextMonth').onclick = () => { calDate.setMonth(calDate.getMonth() + 1); renderCalendar(); };

// Exportar CSV UTF-8 para Excel
function exportCsv() {
  const headers = ['ID Tarea','Tarea','Área','Tractor','Responsable','Ubicación','Prioridad','Fecha','Hora','Estado','Notas'];
  const rows = tasks.map(t => [t.tarea_id, t.tarea, t.area, t.tractor_id || '', t.responsable || '', t.ubicacion, t.prioridad, t.fecha, t.hora, t.estado, t.notas || '']
    .map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `matanuzka_actividades_${todayISO()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

document.getElementById('btnExportCsv').onclick = exportCsv;
document.getElementById('btnExportCsvMobile').onclick = exportCsv;

function renderAll() {
  renderStats();
  renderList();
  renderCalendar();
}

renderAll();
cargarDesdeSupabase();

// Registro del Service Worker para PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then(() => console.log('Matanuzka PWA lista'))
      .catch((err) => console.error('Error al registrar SW:', err));
  });
}