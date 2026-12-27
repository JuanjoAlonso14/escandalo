// =====================================================
//  DATOS DEL EQUIPO — respaldo local
//  En producción, js/datos.js pisa TEAM / PARTIDOS / HISTORIA / HITOS /
//  TORNEOS / JUGADORES / RESULTADOS con lo que hay en la base.
//  Galería y recursos siguen acá. Fotos en /assets (ver LEEME.txt).
// =====================================================
const TEAM = {
  nombre: "Escándalo",
  whatsapp: "59898489298",          // 098 489 298 en formato internacional de Uruguay (+598), sin + ni espacios
  email: "escandaloultimate@gmail.com",
  instagram: "https://www.instagram.com/escandaloultimate/",
  entrenamientos: [
    { dia: "Martes",  hora: "19:00", lugar: "Brigada de Comunicaciones 1", mapa: "https://maps.app.goo.gl/7HYpu15j2bMttqfC8" },
    { dia: "Viernes", hora: "18:30", lugar: "Centro Juvenil Salesiano", mapa: "https://maps.app.goo.gl/UxxXn9xZ1p1vaQXS6" },
    { dia: "Domingo", hora: "16:00", lugar: "Facultad de Agronomía", mapa: "https://maps.app.goo.gl/iQH2DWrSgPoB1N3J8" },
  ],
};

// Fecha en formato AÑO-MES-DIA HORA:MIN. La cuenta regresiva usa el primer partido futuro.
// Para un torneo sin rival/horario definido usá "fechas" (texto libre) en vez de rival.
const PARTIDOS = [
  { fecha: "2027-03-26 00:00", torneo: "Ciudad de la Furia", lugar: "Argentina", fechas: "26, 27 y 28 de marzo" },
];

// Texto de la página Historia (historia.html). Cada elemento es un párrafo.
// Está escrito con lo que se sabe del equipo: completalo con la fecha de fundación, quiénes lo armaron, etc.
const HISTORIA = [
  "Escándalo nació de las ganas de tener un grupo de amigos que la pase bien jugando al ultimate frisbee.",
  "Nuestro nombre y nuestra bomba lo dicen todo: jugamos con intensidad, con energía y con ganas de hacer ruido en cada punto, pero siempre desde el respeto. En el Ultimate no hay árbitros; nos regimos por el espiritu de juego, y eso es lo que queremos que nos represente adentro y afuera de la cancha.",
  "En septiembre de 2026 jugamos nuestro primer torneo oficial, la Copa Primavera en Florida. Ganamos los cinco partidos y nos quedamos con el campeonato 🏆. En diciembre fuimos a la Copa Oriental en Punta del Este: ganamos cinco partidos seguidos, llegamos a la final y la perdimos 15 a 14 contra Flama. Subcampeones en nuestro segundo torneo, y ahora vamos por la Ciudad de la Furia en marzo.",
  "Entrenamos tres veces por semana y la puerta está abierta: no hace falta tener experiencia. Si querés sumarte, escribinos y te prestamos un disco.",
];

// Línea de tiempo de la página Nosotros. Los torneos se agregan solos desde TORNEOS.
const HITOS = [
  { fecha: "2026-04-14", icono: "🥏", titulo: "Primera práctica", texto: "Un grupo de amigos, un disco y muchas ganas: así arrancó Escándalo." },
];

// Torneos: id se usa en la dirección de su página (/torneo#id). Los RESULTADOS se asocian por el nombre
// (lo que va antes del "·" en el campo torneo). "hito" es opcional y aparece en la línea de tiempo.
// Calendario del año: todos los torneos, pasados y futuros. "logro" es opcional (ej: "🏆 Campeones").
// Agregá acá los demás torneos del año (desde/hasta en formato AÑO-MES-DIA).
const TORNEOS = [
  { id: "primavera", nombre: "Copa Primavera", hito: "Nuestro primer torneo oficial.", desde: "2026-09-26", hasta: "2026-09-27", lugar: "Florida", logro: "🏆 Campeones" },
  { id: "oriental-2026", nombre: "Copa Oriental 2026 · 11.ª edición", desde: "2026-12-04", hasta: "2026-12-06", lugar: "Punta del Este, Maldonado", logro: "🏆 Subcampeones" },
  { id: "ciudad-de-la-furia-2027", nombre: "Ciudad de la Furia · Torneo de Ultimate Mixto", desde: "2027-03-26", hasta: "2027-03-28", lugar: "Argentina" },
];

