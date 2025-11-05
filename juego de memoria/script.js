// =========================================================
// VARIABLES GLOBALES
// =========================================================
let tableroContenedor = document.getElementById("tablero-contenedor"); 
let tablero = document.getElementById("tablero"); 
let tiempoElem = document.getElementById("tiempo");
let aciertosElem = document.getElementById("aciertos");
let intentosElem = document.getElementById("intentos");
let jugadorElem = document.getElementById("jugador");
let mensajeTituloElem = document.getElementById("mensaje-titulo"); // Nueva referencia

// Variables de estado del juego y contador de rondas
let rondasGanadas = 0; 
let TIEMPO_LIMITE = 90; // 1 minuto y 30 segundos
let tiempo = 0, aciertos = 0, intentos = 0, intervalo;
let bloqueo = false;
let primeraCarta = null, segundaCarta = null;
let tiempoMostrar = 3000;


// =========================================================
// FUNCIONES DE SOPORTE: AUDIO Y TIEMPO
// =========================================================

function playSound(audioId) {
    const audio = document.getElementById(audioId);
    
    if (audio) {
        audio.pause();
        audio.currentTime = 0; 
        audio.play().catch(error => {
            console.warn(`[ADVERTENCIA AUDIO]: La reproducción de ${audioId} fue bloqueada.`, error);
        });
    } else {
        console.error(`[ERROR AUDIO]: Elemento con ID "${audioId}" no encontrado en el HTML.`);
    }
}

