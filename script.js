let imagenActual = null;

const apiKey = 'XIlbkVxunizeduAsDMXRetcJyYiad9pvvcqeFthJ';
const baseUrl = 'https://api.nasa.gov/planetary/apod';

// Elementos del DOM en español
const selectorFecha = document.getElementById('selectorFecha');
const mensajeCargando = document.getElementById('mensajeCargando');
const mensajeError = document.getElementById('mensajeError');
const contenidoApod = document.getElementById('contenidoApod');
const tituloApod = document.getElementById('tituloApod');
const fechaApod = document.getElementById('fechaApod');
const imagenApod = document.getElementById('imagenApod');
const videoApod = document.getElementById('videoApod');
const explicacionApod = document.getElementById('explicacionApod');
const listaFavoritos = document.getElementById('listaFavoritos');

// Fecha de hoy en formato local
function obtenerFechaHoy() {
    const hoy = new Date();
    hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset());
    return hoy.toISOString().split('T')[0];
}

// Configurar video de fondo
function configurarVideoFondo() {
    const video = document.querySelector('.video-background');

    // Lista de videos del espacio gratuitos (como estudiante, busqué opciones gratuitas)
    const videosEspacio = [
        'https://cdn.pixabay.com/video/2016/05/12/3611-165005717_large.mp4', // Estrellas
        'https://cdn.pixabay.com/video/2019/07/31/25745-352567745_large.mp4', // Galaxia
        'https://cdn.pixabay.com/video/2020/04/21/38643-413490302_large.mp4'  // Nebulosa
    ];

    // Seleccionar video aleatorio
    const videoAleatorio = videosEspacio[Math.floor(Math.random() * videosEspacio.length)];
    video.src = videoAleatorio;

    // Manejar errores de carga del video
    video.addEventListener('error', function () {
        console.log('⚠️ Error cargando video, usando gradiente de respaldo');
        video.style.display = 'none';
    });

    console.log('🎬 Video de fondo configurado:', videoAleatorio);
}

// Configurar selector de fecha
function configurarSelectorFecha() {
    const hoy = obtenerFechaHoy();
    selectorFecha.max = hoy;
    selectorFecha.value = hoy;
}

// Mostrar cargando
function mostrarCargando() {
    mensajeCargando.style.display = 'block';
    mensajeError.style.display = 'none';
    contenidoApod.style.display = 'none';
}

// Mostrar error
function mostrarError(mensaje) {
    mensajeCargando.style.display = 'none';
    mensajeError.style.display = 'block';
    mensajeError.textContent = mensaje;
    contenidoApod.style.display = 'none';
}

// Mostrar APOD
function mostrarApod(data) {
    mensajeCargando.style.display = 'none';
    mensajeError.style.display = 'none';
    contenidoApod.style.display = 'block';

    imagenActual = data;

    tituloApod.textContent = data.title;
    fechaApod.textContent = `📅 ${formatearFecha(data.date)}`;
    explicacionApod.textContent = data.explanation;

    if (data.media_type === 'image') {
        imagenApod.src = data.url;
        imagenApod.style.display = 'block';
        videoApod.style.display = 'none';
    } else if (data.media_type === 'video') {
        videoApod.src = data.url;
        videoApod.style.display = 'block';
        imagenApod.style.display = 'none';
    }
}

// Formatear fecha bonita
function formatearFecha(fechaString) {
    const fecha = new Date(fechaString + 'T00:00:00');
    return fecha.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC'
    });
}

// Obtener APOD
async function obtenerApod(fecha = '') {
    mostrarCargando();

    try {
        let url = `${baseUrl}?api_key=${apiKey}`;
        if (fecha) url += `&date=${fecha}`;

        const response = await fetch(url);
        if (!response.ok) throw new Error(`Error API: ${response.status}`);

        const data = await response.json();
        mostrarApod(data);

    } catch (error) {
        mostrarError('No se pudo cargar la imagen. Intenta otra fecha.');
    }
}

// Imagen de hoy
function cargarImagenHoy() {
    const hoy = obtenerFechaHoy();
    selectorFecha.value = hoy;
    obtenerApod(hoy);
}

// Buscar por fecha
function buscarImagenPorFecha() {
    const fechaSeleccionada = selectorFecha.value;
    const hoy = obtenerFechaHoy();

    if (!fechaSeleccionada) return mostrarError('Selecciona una fecha.');
    if (fechaSeleccionada > hoy) return mostrarError('No puedes elegir una fecha futura.');

    obtenerApod(fechaSeleccionada);
}

// Favoritos
function obtenerFavoritos() {
    const guardados = localStorage.getItem('nasaApodFavoritos');
    return guardados ? JSON.parse(guardados) : [];
}

function guardarFavoritos(favoritos) {
    localStorage.setItem('nasaApodFavoritos', JSON.stringify(favoritos));
}

function guardarEnFavoritos() {
    if (!imagenActual) return mostrarError('No hay imagen actual para guardar.');

    const favoritos = obtenerFavoritos();
    if (favoritos.some(fav => fav.date === imagenActual.date)) {
        return alert('Esta imagen ya está en tus favoritos.');
    }

    favoritos.unshift({
        date: imagenActual.date,
        title: imagenActual.title,
        url: imagenActual.url,
        explanation: imagenActual.explanation,
        media_type: imagenActual.media_type
    });

    if (favoritos.length > 10) favoritos.pop();

    guardarFavoritos(favoritos);
    mostrarFavoritos();
    alert('¡Imagen guardada en favoritos!');
}

function mostrarFavoritos() {
    const favoritos = obtenerFavoritos();

    if (favoritos.length === 0) {
        listaFavoritos.innerHTML = `
            <div class="sinFavoritos">
                Aún no tienes favoritos. <br>
                ¡Explora y guarda las imágenes que más te gusten!
            </div>`;
        return;
    }

    listaFavoritos.innerHTML = favoritos.map(fav => `
        <div class="itemFavorito" onclick="cargarFavorito('${fav.date}')">
            <div class="fechaFavorito">${formatearFecha(fav.date)}</div>
            <div class="tituloFavorito">${fav.title}</div>
        </div>
    `).join('');
}

function cargarFavorito(fecha) {
    selectorFecha.value = fecha;
    obtenerApod(fecha);
}

// Inicializar
function inicializarApp() {
    configurarVideoFondo();
    configurarSelectorFecha();
    mostrarFavoritos();
    cargarImagenHoy();
}

selectorFecha.addEventListener('keypress', e => {
    if (e.key === 'Enter') buscarImagenPorFecha();
});

window.addEventListener('load', inicializarApp);
