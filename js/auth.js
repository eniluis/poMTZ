// js/auth.js
const SESSION_KEY = 'matanuzka_session_v1';

window.getSession = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
};

window.setSession = (user) => {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
};

window.logoutMatanuzka = () => {
  localStorage.removeItem(SESSION_KEY);
  mostrarLogin();
};

function mostrarLogin() {
  document.getElementById('loginOverlay')?.classList.remove('hidden');
  document.querySelector('.app-shell')?.classList.add('locked');
}

function ocultarLogin(user) {
  document.getElementById('loginOverlay')?.classList.add('hidden');
  document.querySelector('.app-shell')?.classList.remove('locked');
  const userLabel = document.getElementById('currentUserLabel');
  if (userLabel && user) {
    userLabel.textContent = `${user.nombre} · ${user.rol}`;
  }
}

async function iniciarSesion(e) {
  e.preventDefault();
  const usuarioInput = document.getElementById('loginUsuario').value.trim();
  const pinInput = document.getElementById('loginPin').value.trim();
  const errorEl = document.getElementById('loginError');
  const btn = document.getElementById('loginSubmitBtn');

  errorEl.textContent = '';
  btn.disabled = true;
  btn.textContent = 'Verificando...';

  try {
    if (!window.supabaseClient) {
      throw new Error('No se encontró la conexión a Supabase.');
    }

    const { data, error } = await window.supabaseClient
      .from('usuarios_roles')
      .select('id_usuario, nombre, pin, rol, id_rancho, activo')
      .eq('pin', pinInput)
      .eq('activo', true)
      .or(`id_usuario.ilike.${usuarioInput},nombre.ilike.${usuarioInput}`)
      .limit(1);

    if (error) throw error;

    if (!data || !data.length) {
      errorEl.textContent = 'Usuario o PIN incorrecto, o usuario inactivo.';
      return;
    }

    const user = {
      id_usuario: data[0].id_usuario,
      nombre: data[0].nombre,
      rol: data[0].rol,
      id_rancho: data[0].id_rancho
    };

    window.setSession(user);
    ocultarLogin(user);
    document.getElementById('loginForm').reset();

    // Si app.js ya está cargado, refresca los datos
    if (typeof window.cargarDesdeSupabase === 'function') {
      window.cargarDesdeSupabase();
    }
  } catch (err) {
    console.error('Error en login:', err);
    errorEl.textContent = 'No se pudo iniciar sesión: ' + err.message;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Entrar';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  if (form) form.addEventListener('submit', iniciarSesion);

  const btnOut = document.getElementById('btnLogout');
  if (btnOut) btnOut.addEventListener('click', window.logoutMatanuzka);

  const session = window.getSession();
  if (session) {
    ocultarLogin(session);
  } else {
    mostrarLogin();
  }
});