// nuestros/suyos son opcionales: sin marcador se muestra "Victoria"/"Derrota". Completá los puntajes cuando los tengas.
const RESULTADOS = [
  { fecha: "2026-09-26", rival: "Tordos", nuestros: 15, suyos: 12, torneo: "Copa Primavera · Fase de grupos" },
  { fecha: "2026-09-26", rival: "Flama", nuestros: 12, suyos: 0, torneo: "Copa Primavera · Fase de grupos" },
  { fecha: "2026-09-26", rival: "Mean Machine", nuestros: 15, suyos: 5, torneo: "Copa Primavera · Fase de grupos" },
  { fecha: "2026-09-27", rival: "Flama", nuestros: 15, suyos: 9, torneo: "Copa Primavera · Semifinal" },
  { fecha: "2026-09-27", rival: "Tordos", nuestros: 15, suyos: 6, torneo: "Copa Primavera · Final" },
  { fecha: "2026-12-04", rival: "Embassy", nuestros: 15, suyos: 13, torneo: "Copa Oriental 2026 · Fase de grupos" },
  { fecha: "2026-12-04", rival: "Mean Machine", nuestros: 15, suyos: 9, torneo: "Copa Oriental 2026 · Fase de grupos" },
  { fecha: "2026-12-05", rival: "La Fábrica", nuestros: 13, suyos: 12, torneo: "Copa Oriental 2026 · Pre-cuartos" },
  { fecha: "2026-12-05", rival: "Fénix", nuestros: 14, suyos: 10, torneo: "Copa Oriental 2026 · Pre-cuartos" },
  { fecha: "2026-12-06", rival: "Malón", nuestros: 15, suyos: 11, torneo: "Copa Oriental 2026 · Semifinal" },
  { fecha: "2026-12-06", rival: "Flama", nuestros: 14, suyos: 15, torneo: "Copa Oriental 2026 · Final" },
];

