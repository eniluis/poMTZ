const STORAGE_KEY = 'matanuzka_catalogo_v1';

// Catálogo oficial de respaldo (se actualiza desde Supabase)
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

let RANCHOS = [];
let TABLAS = [];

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

// Auxiliar para obtener el nombre legible sin importar si la columna se llama nombre o nombre_rancho
const getRanchoNombre = (r) => r?.nombre || r?.nombre_rancho || r?.descripcion || r?.id_rancho || 'Rancho';
const getTablaNombre = (t) => t?.nombre || t?.nombre_tabla || t?.descripcion || t?.id_tabla || 'Tabla';

// ==========================================
// CONEXIÓN Y SINCRONIZACIÓN CON SUPABASE
// ==========================================
function hasSupabase() {
  return Boolean(window.supabaseClient);
}

async function cargarDesdeSupabase() {
  if (!hasSupabase()) {
    console.warn('window.supabaseClient no encontrado. Revisa js/config.js.');
    renderAll();
    return;
  }

  try {
    // 1. Catálogo oficial
    const { data: catData, error: catErr } = await window.supabaseClient
      .from('catalogo_actividades')
      .select('id, tarea, area')
      .eq('activo', true)
      .order('id', { ascending: true });

    if (!catErr && catData?.length) {
      CATALOGO_TAREAS = catData;
      populateCatalogSelect('mCatalogo', 'mArea');
      populateCatalogSelect('pCatalogo', 'pArea');
    }

    // 2. Ranchos reales
    const { data: ranchosData, error: rErr } = await window.supabaseClient
      .from('ranchos')
      .select('*');

    if (!rErr && ranchosData?.length) {
      RANCHOS = ranchosData;
      populateRanchoSelects();
    }

    // 3. Tablas agrícolas reales
    const { data: tablasData, error: tErr } = await window.supabaseClient
      .from('tablas_agricolas')
      .select('*');

    if (!tErr && tablasData?.length) {
      TABLAS = tablasData;
      populateTablaSelect('mTabla', document.getElementById('mRancho')?.value);
      populateTablaSelect('pTabla', document.getElementById('pRancho')?.value);
    }

    // 4. Programación diaria
    const { data: progData, error: progErr } = await window.supabaseClient
      .from('programacion_actividades')
      .select(`
        id,
        actividad_id,
        rancho_id,
        tabla_id,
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

    tasks = (progData || []).map((row) => {
      const ranchoObj = RANCHOS.find(r => r.id_rancho === row.rancho_id);
      const tablaObj = TABLAS.find(t => t.id_tabla === row.tabla_id);
      return {
        id: row.id,
        tarea_id: row.actividad_id,
        tarea: row.catalogo_actividades?.tarea || 'Sin nombre',
        area: row.catalogo_actividades?.area || 'General',
        rancho_id: row.rancho_id || '',
        rancho: ranchoObj ? getRanchoNombre(ranchoObj) : (row.rancho_id || 'Matanuzka'),
        tabla_id: row.tabla_id || '',
        tabla: tablaObj ? getTablaNombre(tablaObj) : '',
        ubicacion: row.ubicacion_texto || (tablaObj ? getTablaNombre(tablaObj) : 'Por definir'),
        prioridad: row.prioridad,
        fecha: row.fecha,
        hora: (row.hora || '06:00').slice(0, 5),
        notas: row.notas || row.texto_dictado || '',
        estado: row.estado
      };
    });

    saveTasks();
    renderAll();
  } catch (err) {
    console.warn('Error al sincronizar con Supabase, usando caché local:', err.message);
    renderAll();
  }
}

async function guardarEnSupabase(nueva) {
  if (!hasSupabase()) {
    tasks.unshift({ ...nueva, id: crypto.randomUUID(), estado: 'Pendiente' });
    saveTasks();
    renderAll();
    return true;
  }

  const payload = {
    actividad_id: Number(nueva.tarea_id),
    rancho_id: nueva.rancho_id || null,
    tabla_id: nueva.tabla_id || null,
    ubicacion_texto: nueva.ubicacion || null,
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
// SELECTORES DINÁMICOS (Catálogo, Ranchos, Tablas)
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

function populateRanchoSelects() {
  const options = RANCHOS.map(
    r => `<option value="${r.id_rancho}">${getRanchoNombre(r)}</option>`
  ).join('');

  const mRancho = document.getElementById('mRancho');
  const pRancho = document.getElementById('pRancho');
  const fRancho = document.getElementById('filterRancho');

  if (mRancho) {
    mRancho.innerHTML = options;
    mRancho.onchange = () => populateTablaSelect('mTabla', mRancho.value);
  }
  if (pRancho) {
    pRancho.innerHTML = options;
    pRancho.onchange = () => populateTablaSelect('pTabla', pRancho.value);
  }
  if (fRancho) {
    fRancho.innerHTML = `<option value="">Todos los ranchos</option>` + options;
  }
}

function populateTablaSelect(selectId, ranchoId) {
  const sel = document.getElementById(selectId);
  if (!sel) return;

  const filtradas = ranchoId
    ? TABLAS.filter(t => !t.id_rancho || t.id_rancho === ranchoId)
    : TABLAS;

  sel.innerHTML =
    `<option value="">— No aplica (Establo / General) —</option>` +
    filtradas.map(t => `<option value="${t.id_tabla}">${getTablaNombre(t)}</option>`).join('');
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

// Detector de tarea oficial por texto dictado
function detectCatalogTask(lower) {
  const rules = [
    { id: 13, keys: ['chorizo', 'formar chorizo'] },
    { id: 48, keys: ['fumigar corrales', 'fumigar corral'] },
    { id: 56, keys: ['fumigar establo'] },
    { id: 9,  keys: ['fumigar', 'fumigación', 'fumigacion'] },
    { id: 15, keys: ['cortar alfalfa', 'corte de alfalfa', 'corte alfalfa'] },
    { id: 16, keys: ['juntar alfalfa'] },
    { id: 17, keys: ['triturar alfalfa', 'ensilar alfalfa'] },
    { id: 18, keys: ['transportar alfalfa'] },
    { id: 19, keys: ['subir y pisar alfalfa', 'pisar alfalfa'] },
    { id: 14, keys: ['ensilar maíz', 'ensilar maiz'] },
    { id: 37, keys: ['triturar maíz', 'triturar maiz'] },
    { id: 21, keys: ['transportar maíz', 'transportar maiz'] },
    { id: 22, keys: ['subir y pisar maíz', 'pisar maíz', 'pisar maiz'] },
    { id: 1,  keys: ['sembrar maíz', 'sembrar maiz', 'siembra de maíz'] },
    { id: 2,  keys: ['avena', 'titrical', 'triticale'] },
    { id: 3,  keys: ['sembrar alfalfa', 'siembra de alfalfa'] },
    { id: 4,  keys: ['cintilla', 'tirar cintilla'] },
    { id: 5,  keys: ['subsuelear', 'subsuelo'] },
    { id: 26, keys: ['rastrear corrales', 'rastrear corral'] },
    { id: 6,  keys: ['rastrear', 'rastreo'] },
    { id: 7,  keys: ['cultivar', 'escardar'] },
    { id: 8,  keys: ['sellar'] },
    { id: 11, keys: ['tirar composta'] },
    { id: 46, keys: ['trasladar composta'] },
    { id: 12, keys: ['compostear', 'composta'] },
    { id: 27, keys: ['juntar estiércol', 'juntar estiercol'] },
    { id: 30, keys: ['trasladar estiércol', 'trasladar estiercol'] },
    { id: 65, keys: ['tirar estiércol', 'tirar estiercol'] },
    { id: 23, keys: ['pasturear'] },
    { id: 29, keys: ['vaciar fosas', 'fosa'] },
    { id: 31, keys: ['pichonear'] },
    { id: 38, keys: ['tirar camas'] },
    { id: 39, keys: ['peinar camas'] },
    { id: 41, keys: ['moler pacas', 'paca'] },
    { id: 60, keys: ['moler cebada', 'cebada'] },
    { id: 44, keys: ['trasladar ganado', 'ganado'] },
    { id: 45, keys: ['trasladar pastura', 'pastura'] },
    { id: 49, keys: ['nivelar', 'tieraa', 'tierra'] },
    { id: 50, keys: ['recoger sobrantes', 'sobrantes'] },
    { id: 51, keys: ['desbarar', 'desvarar'] },
    { id: 52, keys: ['quesería', 'queseria'] },
    { id: 58, keys: ['ordeña', 'ordeñar'] },
    { id: 59, keys: ['podar pasto', 'podar'] },
    { id: 62, keys: ['rellenar agujeros', 'agujeros'] },
    { id: 64, keys: ['riego', 'regar'] },
    { id: 68, keys: ['tepetate'] },
    { id: 55, keys: ['varios'] }
  ];

  for (const rule of rules) {
    if (rule.keys.some(k => lower.includes(k))) {
      return CATALOGO_TAREAS.find(t => t.id === rule.id) || CATALOGO_TAREAS[0];
    }
  }
  return CATALOGO_TAREAS.find(t => t.id === 55) || CATALOGO_TAREAS[0];
}

// Parser inteligente de dictado
function parseVoiceText(raw) {
  const text = raw.trim();
  const lower = text.toLowerCase();
  const matched = detectCatalogTask(lower);

  // Intentar empatar rancho real por nombre
  let rancho_id = RANCHOS[0]?.id_rancho || '';
  const foundRancho = RANCHOS.find(r => lower.includes(getRanchoNombre(r).toLowerCase()));
  if (foundRancho) rancho_id = foundRancho.id_rancho;

  let ubicacion = '';
  const ubMatch = text.match(/(tabla|corral|lote|potrero|fosa)\s+([a-z0-9-]+)/i);
  if (ubMatch) ubicacion = `${ubMatch[1].charAt(0).toUpperCase() + ubMatch[1].slice(1)} ${ubMatch[2]}`;
  else if (lower.includes('establo')) ubicacion = 'Establo';

  let prioridad = 'Media';
  if (/(urgente|alta|crític|critic)/.test(lower)) prioridad = 'Alta';
  else if (/(baja|tranquilo|cuando se pueda)/.test(lower)) prioridad = 'Baja';

  let fecha = todayISO();
  if (lower.includes('mañana')) fecha = tomorrowISO();

  let hora = '06:00';
  const timeMatch = lower.match(/(\d{1,2})(?::(\d{2}))?\s*(?:am|pm|hrs|horas)?/);
  if (lower.includes('a las') && timeMatch) {
    const h = String(Math.min(23, parseInt(timeMatch[1], 10))).padStart(2, '0');
    const m = timeMatch[2] || '00';
    hora = `${h}:${m}`;
  }

  let responsable = 'Sin asignar';
  const respMatch = text.match(/con\s+([A-ZÁÉÍÓÚÑa-záéíóúñ]+)/i);
  if (respMatch) responsable = respMatch[1].charAt(0).toUpperCase() + respMatch[1].slice(1);

  return {
    tarea_id: matched.id,
    area: matched.area,
    rancho_id,
    ubicacion,
    responsable,
    prioridad,
    fecha,
    hora,
    notas: text
  };
}

function openPreview(parsed) {
  document.getElementById('pCatalogo').value = parsed.tarea_id;
  document.getElementById('pArea').value = parsed.area;
  if (parsed.rancho_id && document.getElementById('pRancho')) {
    document.getElementById('pRancho').value = parsed.rancho_id;
    populateTablaSelect('pTabla', parsed.rancho_id);
  }
  document.getElementById('pUbicacion').value = parsed.ubicacion;
  document.getElementById('pResponsable').value = parsed.responsable;
  document.getElementById('pPrioridad').value = parsed.prioridad;
  document.getElementById('pFecha').value = parsed.fecha;
  document.getElementById('pHora').value = parsed.hora;
  document.getElementById('pNotas').value = parsed.notas;
  document.getElementById('previewModal').classList.remove('hidden');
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
    rancho_id: document.getElementById('pRancho').value,
    tabla_id: document.getElementById('pTabla')?.value || '',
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
    rancho_id: document.getElementById('mRancho').value,
    tabla_id: document.getElementById('mTabla')?.value || '',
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
  div.innerHTML = `
    <div>
      <h4>#${t.tarea_id} · ${t.tarea}</h4>
      <div class="task-meta">
        <span class="badge badge-${t.prioridad}">${t.prioridad}</span>
        <span class="badge badge-cat">${t.area}</span>
        <span>📍 ${t.rancho}${t.ubicacion ? ' · ' + t.ubicacion : ''}</span>
        <span>📅 ${t.fecha} · ${t.hora}</span>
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
  const r = document.getElementById('filterRancho').value;
  const a = document.getElementById('filterArea').value;
  const p = document.getElementById('filterPrioridad').value;

  const filtered = tasks.filter(t =>
    (!q || `${t.tarea_id} ${t.tarea} ${t.area} ${t.rancho} ${t.ubicacion} ${t.notas}`.toLowerCase().includes(q)) &&
    (!r || t.rancho_id === r || t.rancho === r) &&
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
  const headers = ['ID Tarea','Tarea','Área','Rancho','Tabla/Ubicación','Prioridad','Fecha','Hora','Estado','Notas'];
  const rows = tasks.map(t => [t.tarea_id, t.tarea, t.area, t.rancho, t.ubicacion, t.prioridad, t.fecha, t.hora, t.estado, t.notas || '']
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