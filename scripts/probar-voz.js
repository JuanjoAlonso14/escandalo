// Pruebas del intérprete del relato por voz (js/voz.js).
//   node scripts/probar-voz.js
const path = require("path");
const Voz = require(path.join(__dirname, "..", "js", "voz.js"));

const linea = [
  { id: 1, nombre: "Juanjo Alonso", apodo: "Juano", numero: 10 },
  { id: 2, nombre: "Thiago Elizalde", apodo: "Facha", numero: 6 },
  { id: 3, nombre: "Leandro Rodriguez", apodo: "Lean", numero: 22 },
  { id: 4, nombre: "Camila Couture", apodo: "Camilinha", numero: 24 },
  { id: 5, nombre: "Maximiliano Lois", apodo: "Maxi", numero: 3 },
  { id: 6, nombre: "Roxio Acosta", apodo: "Roxi", numero: 75 },
  { id: 7, nombre: "Julieta Noguez", apodo: "Ju", numero: 33 },
];
const J = 1, F = 2, L = 3, C = 4, M = 5, R = 6, U = 7;
const corta = (j) => `${j.tipo}:${j.de ?? "-"}>${j.a ?? "-"}`;

const casos = [
  ["secuencia de nombres = pases", "Juano, Facha, Lean",
    { jugadas: [`pase:${J}>${F}`, `pase:${F}>${L}`], resultado: null }],
  ["la última recepción es el gol", "Juano, Facha, Lean, gol",
    { jugadas: [`pase:${J}>${F}`, `gol:${F}>${L}`], resultado: "favor" }],
  ["gol de alguien que no tenía el disco", "Juano, Facha, gol de Lean",
    { jugadas: [`pase:${J}>${F}`, `gol:${F}>${L}`], resultado: "favor" }],
  ["gol nombrando otra vez al que lo tiene", "Juano Facha Lean gol de Lean. Punto de Escándalo",
    { jugadas: [`pase:${J}>${F}`, `gol:${F}>${L}`], resultado: "favor" }],
  ["pases rápidos entre dos", "Juano Facha Juano Facha Juano Facha",
    { jugadas: [`pase:${J}>${F}`, `pase:${F}>${J}`, `pase:${J}>${F}`, `pase:${F}>${J}`, `pase:${J}>${F}`] }],
  ["se le cae al que se nombró", "Juano, Facha, se le cayó",
    { jugadas: [`caido:${J}>${F}`], resultado: null }],
  ["se le cae a otro", "Juano, Facha, se le cayó a Lean",
    { jugadas: [`pase:${J}>${F}`, `caido:${F}>${L}`] }],
  ["pase errado del que lo tiene", "Juano, Facha, errado",
    { jugadas: [`pase:${J}>${F}`, `errado:${F}>-`] }],
  ["pase errado con nombre", "pase errado de Juano",
    { jugadas: [`errado:${J}>-`] }],
  ["defensa y después ataque", "defensa de Maxi. Maxi, Lean, gol",
    { jugadas: [`defensa:${M}>-`, `gol:${M}>${L}`], resultado: "favor" }],
  ["defensa con el nombre adelante", "Facha defensa, Facha, Juano",
    { jugadas: [`defensa:${F}>-`, `pase:${F}>${J}`] }],
  ["punto del rival con culpable", "Juano, Facha, afuera. Punto del rival, la cagó Maxi",
    { jugadas: [`pase:${J}>${F}`, `errado:${F}>-`], resultado: "contra", cagada: M }],
  ["punto del rival, el nombre adelante", "gol de ellos, Lean la cagó",
    { jugadas: [], resultado: "contra", cagada: L }],
  ["punto del rival sin culpable", "punto en contra, no la cagó nadie",
    { jugadas: [], resultado: "contra", cagada: null }],
  ["después de perderla, el siguiente nombre no es un pase", "Juano errado. Lean, Facha",
    { jugadas: [`errado:${J}>-`, `pase:${L}>${F}`] }],
  ["apodo mal escrito por el reconocedor", "juan o, camiliña, roxy, gol",
    { jugadas: [`pase:${J}>${C}`, `gol:${C}>${R}`], resultado: "favor" }],
  ["por nombre de pila y por número", "Leandro, el treinta y tres, el 10",
    { jugadas: [`pase:${L}>${U}`, `pase:${U}>${J}`] }],
  ["asistencia dicha aparte", "gol de Lean, asistencia de Juano",
    { jugadas: [`gol:${J}>${L}`], resultado: "favor" }],
  ["palabras de relleno no molestan", "la tiene Juano, pasa para Facha, y Facha se la tira a Lean",
    { jugadas: [`pase:${J}>${F}`, `pase:${F}>${L}`] }],
  ["nombre repetido no es un pase a sí mismo", "Juano, Juano, Facha",
    { jugadas: [`pase:${J}>${F}`] }],
];

let mal = 0;
for (const [nombre, texto, espera] of casos) {
  const r = Voz.interpretar(texto, linea);
  const real = { jugadas: r.jugadas.map(corta), resultado: r.resultado, cagada: r.cagada };
  const fallas = Object.keys(espera).filter((k) => JSON.stringify(real[k]) !== JSON.stringify(espera[k]));
  if (fallas.length) {
    mal++;
    console.log(`✗ ${nombre}\n    "${texto}"`);
    for (const k of fallas) console.log(`    ${k}: esperaba ${JSON.stringify(espera[k])}, salió ${JSON.stringify(real[k])}`);
  }
}

// Las filas que se guardan tienen que ser las mismas que deja la carga a mano
const ev = Voz.aEventos(Voz.interpretar("Juano, Facha, se le cayó a Lean. defensa de Maxi. Maxi, Juano, gol", linea).jugadas).map((e) => `${e.jugador_id}:${e.tipo}`);
const evEspera = [`${J}:pase_completado`, `${F}:pase_recibido`, `${F}:pase_completado`, `${L}:pase_caido`, `${M}:defensa`, `${J}:gol`, `${J}:pase_recibido`, `${M}:asistencia`];
if (JSON.stringify(ev) !== JSON.stringify(evEspera)) { mal++; console.log(`✗ eventos\n    esperaba ${evEspera.join(", ")}\n    salió    ${ev.join(", ")}`); }

if (mal) { console.error(`\n${mal} de ${casos.length + 1} pruebas fallaron`); process.exit(1); }
console.log(`✓ Relato por voz: ${casos.length + 1} pruebas en orden`);