// numero, nacionalidad y dato (algo gracioso) se muestran al dar vuelta la carta.
// foto: archivo dentro de assets/jugadores/ (las tarjetas ya traen nombre y apodo dibujados)
const JUGADORES = [
  { nombre: "Ainara Rodriguez", apodo: "Aini", foto: "ainara-rodriguez.webp", numero: 4, nacionalidad: "Uruguaya", dato: "Mejor forehand que varios que juegan hace años…" },
  { nombre: "Camila Couture", apodo: "Camilinha", foto: "camila-couture.webp", numero: 24, nacionalidad: "Uruguaya", dato: "La mamá del grupo, y gran handler cuando la obligamos." },
  { nombre: "Facundo Gonzalez", apodo: "Facu", foto: "facundo-gonzalez.webp", numero: 17, nacionalidad: "Uruguaya", dato: "El galan del equipo, sigue aprendiendo a saltar pero cuando aprenda agarrense" },
  { nombre: "Juanjo Alonso", apodo: "Juano", foto: "juanjo-alonso.webp", numero: 10, nacionalidad: "Uruguaya", dato: "La persona más flexible que vas a conocer." },
  { nombre: "Julieta Noguez", apodo: "Ju", foto: "julieta-noguez.webp", numero: 33, nacionalidad: "Uruguaya", dato: "Si se enoja, no la mires: temé por tu vida." },
  { nombre: "Leandro Rodriguez", apodo: "Lean", foto: "leandro-rodriguez.webp", numero: 22, nacionalidad: "Uruguaya", dato: "Cuidado, que te salta por arriba." },
  { nombre: "Luis Davila", apodo: "Luisito", foto: "luis-davila.webp", numero: 7, nacionalidad: "Uruguaya", dato: "La foto no está editada, el hombre realmente está así." },
  { nombre: "Matilde Rodriguez", apodo: "Matildinha", foto: "matilde-rodriguez.webp", numero: 21, nacionalidad: "Uruguaya", dato: "La real peque: es nuestra estrellita, aunque en el fondo es Chucky." },
  { nombre: "Maximiliano Lois", apodo: "Maxi", foto: "maximiliano-lois.webp", numero: 3, nacionalidad: "Uruguaya", dato: "Recién empieza, pero ya entendió que ningún disco se da por perdido." },
  { nombre: "Nicolas Cabana", apodo: "Nico", foto: "nicolas-cabana.webp", numero: 5, nacionalidad: "Uruguaya", dato: "El veterano del equipo." },
  { nombre: "Rosina Cordero", apodo: "Rosi", foto: "rosina-cordero.webp", numero: 12, nacionalidad: "Uruguaya", dato: "Más rápida que el Correcaminos. La queremos." },
  { nombre: "Roxio Acosta", apodo: "Roxi", foto: "roxio-acosta.webp", numero: 75, nacionalidad: "Uruguaya" },
  { nombre: "Santiago Rodriguez", apodo: "Santi", foto: "santiago-rodriguez.webp", numero: 9, nacionalidad: "Uruguaya", dato: "Si hace give and go, andá preparándote para atacar en el siguiente punto." },
  { nombre: "Sebastian Migdal", apodo: "Seba", foto: "sebastian-migdal.webp", numero: 30, nacionalidad: "Uruguaya", dato: "El muñe, por su gran forehand." },
  { nombre: "Sofia Rodriguez", apodo: "Sofi", foto: "sofia-rodriguez.webp", numero: 27, nacionalidad: "Uruguaya", dato: "Lentamente se está transformando en el demonio de Tasmania, pero maneja mejor que vos." },
  { nombre: "Thiago Elizalde", apodo: "Facha", foto: "thiago-elizalde.webp", numero: 6, nacionalidad: "Uruguaya", dato: "Llega tarde siempre, pero es el Facha." },
];

// Torneos de la galería. id: se usa en los items de GALERIA (campo "torneo", por defecto "primavera").
// destacadas (opcional): fotos que muestra la página del torneo; si no hay, las primeras 8.
const GALERIA_TORNEOS = [
  { id: "oriental-2026", nombre: "Copa Oriental 2026", lugar: "Punta del Este", fecha: "4, 5 y 6 de diciembre", logro: "🏆 Subcampeones", portada: "torneo/oriental/1206-dsc-0510.webp",
    destacadas: ["1206-dsc-0510", "1204-dsc-0146", "1206-dsc-0145", "1206-dsc-0114", "1205-dsc-0430", "1204-dsc-0260", "1206-dsc-0345", "1205-dsc-0721"].map((f) => `torneo/oriental/${f}.webp`) },
  { id: "primavera", nombre: "Copa Primavera 2026", lugar: "Florida", fecha: "26 y 27 de septiembre", logro: "🏆 Campeones", portada: "torneo/dia2-6346.webp" },
];

