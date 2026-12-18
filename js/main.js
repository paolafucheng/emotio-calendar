/* EMOTIO - js/main.js */

/* Claves de localStorage (todas en un sitio) */
const CLAVE_TEMA = 'emotio_tema';          // 'light' o 'dark'
const CLAVE_USUARIOS = 'emotio_usuarios';  // lista de usuarios registrados
const CLAVE_SESION = 'emotio_sesion';      // nombre del usuario con sesión iniciada


/* Utilidades para localStorage */
function leerGuardado(clave, valorPorDefecto) {
  try {
    const texto = localStorage.getItem(clave);
    return texto === null ? valorPorDefecto : JSON.parse(texto);
  } catch (error) {
    console.error(`No se pudo leer "${clave}":`, error);
    return valorPorDefecto;
  }
}

function guardar(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch (error) {
    console.error(`No se pudo guardar "${clave}":`, error);
  }
}


/* Menú hamburguesa */
function iniciarMenu() {
  const boton = document.querySelector('#menu-toggle');
  const menu = document.querySelector('#menu');
  if (!boton || !menu) return;

  boton.addEventListener('click', () => {
    const abierto = menu.classList.toggle('is-open');

    boton.setAttribute('aria-expanded', abierto);
    boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    boton.textContent = abierto ? '✕' : '☰';
  });
}


/* Modo oscuro / claro */
function aplicarTema(tema) {
  document.documentElement.setAttribute('data-theme', tema);

  const boton = document.querySelector('#theme-toggle');
  if (boton) {
    boton.textContent = tema === 'dark' ? '☀️' : '🌙';
    boton.setAttribute('aria-label',
      tema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
  }
}

function iniciarTema() {
  const guardado = leerGuardado(CLAVE_TEMA, null);
  const sistemaOscuro = window.matchMedia('(prefers-color-scheme: dark)').matches;
  aplicarTema(guardado || (sistemaOscuro ? 'dark' : 'light'));

  const boton = document.querySelector('#theme-toggle');
  if (!boton) return;

  boton.addEventListener('click', () => {
    const actual = document.documentElement.getAttribute('data-theme');
    const nuevo = actual === 'dark' ? 'light' : 'dark';
    aplicarTema(nuevo);
    guardar(CLAVE_TEMA, nuevo);   // así se recuerda al recargar o cambiar de página
  });
}


/* Sesión */
function obtenerUsuarioActivo() {
  return leerGuardado(CLAVE_SESION, null);
}

function cerrarSesion() {
  localStorage.removeItem(CLAVE_SESION);
  actualizarIconoSesion();
}

function actualizarIconoSesion() {
  const enlace = document.querySelector('.header-actions a[href="registro.html"]');
  if (!enlace) return;

  const usuario = obtenerUsuarioActivo();
  const texto = usuario ? `Sesión iniciada como ${usuario}` : 'Registrarse o iniciar sesión';
  enlace.setAttribute('aria-label', texto);
  enlace.title = texto;   // tooltip al pasar el ratón
}


/* Arranque */
iniciarMenu();
iniciarTema();
actualizarIconoSesion();