// Relato por voz para el trackeo: convierte lo que se dice durante un punto en jugadas.
// Se relata quién tiene el disco ("Juano, Facha, Lean, gol") y de esa secuencia salen los pases.
// Voz.interpretar no toca la pantalla ni la base: recibe texto y los 7 en cancha, devuelve jugadas para revisar.
(() => {
  const norm = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  // Cómo "suena" una palabra, para que Camilinha y "camiliña" o Roxi y "roxy" coincidan.
  const fon = (s) => norm(s).replace(/\s+/g, "")
    .replace(/nh/g, "n").replace(/ch/g, "#").replace(/ll/g, "i").replace(/qu/g, "k")
    .replace(/c(?=[ei])/g, "s").replace(/c/g, "k").replace(/z/g, "s").replace(/v/g, "b").replace(/w/g, "u")
    .replace(/x/g, "ks").replace(/y/g, "i").replace(/g(?=[ei])/g, "j").replace(/h/g, "")
    .replace(/(.)\1+/g, "$1");
  function distancia(a, b) {
    if (a === b) return 0;
    let fila = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const nueva = [i];
      for (let j = 1; j <= b.length; j++) nueva[j] = Math.min(fila[j] + 1, nueva[j - 1] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      fila = nueva;
    }
    return fila[b.length];
  }
  const margen = (largo) => (largo <= 3 ? 0 : largo <= 5 ? 1 : 2);

  const CLASES = {
    gol: ["gol", "goles", "golazo", "anota", "anoto", "convierte", "convirtio"],
    caido: ["cayo", "caido", "caida", "cae", "drop", "dropeo", "dropea", "solto", "suelta"],
    errado: ["errado", "errada", "erro", "erra", "error", "afuera", "perdida", "pierde", "perdio", "perdimos", "regalo", "regala", "turnover", "interceptan", "interceptaron", "intercepcion"],
    defensa: ["defensa", "defendio", "defiende", "bloqueo", "bloquea", "bloqueada", "intercepta", "intercepto", "tapa", "tapo"],
    rival: ["rival", "rivales", "contra", "contrario", "contrarios", "ellos"],
    nuestro: ["escandalo", "nuestro", "nosotros", "favor"],
    cagada: ["cago", "cagada", "caga", "culpa"],
    punto: ["punto"],
    asistencia: ["asistencia", "asiste", "asistio"],
    nadie: ["nadie"],
    conector: ["a", "de", "del", "al", "para", "por"],
  };
  const CLASE_DE = new Map(Object.entries(CLASES).flatMap(([clase, palabras]) => palabras.map((p) => [p, clase])));
  const RELLENO = new Set(("el la lo los las le les se y e o u con en que un una uno es su sus pase pasa paso pasan tira tiro lanza lanzo recibe recibio " +
    "agarra agarro tiene disco va hace hizo ahi ahora bueno bien dale eh otra vez largo corto mas muy ya si no esta este esa ese eso " +
    "numero para fue era hay tremenda tremendo gran linda lindo buena buen arriba abajo adentro zona juega sigue sale entra me te nos").split(" "));
  const UNIDADES = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince",
    "dieciseis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidos", "veintitres", "veinticuatro", "veinticinco", "veintiseis", "veintisiete", "veintiocho", "veintinueve"];
  const DECENAS = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };

  // Nombres con los que se puede nombrar a cada jugador de la línea. Un apellido repetido no sirve para distinguir.
  function alias(linea) {
    const cuenta = new Map();
    const de = linea.map((j) => {
      const partes = norm(j.nombre).split(" ").filter(Boolean);
      const lista = new Set([norm(j.apodo).replace(/\s+/g, ""), partes[0], ...partes.slice(1), partes.join("")].filter((x) => x && x.length > 1));
      for (const a of lista) cuenta.set(a, (cuenta.get(a) || 0) + 1);
      return { j, lista };
    });
    return de.map(({ j, lista }) => ({ id: j.id, numero: j.numero, claves: [...lista].filter((a) => cuenta.get(a) === 1).map(fon) }));
  }
  // A quién de la línea se refiere una palabra. Sin coincidencia clara (o con dos posibles), nadie.
  function quien(palabra, tabla) {
    if (/^\d+$/.test(palabra)) {
      const porNumero = tabla.filter((t) => t.numero != null && String(t.numero) === String(+palabra));
      return porNumero.length === 1 ? porNumero[0].id : null;
    }
    const f = fon(palabra);
    if (f.length < 2) return null;
    let mejor = null, empate = false;
    for (const t of tabla) {
      for (const clave of t.claves) {
        const d = distancia(f, clave);
        if (d > margen(Math.min(clave.length, f.length))) continue;
        if (!mejor || d < mejor.d) { mejor = { id: t.id, d }; empate = false; }
        else if (d === mejor.d && t.id !== mejor.id) empate = true;
      }
    }
    return mejor && !empate ? mejor.id : null;
  }

  // "treinta y tres" → "33", para poder nombrar por número de camiseta.
  function conNumeros(palabras) {
    const sale = [];
    for (let i = 0; i < palabras.length; i++) {
      const p = palabras[i];
      if (DECENAS[p]) {
        const u = palabras[i + 1] === "y" ? UNIDADES.indexOf(palabras[i + 2]) : -1;
        if (u > 0 && u < 10) { sale.push(String(DECENAS[p] + u)); i += 2; } else sale.push(String(DECENAS[p]));
      } else if (p !== "uno" && UNIDADES.includes(p)) sale.push(String(UNIDADES.indexOf(p)));
      else sale.push(p);
    }
    return sale;
  }

  // Pasa el texto a fichas: jugador, palabra clave, relleno o desconocida.
  function fichas(texto, tabla) {
    const palabras = conNumeros(norm(texto).split(" ").filter(Boolean));
    const sale = [];
    for (let i = 0; i < palabras.length; i++) {
      const p = palabras[i];
      if (CLASE_DE.has(p)) { sale.push({ t: CLASE_DE.get(p), p }); continue; }
      if (RELLENO.has(p)) { sale.push({ t: "relleno", p }); continue; }
      let id = quien(p, tabla);
      if (id == null && palabras[i + 1] && !CLASE_DE.has(palabras[i + 1])) {
        // "juan o" → Juano: el reconocedor a veces parte un apodo en dos palabras
        const junto = quien(p + palabras[i + 1], tabla);
        if (junto != null) { id = junto; i++; }
      }
      sale.push(id != null ? { t: "jugador", id, p } : { t: "duda", p });
    }
    return sale;
  }

  // Lee el relato de un punto. linea = [{ id, nombre, apodo, numero }] de los 7 en cancha.
  // Devuelve { jugadas, resultado: "favor" | "contra" | null, cagada: id | null, dudas: [palabras que no entendió] }.
  // Jugadas: { tipo: "pase" | "caido" | "errado" | "defensa" | "gol", de, a }  (de = quien tira o hace, a = quien recibe)
  function interpretar(texto, linea) {
    const tabla = alias(linea || []);
    const f = fichas(texto, tabla);
    const jugadas = [];
    const dudas = f.filter((x) => x.t === "duda").map((x) => x.p);
    let tiene = null, resultado = null, cagada = null, asistente = null;

    // Busca hacia adelante a quién se refiere una palabra clave: "gol de Lean", "se le cayó a Facha", "la cagó Maxi".
    // modo: "conector" exige "de/a/para" en el medio; "pegado" también acepta el nombre justo después; "libre" acepta cualquiera cercano.
    const adelante = (i, modo) => {
      let conector = false;
      for (let k = i + 1; k < f.length && k <= i + 4; k++) {
        const x = f[k];
        if (x.t === "conector") { conector = true; continue; }
        if (x.t === "relleno") continue;
        if (x.t === "jugador" && (conector || modo === "libre" || (modo === "pegado" && k === i + 1))) return { id: x.id, hasta: k };
        return null;
      }
      return null;
    };
    const sigue = (i, clases) => {
      for (let k = i + 1; k < f.length && k <= i + 3; k++) {
        if (clases.includes(f[k].t)) return k;
        if (f[k].t !== "relleno" && f[k].t !== "conector") return -1;
      }
      return -1;
    };
    const ultimoPaseA = (id) => {
      const u = jugadas[jugadas.length - 1];
      return u && u.tipo === "pase" && u.a === id ? u : null;
    };
    const gol = (id) => {
      const pase = ultimoPaseA(id);
      if (pase && tiene === id) { pase.tipo = "gol"; }                       // "Facha, Lean, gol": la recepción de Lean fue el gol
      else jugadas.push({ tipo: "gol", de: tiene != null && tiene !== id ? tiene : null, a: id });
      resultado = "favor"; tiene = null;
    };
    const caido = (id) => {
      const pase = ultimoPaseA(id);
      if (pase && tiene === id) pase.tipo = "caido";                          // "Juano, Facha, se le cayó"
      else jugadas.push({ tipo: "caido", de: tiene != null && tiene !== id ? tiene : null, a: id });
      tiene = null;
    };

    for (let i = 0; i < f.length; i++) {
      const x = f[i];
      if (x.t === "jugador") {
        // "Facha defensa", "Maxi la cagó", "Juano asistencia": el nombre va con la palabra que sigue
        const k = sigue(i, ["defensa", "cagada", "asistencia"]);
        if (k > 0 && !adelante(k, "conector")) {
          if (f[k].t === "defensa") { jugadas.push({ tipo: "defensa", de: x.id, a: null }); tiene = null; }
          else if (f[k].t === "cagada") cagada = x.id;
          else asistente = x.id;
          i = k; continue;
        }
        if (tiene != null && tiene !== x.id) jugadas.push({ tipo: "pase", de: tiene, a: x.id });
        tiene = x.id;
      } else if (x.t === "gol" || x.t === "punto") {
        const lado = sigue(i, ["rival", "nuestro"]);
        if (lado > 0) { resultado = f[lado].t === "rival" ? "contra" : resultado || "favor"; i = lado; continue; }
        if (x.t === "punto") continue;
        const q = adelante(i, tiene == null ? "libre" : "pegado");
        if (q) { gol(q.id); i = q.hasta; }
        else if (tiene != null) gol(tiene);
        else dudas.push("gol sin jugador");
      } else if (x.t === "caido" || x.t === "errado") {
        const q = adelante(i, tiene == null ? "libre" : "conector");
        const id = q ? q.id : tiene;
        if (q) i = q.hasta;
        if (id == null) { dudas.push(x.p + " sin jugador"); continue; }
        if (x.t === "caido") caido(id);
        else { jugadas.push({ tipo: "errado", de: id, a: null }); tiene = null; }
      } else if (x.t === "defensa") {
        const q = adelante(i, "libre");
        if (q) { jugadas.push({ tipo: "defensa", de: q.id, a: null }); i = q.hasta; tiene = null; }
        else dudas.push("defensa sin jugador");
      } else if (x.t === "cagada") {
        const q = adelante(i, "libre");
        if (q) { cagada = q.id; i = q.hasta; }
        else if (sigue(i, ["nadie"]) > 0) cagada = null;
        if (resultado !== "favor") resultado = "contra";
      } else if (x.t === "asistencia") {
        const q = adelante(i, "libre");
        if (q) { asistente = q.id; i = q.hasta; }
      } else if (x.t === "rival") {
        // "la tienen ellos", "disco rival": perdimos el disco sin saber cómo
        tiene = null;
      }
    }
    const elGol = jugadas.find((j) => j.tipo === "gol");
    if (elGol && asistente != null) elGol.de = asistente;
    if (resultado === "favor" && !elGol) resultado = null;
    if (resultado !== "contra") cagada = null;
    return { jugadas, resultado, cagada, dudas };
  }

  // Las filas de track_eventos que deja cada jugada, igual que cuando se carga tocando.
  function aEventos(jugadas) {
    const ev = [];
    for (const j of jugadas) {
      if (j.tipo === "pase") { ev.push([j.de, "pase_completado"], [j.a, "pase_recibido"]); }
      else if (j.tipo === "caido") { if (j.de != null) ev.push([j.de, "pase_completado"]); ev.push([j.a, "pase_caido"]); }
      else if (j.tipo === "errado") ev.push([j.de, "pase_errado"]);
      else if (j.tipo === "defensa") ev.push([j.de, "defensa"]);
      else if (j.tipo === "gol") { ev.push([j.a, "gol"], [j.a, "pase_recibido"]); if (j.de != null) ev.push([j.de, "asistencia"]); }
    }
    return ev.filter(([id]) => id != null).map(([jugador_id, tipo]) => ({ jugador_id, tipo }));
  }

  // Cuántas fichas útiles tiene un texto: sirve para elegir, entre lo que propone el reconocedor, la versión que más se entiende.
  const puntaje = (texto, linea) => fichas(texto, alias(linea || [])).filter((x) => x.t !== "relleno" && x.t !== "duda" && x.t !== "conector").length;

  // Micrófono del navegador. alTexto(final, provisorio) se llama a medida que entiende.
  const Reconocedor = typeof window !== "undefined" ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
  function escuchar({ linea, alTexto, alError, alEstado }) {
    if (!Reconocedor) return null;
    let activo = true, r = null, candado = null;
    const android = /Android/i.test(navigator.userAgent);
    const arrancar = () => {
      r = new Reconocedor();
      r.lang = "es-UY"; r.interimResults = true; r.maxAlternatives = 4;
      r.continuous = !android;        // en Android el modo continuo repite frases: se reinicia en cada pausa
      r.onresult = (e) => {
        let provisorio = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (!res.isFinal) { provisorio += res[0].transcript + " "; continue; }
          let mejor = res[0].transcript, pts = puntaje(mejor, linea);
          for (let k = 1; k < res.length; k++) {
            const p = puntaje(res[k].transcript, linea);
            if (p > pts) { mejor = res[k].transcript; pts = p; }
          }
          alTexto(mejor.trim(), "");
        }
        if (provisorio) alTexto("", provisorio.trim());
      };
      r.onerror = (e) => {
        if (e.error === "no-speech" || e.error === "aborted") return;
        if (e.error === "not-allowed" || e.error === "service-not-allowed") { activo = false; alError("El navegador no tiene permiso para usar el micrófono."); }
        else if (e.error === "network") alError("Sin conexión: el reconocimiento de voz necesita internet.");
        else if (e.error === "audio-capture") { activo = false; alError("No encontré ningún micrófono."); }
      };
      r.onend = () => { if (activo) { try { arrancar(); } catch (err) { activo = false; alEstado(false); } } else alEstado(false); };
      r.start();
      alEstado(true);
    };
    try { arrancar(); } catch (err) { alError("No se pudo abrir el micrófono."); return null; }
    navigator.wakeLock?.request("screen").then((c) => { candado = c; if (!activo) c.release(); }).catch(() => {});
    return { parar() { activo = false; try { r.stop(); } catch (err) {} candado?.release().catch(() => {}); } };
  }

  const Voz = { interpretar, aEventos, escuchar, soportado: !!Reconocedor };
  if (typeof module !== "undefined" && module.exports) module.exports = Voz;
  if (typeof window !== "undefined") window.Voz = Voz;
})();