// Galería (página galeria.html). tipo: "foto" o "video"; dia: "1", "2", "3" o "previa"; mini: versión chica para la grilla (opcional). Los archivos están en assets/torneo/
const GALERIA = [
  { tipo: "foto", dia: "2", src: "torneo/dia2-6346.webp" },
  { tipo: "foto", dia: "2", src: "torneo/dia2-6317.webp" },
  { tipo: "foto", dia: "2", src: "torneo/dia2-6345.webp" },
  { tipo: "foto", dia: "2", src: "torneo/dia2-6320.webp" },
  { tipo: "foto", dia: "2", src: "torneo/dia2-6331.webp" },
  { tipo: "foto", dia: "1", src: "torneo/dia1-6216.webp" },
  { tipo: "foto", dia: "1", src: "torneo/dia1-6162.webp" },
  { tipo: "video", dia: "1", src: "torneo/dia1-6176.mp4", poster: "torneo/dia1-6176-poster.webp" },
  { tipo: "foto", dia: "1", src: "torneo/dia1-6161.webp" },
  { tipo: "foto", dia: "1", src: "torneo/dia1-6230.webp" },
  { tipo: "video", dia: "1", src: "torneo/dia1-6156.mp4", poster: "torneo/dia1-6156-poster.webp" },
  { tipo: "foto", dia: "1", src: "torneo/dia1-6169.webp" },
  { tipo: "video", dia: "1", src: "torneo/dia1-6168.mp4", poster: "torneo/dia1-6168-poster.webp" },
  { tipo: "foto", dia: "1", src: "torneo/dia1-6170.webp" },
  { tipo: "foto", dia: "1", src: "torneo/dia1-6171.webp" },
  { tipo: "video", dia: "1", src: "torneo/dia1-6164.mp4", poster: "torneo/dia1-6164-poster.webp" },
  { tipo: "video", dia: "1", src: "torneo/dia1-6220.mp4", poster: "torneo/dia1-6220-poster.webp" },
  { tipo: "video", dia: "1", src: "torneo/dia1-6218.mp4", poster: "torneo/dia1-6218-poster.webp" },
  { tipo: "video", dia: "1", src: "torneo/dia1-6202.mp4", poster: "torneo/dia1-6202-poster.webp" },
  { tipo: "video", dia: "1", src: "torneo/dia1-6141.mp4", poster: "torneo/dia1-6141-poster.webp" },
  { tipo: "video", dia: "1", src: "torneo/dia1-6132.mp4", poster: "torneo/dia1-6132-poster.webp" },
  { tipo: "foto", dia: "2", src: "torneo/dia2-6241.webp" },
  { tipo: "foto", dia: "2", src: "torneo/dia2-6243.webp" },
  { tipo: "video", dia: "2", src: "torneo/dia2-6341.mp4", poster: "torneo/dia2-6341-poster.webp" },
  { tipo: "foto", dia: "2", src: "torneo/dia2-6288.webp" },
  { tipo: "foto", dia: "2", src: "torneo/dia2-6293.webp" },
  { tipo: "video", dia: "2", src: "torneo/dia2-6340.mp4", poster: "torneo/dia2-6340-poster.webp" },
  { tipo: "foto", dia: "2", src: "torneo/dia2-6294.webp" },
  { tipo: "foto", dia: "2", src: "torneo/dia2-6295.webp" },
  { tipo: "video", dia: "2", src: "torneo/dia2-6349.mp4", poster: "torneo/dia2-6349-poster.webp" },
  { tipo: "foto", dia: "2", src: "torneo/dia2-6302.webp" },
  { tipo: "foto", dia: "2", src: "torneo/dia2-6301.webp" },
  { tipo: "video", dia: "2", src: "torneo/dia2-6316.mp4", poster: "torneo/dia2-6316-poster.webp" },
  { tipo: "foto", dia: "2", src: "torneo/dia2-6348.webp" },
  { tipo: "video", dia: "2", src: "torneo/dia2-6315.mp4", poster: "torneo/dia2-6315-poster.webp" },
  { tipo: "video", dia: "2", src: "torneo/dia2-6248.mp4", poster: "torneo/dia2-6248-poster.webp" },
  { tipo: "video", dia: "2", src: "torneo/dia2-6251.mp4", poster: "torneo/dia2-6251-poster.webp" },
  { tipo: "video", dia: "2", src: "torneo/dia2-6258.mp4", poster: "torneo/dia2-6258-poster.webp" },
  { tipo: "video", dia: "2", src: "torneo/dia2-6260.mp4", poster: "torneo/dia2-6260-poster.webp" },
  { tipo: "video", dia: "2", src: "torneo/dia2-6284.mp4", poster: "torneo/dia2-6284-poster.webp" },
  { tipo: "video", dia: "2", src: "torneo/dia2-6265.mp4", poster: "torneo/dia2-6265-poster.webp" },
  { tipo: "foto", dia: "previa", src: "torneo/previa-6092.webp" },
  { tipo: "foto", dia: "previa", src: "torneo/previa-6093.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6066.mp4", poster: "torneo/previa-6066-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6067.mp4", poster: "torneo/previa-6067-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6068.mp4", poster: "torneo/previa-6068-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6069.mp4", poster: "torneo/previa-6069-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6070.mp4", poster: "torneo/previa-6070-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6071.mp4", poster: "torneo/previa-6071-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6072.mp4", poster: "torneo/previa-6072-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6073.mp4", poster: "torneo/previa-6073-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6074.mp4", poster: "torneo/previa-6074-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6075.mp4", poster: "torneo/previa-6075-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6076.mp4", poster: "torneo/previa-6076-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6077.mp4", poster: "torneo/previa-6077-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6078.mp4", poster: "torneo/previa-6078-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6079.mp4", poster: "torneo/previa-6079-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6080.mp4", poster: "torneo/previa-6080-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6081.mp4", poster: "torneo/previa-6081-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6082.mp4", poster: "torneo/previa-6082-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6083.mp4", poster: "torneo/previa-6083-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6084.mp4", poster: "torneo/previa-6084-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6085.mp4", poster: "torneo/previa-6085-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6086.mp4", poster: "torneo/previa-6086-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6087.mp4", poster: "torneo/previa-6087-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6088.mp4", poster: "torneo/previa-6088-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6089.mp4", poster: "torneo/previa-6089-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6090.mp4", poster: "torneo/previa-6090-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6094.mp4", poster: "torneo/previa-6094-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6095.mp4", poster: "torneo/previa-6095-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6096.mp4", poster: "torneo/previa-6096-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6097.mp4", poster: "torneo/previa-6097-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6098.mp4", poster: "torneo/previa-6098-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6099.mp4", poster: "torneo/previa-6099-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6100.mp4", poster: "torneo/previa-6100-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6101.mp4", poster: "torneo/previa-6101-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6102.mp4", poster: "torneo/previa-6102-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6103.mp4", poster: "torneo/previa-6103-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6104.mp4", poster: "torneo/previa-6104-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6106.mp4", poster: "torneo/previa-6106-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6107.mp4", poster: "torneo/previa-6107-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6108.mp4", poster: "torneo/previa-6108-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6109.mp4", poster: "torneo/previa-6109-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6110.mp4", poster: "torneo/previa-6110-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6111.mp4", poster: "torneo/previa-6111-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6112.mp4", poster: "torneo/previa-6112-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6113.mp4", poster: "torneo/previa-6113-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6114.mp4", poster: "torneo/previa-6114-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6115.mp4", poster: "torneo/previa-6115-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6116.mp4", poster: "torneo/previa-6116-poster.webp" },
  { tipo: "video", dia: "previa", src: "torneo/previa-6117.mp4", poster: "torneo/previa-6117-poster.webp" },
];

