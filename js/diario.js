/* EMOTIO - js/diario.js */


/* Datos */
const EMOCIONES = {
  alegria:   { nombre: 'Alegría',   emoji: '😊' },
  calma:     { nombre: 'Calma',     emoji: '😌' },
  gratitud:  { nombre: 'Gratitud',  emoji: '🥰' },
  tristeza:  { nombre: 'Tristeza',  emoji: '😢' },
  enfado:    { nombre: 'Enfado',    emoji: '😠' },
  miedo:     { nombre: 'Miedo',     emoji: '😨' },
  ansiedad:  { nombre: 'Ansiedad',  emoji: '😰' },
  cansancio: { nombre: 'Cansancio', emoji: '😴' }
};

// Lista con todos los registros de la persona (se rellena al arrancar)
let registros = [];


/* Funciones auxiliares */
function claveRegistros() {
  const usuario = obtenerUsuarioActivo() || 'invitado';
  return `emotio_registros_${usuario}`;
}

function fechaDeHoy() {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');   // los meses empiezan en 0
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

// '2026-12-01' → '1 dic 2026'
function formatearFecha(fechaISO) {
  // Añado la hora para que JavaScript no la interprete en UTC
  const fecha = new Date(`${fechaISO}T00:00:00`);
  return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Para buscar sin importar mayúsculas ni tildes: "Alegría" = "alegria".
function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')                  // separa la letra de su tilde
    .replace(/[\u0300-\u036f]/g, '');  // elimina las tildes
}

// Más reciente primero. Las fechas AAAA-MM-DD se pueden comparar como texto.
function ordenarRegistros() {
  registros.sort((a, b) => {
    if (a.fecha !== b.fecha) return b.fecha.localeCompare(a.fecha);
    return b.id - a.id;   // mismo día: el último que creaste va primero
  });
}


/* Pintar el diario (DOM) */

// Crea un párrafo del tipo "Logros: me he duchado..."
function crearParrafo(etiqueta, texto) {
  const parrafo = document.createElement('p');
  const negrita = document.createElement('strong');
  negrita.textContent = etiqueta;
  parrafo.append(negrita, texto);
  return parrafo;
}

// Construye UNA tarjeta (<li>) a partir de un registro
function crearTarjeta(registro) {
  const emocion = EMOCIONES[registro.emocion];

  const tarjeta = document.createElement('li');
  tarjeta.className = 'entry-card';

  const emoji = document.createElement('span');
  emoji.className = 'entry-emoji';
  emoji.setAttribute('aria-hidden', 'true');
  emoji.textContent = emocion.emoji;

  const titulo = document.createElement('h3');
  titulo.textContent = registro.titulo || 'Sin título';

  const datos = document.createElement('p');
  const hora = document.createElement('time');
  hora.dateTime = registro.fecha;
  hora.textContent = formatearFecha(registro.fecha);
  datos.append(hora, ` · ${emocion.nombre}`);

  tarjeta.append(emoji, titulo, datos);

  // Si hay logros o agradecimientos, los metemos en un desplegable
  if (registro.logros || registro.agradecimientos) {
    const detalle = document.createElement('details');
    const resumen = document.createElement('summary');
    resumen.textContent = 'Ver más';
    detalle.append(resumen);
    if (registro.logros) detalle.append(crearParrafo('Logros: ', registro.logros));
    if (registro.agradecimientos) detalle.append(crearParrafo('Agradezco: ', registro.agradecimientos));
    tarjeta.append(detalle);
  }

  return tarjeta;
}

// Dibuja la lista aplicando lo que haya escrito en el buscador y el filtro.
function pintarRegistros() {
  const lista = document.querySelector('#entry-list');
  const mensajeVacio = document.querySelector('#empty-message');
  const textoBuscado = normalizar(document.querySelector('#search').value.trim());
  const emocionElegida = document.querySelector('#filter-emotion').value;

  // BUSCADOR Y FILTRO: nos quedamos solo con los registros que cumplen ambas condiciones
  const visibles = registros.filter((registro) => {
    const nombreEmocion = EMOCIONES[registro.emocion].nombre;
    const cumpleFiltro = emocionElegida === '' || registro.emocion === emocionElegida;
    const cumpleBusqueda = textoBuscado === ''
      || normalizar(registro.titulo).includes(textoBuscado)
      || normalizar(nombreEmocion).includes(textoBuscado);
    return cumpleFiltro && cumpleBusqueda;
  });

  // Vaciamos la lista (esto también elimina la tarjeta de ejemplo del HTML)
  // y añadimos una tarjeta por cada registro visible.
  lista.innerHTML = '';
  visibles.forEach((registro) => lista.append(crearTarjeta(registro)));

  // Mensaje cuando no hay nada que mostrar
  mensajeVacio.hidden = visibles.length > 0;
  mensajeVacio.textContent = registros.length === 0
    ? 'Aún no tienes registros. Pulsa + para crear el primero.'
    : 'Ningún registro coincide con tu búsqueda.';
}


/* Formulario y eventos */
function iniciarDiario() {
  const lista = document.querySelector('#entry-list');
  if (!lista) return;

  const dialogo = document.querySelector('#entry-dialog');
  const formulario = document.querySelector('#entry-form');
  const buscador = document.querySelector('#search');
  const filtro = document.querySelector('#filter-emotion');

  // Al cargar la página: leemos lo guardado, ordenamos y pintamos
  registros = leerGuardado(claveRegistros(), []);
  ordenarRegistros();
  pintarRegistros();

  // Botón "+": preparamos el formulario y abrimos la ventana modal
  document.querySelector('#add-entry').addEventListener('click', () => {
    formulario.reset();
    const campoFecha = document.querySelector('#entry-date');
    campoFecha.value = fechaDeHoy();   // por defecto, hoy
    campoFecha.max = fechaDeHoy();     // no se pueden registrar días futuros
    dialogo.showModal();
  });

  document.querySelector('#cancel-entry').addEventListener('click', () => dialogo.close());

  // Guardar un registro nuevo
  formulario.addEventListener('submit', (evento) => {
    // Evita que el navegador recargue la página al enviar el formulario.
    // Este evento solo ocurre si la validación nativa (required...) ha pasado.
    evento.preventDefault();

    const datos = new FormData(formulario);   // lee todos los campos por su "name"
    registros.push({
      id: Date.now(),
      fecha: datos.get('date'),
      titulo: datos.get('title').trim(),
      emocion: datos.get('emotion'),
      logros: datos.get('wins').trim(),
      agradecimientos: datos.get('thanks').trim()
    });

    ordenarRegistros();
    guardar(claveRegistros(), registros);

    // Limpiamos buscador y filtro para que el registro nuevo se vea seguro
    buscador.value = '';
    filtro.value = '';
    pintarRegistros();

    dialogo.close();
    mostrarFrasePopup();   // definida en api.js: frase motivacional
  });

  // En tiempo real: repintamos mientras se escribe o al cambiar la emoción
  buscador.addEventListener('input', pintarRegistros);
  filtro.addEventListener('change', pintarRegistros);
}

iniciarDiario();