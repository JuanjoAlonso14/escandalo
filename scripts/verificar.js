// Verifica el sitio antes de publicar: sintaxis de los JS y que existan los archivos que se usan.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
let errores = 0;
const falla = (m) => { console.error("✗ " + m); errores++; };

for (const f of fs.readdirSync("js")) {
  try { new vm.Script(fs.readFileSync(path.join("js", f), "utf8"), { filename: f }); }
  catch (e) { falla(`js/${f}: ${e.message}`); }
}

const existe = (p) => fs.existsSync(path.join("assets", p));
const data = fs.readFileSync("js/data.js", "utf8");
for (const m of data.matchAll(/(?:src|poster|portada|foto|pdf):\s*"([^"]+)"/g)) {
  const rel = m[1];
  const ruta = rel.includes("/") ? rel : "jugadores/" + rel;   // las fotos de jugadores no llevan carpeta
  if (!existe(ruta)) falla(`assets/${ruta} (referenciado en js/data.js) no existe`);
}

// GALERIA y GALERIA_TORNEOS completas (algunas fotos se arman con código): se evalúa data.js y se revisa cada archivo
const ctx = {};
vm.runInNewContext(data + "\n;this.GALERIA = GALERIA; this.GALERIA_TORNEOS = GALERIA_TORNEOS;", ctx);
for (const g of [...ctx.GALERIA, ...ctx.GALERIA_TORNEOS])
  for (const k of ["src", "mini", "poster", "portada"])
    if (g[k] && !existe(g[k])) falla(`assets/${g[k]} (galería en js/data.js) no existe`);
for (const t of ctx.GALERIA_TORNEOS)
  for (const src of t.destacadas || [])
    if (!ctx.GALERIA.some((g) => g.src === src)) falla(`destacada ${src} de ${t.id} no está en GALERIA`);

for (const m of data.matchAll(/foto:\s*"([^"]+)\.webp"/g))
  if (!existe(`jugadores/compartir/${m[1]}.jpg`)) falla(`falta assets/jugadores/compartir/${m[1]}.jpg (imagen para compartir la carta)`);

for (const f of fs.readdirSync(".").filter((x) => x.endsWith(".html"))) {
  const html = fs.readFileSync(f, "utf8");
  for (const m of html.matchAll(/data-despues="([^"]*)"/g))
    for (const s of m[1].split(",").filter(Boolean))
      if (!fs.existsSync(path.join("js", s))) falla(`${f}: data-despues lista js/${s}, que no existe`);
  for (const m of html.matchAll(/(?:src|href)="\/?((?:assets|css|js)\/[^"#?]+)"/g))
    if (!fs.existsSync(m[1])) falla(`${f}: falta ${m[1]}`);
}

if (errores) { console.error(`\n${errores} problema(s)`); process.exit(1); }
console.log("✓ Todo en orden");