// Copa Oriental 2026: fotos en assets/torneo/oriental/, en orden cronológico por día.
// Cada foto tiene una versión chica "-m" para la grilla; la grande se ve en el visor.
const FOTOS_ORIENTAL = {
  "1": [
    "1204-dsc-0004", "1204-dsc-0005", "1204-dsc-0006", "1204-dsc-0007", "1204-dsc-0008", "1204-dsc-0010", "1204-dsc-0012", "1204-dsc-0014",
    "1204-dsc-0016", "1204-dsc-0017", "1204-dsc-0020", "1204-dsc-0026", "1204-dsc-0027", "1204-dsc-0028", "1204-dsc-0030", "1204-dsc-0031",
    "1204-dsc-0033", "1204-dsc-0034", "1204-dsc-0035", "1204-dsc-0036", "1204-dsc-0037", "1204-dsc-0038", "1204-dsc-0039", "1204-dsc-0041",
    "1204-dsc-0042", "1204-dsc-0043", "1204-dsc-0046", "1204-dsc-0047", "1204-dsc-0048", "1204-dsc-0050", "1204-dsc-0051", "1204-dsc-0052",
    "1204-dsc-0056", "1204-dsc-0058", "1204-dsc-0059", "1204-dsc-0130", "1204-dsc-0131", "1204-dsc-0132", "1204-dsc-0134", "1204-dsc-0135",
    "1204-dsc-0136", "1204-dsc-0137", "1204-dsc-0138", "1204-dsc-0139", "1204-100-7218", "1204-dsc-0140", "1204-100-7219", "1204-dsc-0146",
    "1204-dsc-0150", "1204-dsc-0153", "1204-dsc-0154", "1204-100-7220", "1204-100-7222", "1204-100-7223", "1204-100-7224", "1204-dsc-0254",
    "1204-dsc-0255", "1204-dsc-0257", "1204-dsc-0258", "1204-dsc-0259", "1204-dsc-0260", "1204-dsc-0261", "1204-dsc-0263", "1204-dsc-0264",
    "1204-dsc-0265", "1204-dsc-0266", "1204-dsc-0267", "1204-dsc-0269", "1204-dsc-0283", "1204-dsc-0286", "1204-dsc-0287", "1204-dsc-0288",
    "1204-dsc-0290", "1204-dsc-0291", "1204-dsc-0339", "1204-dsc-0342", "1204-100-7225", "1204-100-7226", "1204-100-7227", "1204-100-7228",
    "1204-100-7229", "1204-100-7230", "1204-100-7231", "1204-100-7232", "1204-100-7233", "1204-100-7234", "1204-100-7235", "1204-100-7236",
    "1204-100-7237", "1204-100-7238", "1204-100-7239", "1204-100-7240", "1204-100-7241", "1204-100-7242", "1205-100-7243", "1205-100-7244",
    "1205-100-7245", "1205-100-7246", "1205-100-7247",
  ],
  "2": [
    "1205-100-7248", "1205-100-7249", "1205-100-7250", "1205-100-7251", "1205-100-7252", "1205-100-7253", "1205-dsc-0382", "1205-dsc-0383",
    "1205-dsc-0428", "1205-dsc-0429", "1205-dsc-0430", "1205-dsc-0431", "1205-dsc-0443", "1205-dsc-0447", "1205-dsc-0452", "1205-dsc-0454",
    "1205-dsc-0462", "1205-100-7254", "1205-100-7255", "1205-100-7256", "1205-100-7257", "1205-100-7258", "1205-100-7259", "1205-100-7260",
    "1205-100-7261", "1205-100-7262", "1205-100-7263", "1205-100-7264", "1205-100-7265", "1205-100-7266", "1205-100-7267", "1205-100-7268",
    "1205-100-7269", "1205-100-7270", "1205-100-7271", "1205-100-7272", "1205-100-7273", "1205-100-7274", "1205-dsc-0558", "1205-dsc-0564",
    "1205-dsc-0570", "1205-dsc-0582", "1205-dsc-0583", "1205-dsc-0586", "1205-dsc-0587", "1205-dsc-0698", "1205-dsc-0699", "1205-dsc-0705",
    "1205-dsc-0706", "1205-dsc-0707", "1205-dsc-0709", "1205-dsc-0711", "1205-dsc-0712", "1205-dsc-0713", "1205-dsc-0714", "1205-dsc-0715",
    "1205-dsc-0716", "1205-dsc-0718", "1205-dsc-0720", "1205-dsc-0721", "1205-dsc-0722", "1205-dsc-0725", "1205-dsc-0728", "1205-dsc-0729",
    "1205-dsc-0731", "1205-dsc-0733", "1205-dsc-0735", "1205-100-7275", "1205-100-7276", "1205-100-7277", "1205-100-7278", "1205-100-7279",
    "1205-100-7280", "1205-100-7281", "1205-100-7282", "1205-100-7283", "1205-100-7284", "1205-100-7285", "1205-100-7286", "1205-100-7287",
    "1205-100-7288", "1205-100-7289", "1205-100-7290", "1205-100-7291", "1205-100-7292", "1205-100-7293", "1205-100-7294", "1205-100-7295",
    "1205-100-7296", "1205-100-7297", "1205-100-7298", "1205-100-7299", "1205-100-7300", "1205-100-7301", "1205-100-7302", "1205-100-7303",
    "1205-100-7304", "1205-100-7305", "1205-100-7306",
  ],
  "3": [
    "1206-100-7307", "1206-100-7308", "1206-100-7309", "1206-100-7310", "1206-100-7311", "1206-100-7312", "1206-100-7313", "1206-100-7314",
    "1206-100-7316", "1206-100-7317", "1206-100-7318", "1206-100-7319", "1206-100-7320", "1206-100-7321", "1206-100-7322", "1206-100-7323",
    "1206-100-7324", "1206-100-7325", "1206-100-7326", "1206-100-7327", "1206-100-7328", "1206-100-7329", "1206-100-7330", "1206-100-7331",
    "1206-100-7332", "1206-100-7333", "1206-100-7334", "1206-100-7335", "1206-100-7336", "1206-100-7337", "1206-100-7338", "1206-100-7339",
    "1206-100-7340", "1206-100-7341", "1206-100-7342", "1206-100-7343", "1206-100-7344", "1206-100-7345", "1206-100-7346", "1206-100-7347",
    "1206-100-7348", "1206-100-7349", "1206-100-7350", "1206-dsc-0827", "1206-100-7351", "1206-100-7352", "1206-dsc-0831", "1206-dsc-0832",
    "1206-100-7353", "1206-dsc-0833", "1206-100-7354", "1206-100-7355", "1206-100-7356", "1206-100-7357", "1206-100-7358", "1206-dsc-0835",
    "1206-dsc-0836", "1206-100-7359", "1206-dsc-0837", "1206-100-7360", "1206-dsc-0838", "1206-dsc-0840", "1206-100-7361", "1206-100-7362",
    "1206-100-7363", "1206-100-7364", "1206-100-7365", "1206-100-7366", "1206-100-7367", "1206-100-7368", "1206-100-7369", "1206-100-7370",
    "1206-100-7371", "1206-100-7372", "1206-100-7373", "1206-100-7374", "1206-100-7375", "1206-100-7376", "1206-100-7377", "1206-100-7378",
    "1206-100-7379", "1206-dsc-0099", "1206-dsc-0100", "1206-dsc-0101", "1206-dsc-0102", "1206-dsc-0103", "1206-dsc-0104", "1206-dsc-0105",
    "1206-dsc-0107", "1206-dsc-0112", "1206-dsc-0113", "1206-dsc-0114", "1206-dsc-0115", "1206-dsc-0123", "1206-dsc-0124", "1206-dsc-0128",
    "1206-dsc-0129", "1206-dsc-0133", "1206-dsc-0134", "1206-dsc-0142", "1206-dsc-0144", "1206-dsc-0145", "1206-dsc-0146", "1206-dsc-0149",
    "1206-dsc-0150", "1206-dsc-0152", "1206-dsc-0153", "1206-dsc-0155", "1206-dsc-0156", "1206-dsc-0157", "1206-dsc-0174", "1206-dsc-0177",
    "1206-dsc-0178", "1206-dsc-0181", "1206-dsc-0182", "1206-dsc-0190", "1206-dsc-0194", "1206-dsc-0196", "1206-dsc-0203", "1206-dsc-0223",
    "1206-dsc-0225", "1206-dsc-0228", "1206-dsc-0233", "1206-dsc-0239", "1206-dsc-0273", "1206-dsc-0274", "1206-dsc-0276", "1206-dsc-0277",
    "1206-dsc-0278", "1206-dsc-0280", "1206-dsc-0284", "1206-dsc-0286", "1206-dsc-0287", "1206-dsc-0288", "1206-dsc-0305", "1206-dsc-0308",
    "1206-dsc-0309", "1206-dsc-0310", "1206-dsc-0311", "1206-dsc-0315", "1206-dsc-0317", "1206-dsc-0320", "1206-dsc-0321", "1206-dsc-0322",
    "1206-dsc-0323", "1206-dsc-0335", "1206-dsc-0337", "1206-dsc-0339-1", "1206-dsc-0341", "1206-dsc-0342", "1206-dsc-0344", "1206-dsc-0345",
    "1206-dsc-0347", "1206-dsc-0348", "1206-dsc-0351", "1206-dsc-0352", "1206-dsc-0354", "1206-dsc-0355", "1206-dsc-0357", "1206-dsc-0359",
    "1206-dsc-0361", "1206-dsc-0363", "1206-dsc-0364", "1206-100-7380", "1206-100-7381", "1206-100-7382", "1206-100-7384", "1206-100-7385",
    "1206-100-7386", "1206-100-7387", "1206-100-7388", "1206-100-7389", "1206-100-7391", "1206-100-7394", "1206-100-7395", "1206-100-7396",
    "1206-100-7397", "1206-100-7398", "1206-100-7399", "1206-100-7400", "1206-100-7401", "1206-100-7402", "1206-100-7403", "1206-dsc-0505",
    "1206-dsc-0506", "1206-dsc-0510", "1206-dsc-0511", "1206-dsc-0512", "1206-dsc-0513", "1206-dsc-0515", "1206-100-7404", "1206-dsc-0554",
    "1206-dsc-0562", "1206-100-7405", "1206-100-7407", "1206-100-7408", "1206-100-7410", "1206-100-7411", "1206-100-7412", "1206-100-7413",
    "1206-100-7414", "1206-100-7415", "1206-100-7417", "1206-100-7418",
  ],
};
for (const [dia, fotos] of Object.entries(FOTOS_ORIENTAL))
  for (const f of fotos) GALERIA.push({ torneo: "oriental-2026", tipo: "foto", dia, src: `torneo/oriental/${f}.webp`, mini: `torneo/oriental/${f}-m.webp` });


