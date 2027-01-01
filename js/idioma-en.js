// Diccionario español → inglés del sitio. Lo carga js/idioma.js solo si el visitante eligió inglés.
// frases: texto exacto (con los espacios ya normalizados). patrones: textos con fechas o números.
// Si se cambia un texto en español del sitio (o de la base), hay que actualizar acá su traducción;
// lo que no esté queda en español.
window.TRADUCCION_EN = (() => {
  const MESES = { enero: "January", febrero: "February", marzo: "March", abril: "April", mayo: "May", junio: "June",
    julio: "July", agosto: "August", septiembre: "September", setiembre: "September", octubre: "October", noviembre: "November", diciembre: "December" };
  const CORTOS = { ENE: "JAN", FEB: "FEB", MAR: "MAR", ABR: "APR", MAY: "MAY", JUN: "JUN", JUL: "JUL", AGO: "AUG", SEP: "SEP", OCT: "OCT", NOV: "NOV", DIC: "DEC" };
  const DIAS = { lunes: "Monday", martes: "Tuesday", "miércoles": "Wednesday", jueves: "Thursday", viernes: "Friday", "sábado": "Saturday", domingo: "Sunday" };
  const MES = Object.keys(MESES).join("|"), CORTO = Object.keys(CORTOS).join("|"), DIA = Object.keys(DIAS).join("|");
  const ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th"));
  const plural = (n, uno, varios) => `${n} ${+n === 1 ? uno : varios}`;
  const listaDias = (a, b) => { const d = a.split(", ").concat(b ? [b] : []); return d.length > 1 ? d.slice(0, -1).join(", ") + " and " + d[d.length - 1] : d[0]; };

  const frases = {
    // Barra, menú y pie
    "Inicio": "Home", "Nosotros": "About us", "Calendario": "Calendar", "Galería": "Gallery", "Sumate": "Join us",
    "Jugadas": "Plays", "Reglas": "Rules", "Recursos": "Resources", "Menú": "Menu", "Abrir menú": "Open menu", "Cerrar menú": "Close menu",
    "Cerrar": "Close", "Anterior": "Previous", "Siguiente": "Next", "Anteriores": "Previous", "Siguientes": "Next",
    // Cuenta
    "Administrador": "Admin", "Jugador": "Player", "Asistencia a prácticas": "Practice attendance", "Caja del equipo": "Team fund",
    "Trackeo": "Stat tracking", "Panel de administración": "Admin panel", "Cambiar contraseña": "Change password", "Cerrar sesión": "Log out",
    "Contraseña actual": "Current password", "Nueva contraseña": "New password", "Repetir la nueva": "Repeat the new one",
    "Cancelar": "Cancel", "Guardar": "Save", "Contraseña actualizada": "Password updated",
    "Completá la contraseña actual y la nueva.": "Fill in your current and your new password.",
    "La nueva contraseña tiene que tener al menos 6 caracteres.": "The new password must be at least 6 characters long.",
    "La repetición no coincide.": "The passwords don't match.",
    "Elegí una contraseña distinta a la actual.": "Choose a password different from your current one.",
    "No se pudo cambiar la contraseña.": "Couldn't change the password.",
    "Hoy es tu día": "Today's your day", "¡Gracias!": "Thanks!",
    "¡Felices fiestas!": "Happy holidays!", "Arrancó el año": "The new year is here", "¡Salud!": "Cheers!",
    "Todo Escándalo te desea un año lleno de goles, layouts y buenos puntos.": "All of Escándalo wishes you a year full of goals, layouts and great points.",

    // Inicio
    "Equipo mixto de Ultimate Frisbee en Uruguay.": "Mixed Ultimate Frisbee team from Uruguay.",
    "Sumate al equipo": "Join the team", "Bajar": "Scroll down",
    "Jugadores": "Players", "Victorias": "Wins", "Partidos jugados": "Games played", "Efectividad": "Win rate",
    "Próximo": "Next", "torneo": "tournament", "Próximo torneo": "Next tournament",
    "Días": "Days", "Hs": "Hrs", "Min": "Min", "Seg": "Sec",
    "Próximamente": "Coming soon", "Todavía no hay partidos cargados.": "No games scheduled yet.",
    "Entrenamientos": "Practices", "Ver ubicación": "See location",
    "Lunes": "Monday", "Martes": "Tuesday", "Miércoles": "Wednesday", "Jueves": "Thursday", "Viernes": "Friday", "Sábado": "Saturday", "Domingo": "Sunday",
    "El": "The", "Camiseta": "Jersey", "Nacionalidad": "Nationality", "Dato": "Fun fact", "Compartir": "Share",
    "Uruguaya": "Uruguayan", "Argentina": "Argentina",
    "Ver carta completa": "See full card", "Descargar carta": "Download card", "Enviar por WhatsApp": "Send via WhatsApp",
    "Compartir link de la carta": "Share card link", "Link de la carta copiado ✓": "Card link copied ✓",
    "Ver galería completa": "See full gallery", "Foto del equipo": "Team photo",
    "nuestro primer torneo oficial, y salimos campeones": "our first official tournament, and we won it",
    "¿Querés": "Want to", "jugar?": "play?",
    "No hace falta experiencia. Vení a un entrenamiento, te prestamos un disco y te enseñamos todo.": "No experience needed. Come to a practice: we'll lend you a disc and teach you everything.",
    "Tu nombre": "Your name", "Tu mail": "Your email", "Contanos algo (opcional)": "Tell us something (optional)",
    "Nunca jugué": "I've never played", "Jugué un poco": "I've played a little", "Tengo experiencia": "I have experience", "Enviar": "Send",
    "Contanos cómo te llamás": "Tell us your name", "Dejanos tu mail para escribirte": "Leave your email so we can write to you",
    "Ese no parece un mail válido": "That doesn't look like a valid email", "No se pudo enviar": "Couldn't send it",
    "¡Listo! Te vamos a escribir pronto.": "Done! We'll write to you soon.",
    // Datos de la carta de cada jugador
    "Cuidado, que te salta por arriba.": "Careful, he'll jump right over you.",
    "El galan del equipo, sigue aprendiendo a saltar pero cuando aprenda agarrense": "The team heartthrob. Still learning to jump, but once he gets it, watch out.",
    "El muñe, por su gran forehand.": "“El Muñe” (the wrist), for his great forehand.",
    "El veterano del equipo.": "The team veteran.",
    "La foto no está editada, el hombre realmente está así.": "The photo isn't edited, the man really looks like that.",
    "La mamá del grupo, y gran handler cuando la obligamos.": "The mom of the group, and a great handler when we make her.",
    "La persona más flexible que vas a conocer.": "The most flexible person you'll ever meet.",
    "La real peque: es nuestra estrellita, aunque en el fondo es Chucky.": "The real little one: she's our little star, though deep down she's Chucky.",
    "Lentamente se está transformando en el demonio de Tasmania, pero maneja mejor que vos.": "Slowly turning into the Tasmanian Devil, but she handles the disc better than you.",
    "Llega tarde siempre, pero es el Facha.": "Always late, but hey, he's Facha.",
    "Más rápida que el Correcaminos. La queremos.": "Faster than the Road Runner. We love her.",
    "Mejor forehand que varios que juegan hace años…": "A better forehand than plenty of people who've played for years…",
    "Recién empieza, pero ya entendió que ningún disco se da por perdido.": "Just getting started, but he already knows no disc is a lost cause.",
    "Si hace give and go, andá preparándote para atacar en el siguiente punto.": "If he pulls off a give-and-go, get ready to be on offense next point.",
    "Si se enoja, no la mires: temé por tu vida.": "If she gets mad, don't look at her: fear for your life.",
    "Llegó con la 3 y ya está corriendo.": "Showed up wearing number 3 and he's already running.",
    // Minijuego
    "Minijuego: atrapá el disco": "Mini-game: catch the disc", "¡Atrapá el disco!": "Catch the disc!",
    "Tocá los discos antes de que se escapen de la pantalla.": "Tap the discs before they fly off the screen.",
    "Jugar": "Play", "Jugar de nuevo": "Play again", "Salir": "Exit", "Récord": "Best",
    "¡Nuevo récord!": "New best!", "¡Tiempo!": "Time's up!", "disco atrapado": "disc caught", "discos atrapados": "discs caught",
    "Nivel selección. ¿Venís a entrenar con nosotros?": "National-team level. Want to come practice with us?",
    "¡Buenas manos! Ya podés jugar de handler.": "Good hands! You're ready to play handler.",
    "Nada mal. Con un par de prácticas más…": "Not bad. A couple more practices and…",
    "Hay que entrenar más 😅 ¡Te esperamos en la práctica!": "You need more practice 😅 See you at training!",

    // Nosotros
    "Nuestra": "Our", "historia": "story", "Nuestro": "Our", "camino": "journey", "Nuestros": "Our", "uniformes": "uniforms",
    "Escándalo nació de las ganas de tener un grupo de amigos que la pase bien jugando al ultimate frisbee.": "Escándalo was born from wanting a group of friends who have a great time playing ultimate frisbee.",
    "Nuestro nombre y nuestra bomba lo dicen todo: jugamos con intensidad, con energía y con ganas de hacer ruido en cada punto, pero siempre desde el respeto. En el Ultimate no hay árbitros; nos regimos por el espiritu de juego, y eso es lo que queremos que nos represente adentro y afuera de la cancha.": "Our name (it means “scandal”) and our bomb say it all: we play with intensity, with energy and wanting to make some noise on every point, but always with respect. There are no referees in Ultimate; we're guided by the Spirit of the Game, and that's what we want to represent us on and off the field.",
    "En septiembre de 2026 jugamos nuestro primer torneo oficial, la Copa Primavera en Florida. Ganamos los cinco partidos y nos quedamos con el campeonato": "In September 2026 we played our first official tournament, the Copa Primavera in Florida, Uruguay. We won all five games and took the championship",
    ". En diciembre fuimos a la Copa Oriental en Punta del Este: ganamos cinco partidos seguidos, llegamos a la final y la perdimos 15 a 14 contra Flama. Subcampeones en nuestro segundo torneo, y ahora vamos por la Ciudad de la Furia en marzo.": ". In December we went to the Copa Oriental in Punta del Este: we won five games in a row, reached the final and lost it 15–14 to Flama. Runners-up in our second tournament, and now we're going for Ciudad de la Furia in March.",
    "Entrenamos tres veces por semana y la puerta está abierta: no hace falta tener experiencia. Si querés sumarte, escribinos y te prestamos un disco.": "We practice three times a week and the door is open: no experience needed. If you want to join, message us and we'll lend you a disc.",
    "Primera práctica": "First practice",
    "Un grupo de amigos, un disco y muchas ganas: así arrancó Escándalo.": "A group of friends, a disc and lots of enthusiasm: that's how Escándalo started.",
    "Nuestro primer torneo oficial.": "Our first official tournament.",
    "Campeones": "Champions", "Subcampeones": "Runners-up", "Próximo desafío.": "Next challenge.",
    "Ver resumen →": "See recap →", "Ver torneo →": "See tournament →",
    "Torneo de Ultimate Mixto": "Mixed Ultimate Tournament",

    // Ultimate
    "El Ultimate es un deporte de equipo que se juega con un disco volador. Dos equipos intentan anotar atrapando el disco en la zona de gol del rival. Quien tiene el disco no puede correr: tiene que pasarlo antes de que le cuenten 10 segundos. No hay contacto ni árbitros: los propios jugadores marcan las faltas, guiados por el": "Ultimate is a team sport played with a flying disc. Two teams try to score by catching the disc in the opponent's end zone. Whoever has the disc can't run: they have to pass it before a 10-second count runs out. There's no contact and no referees: players call their own fouls, guided by the",
    "Espíritu de Juego": "Spirit of the Game",
    "en césped": "on grass", "(5 vs 5 en playa)": "(5 vs 5 on the beach)", "Sin contacto": "No contact",
    "se juega con el disco,": "you play the disc,", "no con el cuerpo": "not the body", "Sin árbitros": "No referees",
    "los jugadores": "players", "cobran sus faltas": "call their own fouls", "Espíritu": "Spirit",
    "respeto y juego limpio": "respect and fair play", "ante todo": "above all",
    "Reglamento": "Rulebook", "Lo esencial para jugar": "The essentials to play", "Español": "Spanish", "Inglés": "English",
    "Ver": "View", "Descargar": "Download", "Interactivo": "Interactive", "V": "T",
    "Reglas de Ultimate 2025–2028": "Rules of Ultimate 2025–2028",
    "El reglamento oficial completo de la WFDF: espíritu de juego, campo, puntos, faltas y violaciones.": "The complete official WFDF rules: spirit of the game, field, points, fouls and violations.",
    "Reglas de Ultimate Playa 5 vs 5": "Rules of Beach Ultimate 5 vs 5",
    "El reglamento oficial para jugar en la arena, con las reglas propias de playa resaltadas.": "The official rules for playing on sand, with the beach-specific rules highlighted.",
    "Quiz de reglas": "Rules quiz", "Hasta 12 preguntas": "Up to 12 questions", "Empezar quiz": "Start quiz",
    "Poné a prueba lo que sabés con preguntas de verdadero o falso.": "Test what you know with true-or-false questions.",
    "Elegí nivel: fácil, intermedio o experto.": "Pick a level: easy, intermediate or expert.",
    "Elegí nivel: fácil, intermedio, experto, maestro o leyenda.": "Pick a level: easy, intermediate, expert, master or legend.",
    "Guías visuales": "Visual guides", "Para aprender rápido y resolver jugadas": "To learn fast and settle calls",
    "Señales de manos": "Hand signals",
    "Los gestos para marcar falta, violación, gol, pasos, pick y más. Ideal para aprender rápido.": "The gestures for foul, violation, goal, travel, pick and more. Great for learning fast.",
    "Diagramas de decisión": "Decision diagrams",
    "Árboles de “sí / no” para resolver jugadas dudosas: pull, faltas, recepciones y más.": "“Yes / no” trees to settle tricky plays: pull, fouls, catches and more.",
    "Diagramas del pull": "Pull diagrams",
    "Dónde se pone el disco en juego cuando el pull sale del campo, con dibujos de cada caso.": "Where the disc is put into play when the pull goes out of bounds, with a drawing for each case.",
    "Para profundizar": "Going deeper", "Material oficial complementario (en inglés)": "Additional official material (in English)",
    "Anotaciones oficiales": "Official annotations",
    "Explicaciones y ejemplos que aclaran cómo se aplica cada regla en situaciones concretas.": "Explanations and examples that show how each rule applies in real situations.",
    "Apéndice del reglamento": "Rules appendix",
    "Reglas adicionales para campeonatos: medidas del campo, tiempos, observadores y más.": "Additional rules for championships: field dimensions, timing, observers and more.",
    "Reglas, anotaciones, apéndice y diagramas: documentos oficiales de la": "Rules, annotations, appendix and diagrams: official documents from the",
    "(World Flying Disc Federation). Señales de manos: Federación Española de Disco Volador (FEDV).": "(World Flying Disc Federation). Hand signals: Spanish Flying Disc Federation (FEDV).",
    // Quiz
    "Elegí tu nivel": "Choose your level",
    "Verdadero o falso según el reglamento WFDF.": "True or false according to the WFDF rules.",
    "Con tu cuenta también desbloqueás Maestro y Leyenda.": "With your account you also unlock Master and Legend.",
    "Fácil": "Easy", "Intermedio": "Intermediate", "Experto": "Expert", "Maestro": "Master", "Leyenda": "Legend",
    "Lo básico para arrancar: cómo se juega, cómo se gana y el Espíritu de Juego.": "The basics to get started: how to play, how to win and the Spirit of the Game.",
    "El pull, las líneas, las capturas, el conteo y las pérdidas de posesión.": "The pull, the lines, catches, the stall count and turnovers.",
    "Reinicios del conteo, marcaje, pivote, faltas especiales y casos finos.": "Stall count restarts, marking, pivoting, special fouls and fine points.",
    "Casos límite: brick, strip, pick, pivote y reanudaciones.": "Edge cases: brick, strip, pick, pivot and restarts.",
    "Reglamento fino a muerte: 12 preguntas y aprobás con 10.": "The rules down to the last detail: 12 questions, pass with 10.",
    "Verdadero": "True", "Falso": "False", "Respondiste": "You answered", "Correcto:": "Correct:",
    "Resultado": "Result", "¡Aprobado!": "Passed!", "No aprobado": "Not passed",
    "Muy bien. Repasá las que fallaste:": "Well done. Review the ones you missed:",
    "¡Perfecto! No fallaste ninguna.": "Perfect! You didn't miss a single one.",
    "Hacer otro quiz": "Take another quiz", "Cambiar nivel": "Change level", "Leer el reglamento": "Read the rules",

    // Calendario y torneos
    "Hoy": "Today", "Mes anterior": "Previous month", "Mes siguiente": "Next month", "Detalle del día": "Day details",
    "Torneo próximo": "Upcoming tournament", "Torneo jugado": "Tournament played", "Entrenamiento": "Practice",
    "Tocá un día marcado para ver el detalle": "Tap a marked day to see the details",
    "Torneos": "Tournaments", "Resultados": "Results", "Partidos de este día": "Games on this day",
    "Fase de grupos": "Group stage", "Pre-cuartos": "Pre-quarterfinals", "Cuartos de final": "Quarterfinals", "Cuartos": "Quarterfinals",
    "Octavos": "Round of 16", "Semifinal": "Semifinal", "Final": "Final", "Tercer puesto": "Third place",
    "‹ Calendario": "‹ Calendar", "Partidos": "Games", "Ganados-perdidos": "Won-lost", "Goles a favor": "Points for",
    "Goles en contra": "Points against", "Diferencia": "Difference",
    "El camino al título": "The road to the title", "El camino a la final": "The road to the final",
    "Fotos destacadas": "Featured photos", "Otros torneos:": "Other tournaments:", "Foto del torneo": "Tournament photo",
    "días para que empiece": "days to go", "día para que empiece": "day to go",
    "en curso": "in progress", "En curso": "In progress", "Torneo en curso": "Tournament in progress", "¡Estamos jugando!": "We're playing right now!",
    "¡A jugar!": "Game on!", "El torneo ya empezó": "The tournament has started", "Se está jugando ahora.": "Being played right now.",
    "Cuando termine, acá vas a ver los resultados, las fotos y los videos.": "When it's over, you'll find the results, photos and videos here.",
    "Torneo no encontrado": "Tournament not found", "No encontramos": "We couldn't find", "ese torneo": "that tournament", "Torneos:": "Tournaments:",
    "Puede que el link esté mal escrito. Elegí uno de estos o mirá el calendario.": "The link may be misspelled. Pick one of these or check the calendar.",
    "Todavía no se jugó. Cuando termine, acá vas a ver los resultados, las fotos y los videos.": "It hasn't been played yet. When it's over, you'll find the results, photos and videos here.",
    "Resultados, fotos y videos de los torneos de Escándalo Ultimate.": "Results, photos and videos from Escándalo Ultimate's tournaments.",

    // Galería
    "Elegí un torneo para ver sus fotos y videos.": "Pick a tournament to see its photos and videos.",
    "‹ Todos los torneos": "‹ All tournaments", "Ver resumen del torneo →": "See tournament recap →",
    "Todo": "All", "Fotos": "Photos", "Videos": "Videos", "Práctica previa": "Pre-tournament practice",
    "Diseño exclusivo de Escándalo, sublimado por Sublime Ultimate.": "Exclusive Escándalo design, sublimated by Sublime Ultimate.",
    "Diseño secreto": "Secret design", "Desbloquear": "Unlock",
    "Por ahora solo lo pueden ver los campeones de la Copa Primavera 😉": "For now only the Copa Primavera champions can see it 😉",
    "Campera Escándalo": "Escándalo jacket", "Short Escándalo": "Escándalo shorts", "Short corto Escándalo": "Escándalo short shorts",
    "Pantalón Escándalo": "Escándalo pants",
    "Contraseña": "Password", "Mostrar contraseña": "Show password", "Ocultar contraseña": "Hide password",
    "Contraseña incorrecta. ¿Seguro que sos campeón?": "Wrong password. Are you sure you're a champion?",

    // Rankings
    "🏆 Ver rankings": "🏆 See rankings", "Rankings del quiz": "Quiz rankings", "Volver": "Back", "Ranking del equipo": "Team ranking",
    "Cargando…": "Loading…", "Todavía nadie tiene puntaje acá. ¡Estrenalo!": "No scores here yet. Be the first!",
    "No se pudo cargar el ranking.": "Couldn't load the ranking.",
    // Agregar a mi calendario
    "Agregar a mi calendario": "Add to my calendar", "Prácticas (todas las semanas)": "Practices (every week)", "Próximos torneos": "Upcoming tournaments",
    "Con Google se abre tu Google Calendar. En iPhone u Outlook, usá el archivo .ics.": "Google opens your Google Calendar. On iPhone or Outlook, use the .ics file.",
    "Práctica de Escándalo": "Escándalo practice", "Práctica de Escándalo Ultimate.": "Escándalo Ultimate practice.", "Ubicación:": "Location:",
    "Torneo de Escándalo Ultimate.": "Escándalo Ultimate tournament.",
    "Descargar todo (.ics)": "Download all (.ics)", "Descargar (.ics)": "Download (.ics)", "No hay nada para agendar por ahora.": "Nothing to add right now.",
    // Instalar la app
    "Instalar la app": "Install the app", "Tocá el botón": "Tap the", "(el cuadrado con la flecha para arriba).": "button (the square with the arrow pointing up).",
    "Elegí": "Choose", "Agregar a inicio": "Add to Home Screen", "Tocá": "Tap", "Agregar": "Add",
    ": la bomba queda en tu pantalla como una app.": ": the bomb stays on your screen like an app.",

    // 404 e ingreso
    "¡Se nos voló el disco!": "Our disc flew away!", "La página que buscás no existe o cambió de lugar.": "The page you're looking for doesn't exist or has moved.",
    "Volver al inicio": "Back to home", "Página no encontrada": "Page not found",
    "Ingresar": "Log in", "Entrar": "Log in", "Elegí tu nombre y escribí tu contraseña.": "Choose your name and enter your password.",
    "Elegí tu nombre…": "Choose your name…", "Tu contraseña": "Your password",
    "El ingreso todavía no está disponible en el sitio publicado.": "Login isn't available on the published site yet.",
    "Elegí tu nombre de la lista.": "Choose your name from the list.", "Falta el id del jugador. Recargá la página.": "The player id is missing. Reload the page.",
    "Escribí tu contraseña.": "Enter your password.", "Contraseña incorrecta.": "Wrong password.",
    "No se pudo entrar. ¿Está prendida la base?": "Couldn't log in. Is the database running?",
  };

  const patrones = [
    // 14 ABR 2026 · 26 SEP · DIC
    [new RegExp(`^(\\d{1,2}) (${CORTO})( \\d{4})?$`), (m) => `${m[1]} ${CORTOS[m[2]]}${m[3] || ""}`],
    [new RegExp(`^(${CORTO})$`), (m) => CORTOS[m[1]]],
    // 26, 27 y 28 de marzo de 2027 · 15 de diciembre
    [new RegExp(`^((?:\\d{1,2}, )*\\d{1,2})(?: y (\\d{1,2}))? de (${MES})(?: de (\\d{4}))?$`, "i"),
      (m) => `${MESES[m[3].toLowerCase()]} ${listaDias(m[1], m[2])}${m[4] ? ", " + m[4] : ""}`],
    // Diciembre 2026
    [new RegExp(`^(${MES}) (\\d{4})$`, "i"), (m) => `${MESES[m[1].toLowerCase()]} ${m[2]}`],
    // Martes 15 de diciembre (detalle del día en el calendario)
    [new RegExp(`^(${DIA}) (\\d{1,2}) de (${MES})$`, "i"), (m) => `${DIAS[m[1].toLowerCase()]}, ${MESES[m[3].toLowerCase()]} ${m[2]}`],
    [/^(\d{1,2}:\d{2}) ?hs$/, "$1"],
    // "Martes 19:00" y "26 mar" (agregar a mi calendario)
    [new RegExp(`^(${DIA}) (\\d{1,2}:\\d{2})$`, "i"), (m) => `${DIAS[m[1].toLowerCase()]} ${m[2]}`],
    [new RegExp(`^(\\d{1,2}) (${CORTO})$`, "i"), (m) => { const c = CORTOS[m[2].toUpperCase()]; return `${m[1]} ${c[0]}${c.slice(1).toLowerCase()}`; }],
    [/^Descargar \.ics: (.+)$/, (m, tr) => "Download .ics: " + (tr(m[1]) ?? m[1])],
    [/^Día (\d+)$/, "Day $1"],
    [/^Faltan? (\d+) días? para que empiece\.$/, (m) => `${plural(m[1], "day", "days")} to go.`],
    [/^(\d+) fotos?$/, (m) => plural(m[1], "photo", "photos")],
    [/^(\d+) videos?$/, (m) => plural(m[1], "video", "videos")],
    [/^(\d+) páginas?$/, (m) => plural(m[1], "page", "pages")],
    [/^(\d+) preguntas$/, "$1 questions"],
    [/^(\d+)\.ª edición$/, (m) => `${ordinal(+m[1])} edition`],
    [/^(\d+) victorias? en (\d+) partidos?\.$/, (m) => `${plural(m[1], "win", "wins")} in ${plural(m[2], "game", "games")}.`],
    [/^(.+), hoy cumple años: tocá para dar vuelta la carta$/, "$1, birthday today: tap to flip the card"],
    [/^(.+): tocá para dar vuelta la carta$/, "$1: tap to flip the card"],
    // Quiz
    [/^Nivel ([^·–—]+)$/, (m, tr) => { const n = tr(m[1]); return n == null ? null : `${n} level`; }],
    [/^Pregunta (\d+) de (\d+)$/, "Question $1 of $2"],
    [/^de (\d+)$/, "of $1"],
    [/^Aprobás con (\d+) de (\d+) en los niveles básicos\.$/, "You pass with $1 out of $2 on the basic levels."],
    [/^Necesitás (\d+) de (\d+) para aprobar\. Repasá estas reglas y volvé a intentar:$/, "You need $1 out of $2 to pass. Review these rules and try again:"],
    [/^Regla (.+)$/, (m) => "Rule " + m[1].replace("Introducción", "Introduction").replace("Apéndice", "Appendix")],
    [/^Tenés (\d+) segundos\.$/, "You have $1 seconds."],
    [/^¡Feliz (\d{4})!$/, "Happy $1!"],
    [/^No se pudo enviar\. Probá de nuevo o escribinos a (.+)$/, "Couldn't send it. Try again or write to us at $1"],
    // "Ver Reglas de Ultimate…", "Descargar Señales de manos"
    [/^(Ver|Descargar) ([^·–—]+)$/, (m, tr) => { const t = tr(m[2]); return t == null ? null : `${m[1] === "Ver" ? "View" : "Download"} ${t}`; }],
    // Títulos de pestaña: "Calendario — Escándalo Ultimate" (los separa idioma.js); torneos "vs Rival" quedan igual
  ];

  return { frases, patrones };
})();