function formatTime(segundos) {
    const min = Math.floor(segundos / 60);
    const sec = segundos % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

function actualizarTiempo() {
    tiempoElem.textContent = formatTime(tiempo);

    if (tiempo <= 0) {
        clearInterval(intervalo);
        gameOver(); 
        return; 
    }
    
    tiempo--;
}


// =========================================================
// MANEJADORES DE EVENTOS DE CLIC
// =========================================================
function voltearCartaHandler(event) {
    voltearCarta(event.currentTarget); 
}

function voltearCarta(carta) {
    if (bloqueo || carta.classList.contains("volteada")) return;
    
    carta.classList.add("volteada");

    if (!primeraCarta) {
        primeraCarta = carta;
    } else {
        segundaCarta = carta;
        intentos++;
        intentosElem.textContent = intentos;
        verificarMatch();
    }
}


// =========================================================
// LÓGICA PRINCIPAL DEL JUEGO
// =========================================================

let jugador = prompt("👋 Ingresa tu nombre:");
jugadorElem.textContent = jugador ? jugador : "Anónimo";

const imagenes = {
    facil: ["img1.png", "img2.png", "img3.png", "img4.png"],
    medio: ["img1.png", "img2.png", "img3.png", "img4.png", "img5.png", "img6.png"],
    dificil: ["img1.png", "img2.png", "img3.png", "img4.png", "img5.png", "img6.png", "img7.png", "img8.png"]
};

function generarTablero(nivel) {
    // 1. REEMPLAZO ROBUSTO DEL TABLERO
    const nuevoTablero = document.createElement('div');
    nuevoTablero.id = 'tablero';
    nuevoTablero.classList.add('tablero');
    
    tableroContenedor.innerHTML = '';
    tableroContenedor.appendChild(nuevoTablero);
    tablero = nuevoTablero; 
    
    // 2. Reiniciar estados y contadores
    primeraCarta = null;
    segundaCarta = null;
    bloqueo = false;
    
    aciertos = 0;
    intentos = 0;
    aciertosElem.textContent = 0;
    intentosElem.textContent = 0;
    
    tiempo = TIEMPO_LIMITE; 
    tiempoElem.textContent = formatTime(tiempo);
    
    document.getElementById('mensaje-victoria').classList.add('mensaje-oculto'); 

    // 🛑 RESTABLECER TÍTULO Y COLOR A LA CONFIGURACIÓN DE VICTORIA
    mensajeTituloElem.textContent = "¡Felicidades!";
    mensajeTituloElem.style.color = "#4CAF50"; // Color verde original del CSS
    
    // 3. Iniciar el cronómetro
    clearInterval(intervalo);
    intervalo = setInterval(actualizarTiempo, 1000); 

    let imgs = imagenes[nivel];
    let cartasJuego = [...imgs, ...imgs]; 
    cartasJuego.sort(() => Math.random() - 0.5);

    let columnas = Math.ceil(Math.sqrt(cartasJuego.length));
    tablero.style.gridTemplateColumns = `repeat(${columnas}, 100px)`;

    cartasJuego.forEach(src => {
        let carta = document.createElement("div");
        carta.classList.add("carta");
        carta.innerHTML = `
            <div class="inner">
                <div class="front"></div>
                <div class="back" data-img="${src}" style="background-image: url('img/${src}')"></div>
            </div>`;
        carta.addEventListener("click", voltearCartaHandler);
        tablero.appendChild(carta);
    });
}

function verificarMatch() {
    let img1 = primeraCarta.querySelector(".back").dataset.img;
    let img2 = segundaCarta.querySelector(".back").dataset.img;

    if (img1 === img2) {
        aciertos++;
        aciertosElem.textContent = aciertos;
        
        playSound('sonido-acierto');
        
        primeraCarta.removeEventListener("click", voltearCartaHandler);
        segundaCarta.removeEventListener("click", voltearCartaHandler);
        
        resetCartas();

        if (aciertos === (tablero.children.length / 2)) {
            clearInterval(intervalo);
            checkWin(); 
        }
    } else {
        bloqueo = true;
        setTimeout(() => {
            playSound('sonido-fallo'); 
            
            primeraCarta.classList.remove("volteada");
            segundaCarta.classList.remove("volteada");
            resetCartas();
            bloqueo = false;
        }, tiempoMostrar);
    }
}

function resetCartas() {
    primeraCarta = null;
    segundaCarta = null;
}

// =========================================================
// LÓGICA DE VICTORIA, DERROTA Y REINICIO
// =========================================================

function checkWin() {
    rondasGanadas++;
    document.getElementById('rondas-ganadas').textContent = rondasGanadas;
    
    const tiempoGastado = TIEMPO_LIMITE - tiempo; 
    
    // 🛑 AJUSTE DE TÍTULO PARA VICTORIA
    mensajeTituloElem.textContent = "¡Felicidades!";
    mensajeTituloElem.style.color = "#4CAF50"; // Verde de victoria
    
    let mensaje = `¡Has completado la ronda **#${rondasGanadas}**!`;
    mensaje += `<br>El jugador **${jugadorElem.textContent}** lo logró con las siguientes estadísticas:`;
    mensaje += `<br><br>✅ **Aciertos:** ${aciertos}`;
    mensaje += `<br>📘 **Intentos:** ${intentos}`;
    mensaje += `<br>⏱️ **Tiempo Gastado:** ${tiempoGastado} segundos`;
    
    document.getElementById('mensaje-contenido').innerHTML = mensaje;
    document.getElementById('mensaje-victoria').classList.remove('mensaje-oculto');
    
    playSound('sonido-ganar');
}

function gameOver() {
    // 🛑 AJUSTE DE TÍTULO Y COLOR PARA DERROTA POR TIEMPO
    mensajeTituloElem.textContent = "¡Se acabó el tiempo!"; 
    mensajeTituloElem.style.color = "#FF4500"; // Naranja/Rojo para la derrota
    
    document.getElementById('mensaje-victoria').classList.remove('mensaje-oculto'); 
    
    let mensaje = `⏳ **¡Tiempo agotado!**`;
    mensaje += `<br>No lograste completar la ronda.`;
    mensaje += `<br>Intentos realizados: ${intentos}`;
    
    document.getElementById('mensaje-contenido').innerHTML = mensaje;

    playSound('sonido-fallo'); 
}

function reiniciarJuego() {
    document.getElementById('mensaje-victoria').classList.add('mensaje-oculto');
    generarTablero("medio"); 
}


// =========================================================
// EVENTOS DE NIVELES E INICIO DEL JUEGO
// =========================================================
document.getElementById("facil").addEventListener("click", () => generarTablero("facil"));
document.getElementById("medio").addEventListener("click", () => generarTablero("medio"));
document.getElementById("dificil").addEventListener("click", () => generarTablero("dificil"));

// INICIO DEL JUEGO
generarTablero("medio");