// Recursos de la página Ultimate (ultimate.html). Los PDF y sus portadas están en assets/recursos/
// grupo: "reglas", "visual" o "avanzado". idioma: "ES" o "EN".
const RECURSOS = [
  { grupo: "reglas", titulo: "Reglas de Ultimate 2025–2028", desc: "El reglamento oficial completo de la WFDF: espíritu de juego, campo, puntos, faltas y violaciones.", idioma: "ES", paginas: 20, pdf: "recursos/reglas-ultimate-2025-2028.pdf", portada: "recursos/reglas-ultimate-2025-2028.webp" },
  { grupo: "reglas", titulo: "Reglas de Ultimate Playa 5 vs 5", desc: "El reglamento oficial para jugar en la arena, con las reglas propias de playa resaltadas.", idioma: "ES", paginas: 21, pdf: "recursos/reglas-ultimate-playa-2025-2028.pdf", portada: "recursos/reglas-ultimate-playa-2025-2028.webp" },
  { grupo: "visual", titulo: "Señales de manos", desc: "Los gestos para marcar falta, violación, gol, pasos, pick y más. Ideal para aprender rápido.", idioma: "ES", paginas: 2, pdf: "recursos/senales-de-manos.pdf", portada: "recursos/senales-de-manos.webp" },
  { grupo: "visual", titulo: "Diagramas de decisión", desc: "Árboles de “sí / no” para resolver jugadas dudosas: pull, faltas, recepciones y más.", idioma: "ES", paginas: 8, pdf: "recursos/diagramas-de-decision.pdf", portada: "recursos/diagramas-de-decision.webp" },
  { grupo: "visual", titulo: "Diagramas del pull", desc: "Dónde se pone el disco en juego cuando el pull sale del campo, con dibujos de cada caso.", idioma: "EN", paginas: 4, pdf: "recursos/diagramas-del-pull-2025-2028.pdf", portada: "recursos/diagramas-del-pull-2025-2028.webp" },
  { grupo: "avanzado", titulo: "Anotaciones oficiales", desc: "Explicaciones y ejemplos que aclaran cómo se aplica cada regla en situaciones concretas.", idioma: "EN", paginas: 35, pdf: "recursos/anotaciones-oficiales-2025-2028.pdf", portada: "recursos/anotaciones-oficiales-2025-2028.webp" },
  { grupo: "avanzado", titulo: "Apéndice del reglamento", desc: "Reglas adicionales para campeonatos: medidas del campo, tiempos, observadores y más.", idioma: "EN", paginas: 33, pdf: "recursos/apendice-2025-2028.pdf", portada: "recursos/apendice-2025-2028.webp" },
];
