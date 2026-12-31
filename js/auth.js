const AUTH_KEY = 'matanuzka_auth_session';

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null');
  } catch {
    return null;
  }
}

function saveSession(session) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(session));
}

function clearSession() {
  localStorage.removeItem(AUTH_KEY);
}

function applyAdminSession(session) {
  const overlay = document.getElementById('loginOverlay');
  const shell = document.querySelector('.app-shell');
  const label = document.getElementById('currentUserLabel');

  if (overlay) overlay.classList.add('hidden');
  if (shell) shell.classList.remove('locked');
  if (label) label.textContent = `${session.nombre} · ${session.rol || 'Admin'}`;

  if (typeof window.cargarDesdeSupabase === 'function') {
    window.cargarDesdeSupabase();
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const usuarioInput = document.getElementById('loginUsuario')?.value.trim();
  const pinInput = document.getElementById('loginPin')?.value.trim();
  const errorEl = document.getElementById('loginError');
  const btn = document.getElementById('loginSubmitBtn');

  if (errorEl) errorEl.textContent = '';
  if (!usuarioInput || !pinInput) {
    if (errorEl) errorEl.textContent = 'Ingresa tu usuario y PIN.';
    return;
  }

  if (btn) btn.disabled = true;

  try {
    // 1. Buscar en usuarios_roles (Administrativos)
    const { data: adminData, error: adminErr } = await window.supabaseClient
      .from('usuarios_roles')
      .select('id_usuario, nombre, rol, pin')
      .or(`id_usuario.ilike.${usuarioInput},nombre.ilike.${usuarioInput}`)
      .eq('pin', pinInput)
      .limit(1);

    if (!adminErr && adminData && adminData.length) {
      const u = adminData[0];
      const session = {
        tipo: 'admin',
        id: u.id_usuario,
        nombre: u.nombre,
        rol: u.rol
      };
      saveSession(session);
      applyAdminSession(session);
      return;
    }

    // 2. Si no es admin, buscar en empleados (Operadores de campo)
    const { data: empData, error: empErr } = await window.supabaseClient
      .from('empleados')
      .select('id, nombre, usuario, puesto, rancho_base, activo')
      .or(`usuario.ilike.${usuarioInput},nombre.ilike.${usuarioInput}`)
      .eq('pin', pinInput)
      .eq('activo', true)
      .limit(1);

    if (!empErr && empData && empData.length) {
      const emp = empData[0];
      const session = {
        tipo: 'empleado',
        id: emp.id,
        nombre: emp.nombre,
        usuario: emp.usuario,
        puesto: emp.puesto,
        rancho_base: emp.rancho_base
      };
      saveSession(session);
      window.location.href = 'operador.html';
      return;
    }

    if (errorEl) errorEl.textContent = 'Usuario o PIN incorrecto.';
  } catch (err) {
    console.error('Error en login:', err);
    if (errorEl) errorEl.textContent = 'Error al verificar sesión: ' + err.message;
  } finally {
    if (btn) btn.disabled = false;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const btnLogout = document.getElementById('btnLogout');

  if (loginForm) loginForm.addEventListener('submit', handleLogin);
  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      clearSession();
      window.location.reload();
    });
  }

  const session = getSession();
  if (session) {
    if (session.tipo === 'empleado') {
      window.location.href = 'operador.html';
    } else if (session.tipo === 'admin') {
      applyAdminSession(session);
    }
  }
});