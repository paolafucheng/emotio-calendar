/* EMOTIO - js/api.js */

// El código de idioma del español es "es" (con "sp" da error 404).
const URL_FRASES = 'https://cdn.jsdelivr.net/gh/GomezMig03/MotivationalAPI/es.json';

/* Mostrar la frase en el popup */
async function mostrarFrasePopup() {
  const popup = document.querySelector('#quote-popup');
  const texto = document.querySelector('#quote-text');
  if (!popup || !texto) return;

  // ESTADO DE CARGA: se ve mientras esperamos la respuesta
  popup.hidden = false;
  texto.textContent = 'Cargando una frase para ti…';

  try {
    // Pedimos los datos. "await" espera a que llegue la respuesta.
    const respuesta = await fetch(URL_FRASES);

    // fetch NO da error con un 404 o un 500: hay que comprobarlo nosotros.
    //    Si algo va mal, lanzamos un error y saltamos al catch.
    if (!respuesta.ok) {
      throw new Error(`El servidor respondió con el código ${respuesta.status}`);
    }

    // Convertimos la respuesta (texto JSON) en datos de JavaScript.
    const datos = await respuesta.json();

    // Elegimos una frase al azar.
    const frase = elegirFrase(datos);

    // La mostramos. textContent evita que se interprete como HTML.
    texto.textContent = frase.autor ? `“${frase.texto}” — ${frase.autor}` : `“${frase.texto}”`;

  } catch (error) {
    // ESTADO DE ERROR: falla la red, la API no responde o el formato no es el esperado.
    console.error('Error al cargar la frase:', error);
    texto.textContent = 'No hemos podido cargar una frase ahora mismo, pero tu registro está guardado 💗';
  }
}


/* Elegir una frase de los datos recibidos */
function elegirFrase(datos) {
  if (!Array.isArray(datos) || datos.length === 0) {
    throw new Error('La API no ha devuelto una lista de frases');
  }

  // Quitamos las frases religiosas: Emotio es para todo el mundo.
  // !f.religion es true cuando el campo vale 0, false o no existe.
  const validas = datos.filter((f) => f.phrase && !f.religion);
  if (validas.length === 0) {
    throw new Error('No hay frases disponibles');
  }

  // Math.random() da un número entre 0 y 1; lo convertimos en una posición del array.
  const elegida = validas[Math.floor(Math.random() * validas.length)];
  return { texto: elegida.phrase, autor: elegida.author };
}

/* Cerrar el popup */
function iniciarPopupFrases() {
  const popup = document.querySelector('#quote-popup');
  const cerrar = document.querySelector('#quote-close');
  if (!popup || !cerrar) return;

  cerrar.addEventListener('click', () => {
    popup.hidden = true;
  });
}

iniciarPopupFrases();