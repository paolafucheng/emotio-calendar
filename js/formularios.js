/* EMOTIO - js/formularios.js*/


/* Mensajes de feedback */
// tipo: 'ok' (verde) o 'error' (rojo)
function mostrarMensaje(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.classList.remove('is-ok', 'is-error');
  elemento.classList.add(tipo === 'ok' ? 'is-ok' : 'is-error');
}


/* Contacto */
function iniciarContacto() {
  const formulario = document.querySelector('#contact-form');
  if (!formulario) return;

  const mensaje = document.querySelector('#contact-message');

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const nombre = new FormData(formulario).get('name').trim();

    mostrarMensaje(mensaje, `¡Gracias, ${nombre}! Hemos recibido tu mensaje.`, 'ok');
    formulario.reset();
  });
}


/* Acceso: registro + inicio de sesión */
function actualizarPanelAcceso() {
  const tarjetaFormulario = document.querySelector('#auth-card');
  const panel = document.querySelector('#session-panel');
  const texto = document.querySelector('#session-text');
  const usuario = obtenerUsuarioActivo();

  tarjetaFormulario.hidden = usuario !== null;
  panel.hidden = usuario === null;
  if (usuario) texto.textContent = `Has entrado como ${usuario}. ¡Te damos la bienvenida a Emotio!`;
}

function iniciarAcceso() {
  const formulario = document.querySelector('#auth-form');
  if (!formulario) return;

  const mensaje = document.querySelector('#auth-message');
  actualizarPanelAcceso();

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const datos = new FormData(formulario);
    const usuario = datos.get('username').trim();
    const contrasena = datos.get('password');

    const usuarios = leerGuardado(CLAVE_USUARIOS, []);

    const existente = usuarios.find(
      (u) => u.usuario.toLowerCase() === usuario.toLowerCase()
    );

    let textoExito;

    if (!existente) {
      // CASO 1: el usuario no existe → REGISTRO
      usuarios.push({ usuario, contrasena });
      guardar(CLAVE_USUARIOS, usuarios);
      guardar(CLAVE_SESION, usuario);
      textoExito = `¡Cuenta creada! Bienvenid@ a Emotio, ${usuario}.`;

    } else if (existente.contrasena === contrasena) {
      // CASO 2: existe y la contraseña coincide → INICIO DE SESIÓN
      guardar(CLAVE_SESION, existente.usuario);
      textoExito = `Sesión iniciada. ¡Qué bien verte de nuevo, ${existente.usuario}!`;

    } else {
      // CASO 3: existe pero la contraseña no coincide → ERROR
      mostrarMensaje(mensaje, 'La contraseña no es correcta.', 'error');
      return;   // salimos sin iniciar sesión
    }

    formulario.reset();
    actualizarIconoSesion();
    actualizarPanelAcceso();
    document.querySelector('#session-text').textContent = textoExito;
  });

  // Botón "Cerrar sesión" del panel
  document.querySelector('#logout-btn').addEventListener('click', () => {
    cerrarSesion();
    mostrarMensaje(mensaje, 'Has cerrado sesión.', 'ok');
    actualizarPanelAcceso();
  });
}

iniciarContacto();
iniciarAcceso();