// Temática de fiestas: del 8 de diciembre al 10 de enero (hora de Montevideo).
// Guirnalda de luces bajo la barra, gorro de Papá Noel en la bomba del logo, saludo en la portada
// ("¡Felices fiestas!" hasta el 31, "¡Feliz <año>!" desde el 1.º) y nieve en las páginas públicas.
// Para verla fuera de fecha: agregar ?fiestas=1 a la dirección.
(() => {
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Montevideo", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date()).split("-").map(Number);
  const [anio, mes, dia] = hoy;
  const forzar = /[?&]fiestas=1\b/.test(location.search);
  if (!forzar && !((mes === 12 && dia >= 8) || (mes === 1 && dia <= 10))) return;

  const raiz = document.documentElement;
  raiz.classList.add("fiestas");
  const anioNuevo = mes === 1;   // del 1 al 10 de enero el saludo es de año nuevo

  const GORRO = `<svg viewBox="0 0 120 100" aria-hidden="true">
    <path d="M18 76C26 46 50 18 86 12c10-2 18 4 17 14-9-3-19 1-24 10-7 13-6 28-2 40Z" fill="#d7263d"/>
    <path d="M60 30c-9 13-14 29-15 46h32c-4-12-5-27 2-40 5-9 15-13 24-10 0-3-1-6-3-8-13-3-28 1-40 12Z" fill="#a3122a" opacity=".55"/>
    <rect x="8" y="68" width="80" height="20" rx="10" fill="#f4f4f7"/>
    <rect x="8" y="68" width="80" height="8" rx="4" fill="#fff"/>
    <circle cx="104" cy="27" r="11" fill="#fff"/>
    <circle cx="100" cy="23" r="4" fill="#fff" opacity=".9"/>
  </svg>`;
  const ponerGorro = (contenedor, clase) => {
    if (!contenedor || contenedor.querySelector(".gorro")) return;
    const g = document.createElement("span");
    g.className = "gorro " + clase;
    g.innerHTML = GORRO;
    contenedor.appendChild(g);
  };

  // Barra: luces y gorro en el logo
  const nav = document.querySelector("header.nav");
  if (nav && !nav.querySelector(".luces")) {
    const luces = document.createElement("div");
    luces.className = "luces";
    luces.setAttribute("aria-hidden", "true");
    nav.appendChild(luces);
    const PASO = 46;
    const pintarLuces = () => {
      const n = Math.ceil(nav.clientWidth / PASO) + 1;
      if (luces.childElementCount === n) return;
      luces.innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${i * PASO + PASO / 2}px;--d:${((i * 7) % 10) / 5}s"></i>`).join("");
    };
    pintarLuces();
    addEventListener("resize", pintarLuces, { passive: true });
  }
  ponerGorro(document.querySelector("header.nav .brand"), "gorro-nav");

  // Portada: gorro sobre la bomba grande y saludo arriba del todo
  const logo = document.querySelector(".hero-logo");
  if (logo && !logo.parentElement.classList.contains("logo-fiestas")) {
    const envoltura = document.createElement("span");
    envoltura.className = "logo-fiestas";
    logo.replaceWith(envoltura);
    envoltura.appendChild(logo);
    ponerGorro(envoltura, "gorro-hero");
  }
  const ceja = document.querySelector(".hero .eyebrow");
  if (ceja && !document.querySelector(".saludo-fiestas")) {
    const s = document.createElement("p");
    s.className = "saludo-fiestas";
    s.innerHTML = `<span aria-hidden="true">${anioNuevo ? "🥂" : "🎄"}</span> <span>${anioNuevo ? `¡Feliz ${anio}!` : "¡Felices fiestas!"}</span>`;
    ceja.before(s);
  }

  // Nieve: solo en las páginas públicas y si el visitante no pidió reducir el movimiento
  const internas = /^\/(caja|asistencia|trackeo|admin|jugadas|recursos)(\.html)?\/?$/;
  if (internas.test(location.pathname) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const lienzo = document.createElement("canvas");
  lienzo.className = "nieve";
  lienzo.setAttribute("aria-hidden", "true");
  document.body.appendChild(lienzo);
  const ctx = lienzo.getContext("2d");
  let ancho = 0, alto = 0, copos = [];
  const medir = () => {
    const r = Math.min(devicePixelRatio || 1, 2);
    ancho = innerWidth; alto = innerHeight;
    lienzo.width = ancho * r; lienzo.height = alto * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
    const cuantos = Math.round(Math.min(70, Math.max(25, (ancho * alto) / 22000)));
    while (copos.length < cuantos) copos.push(nuevo(true));
    copos.length = cuantos;
  };
  const nuevo = (enCualquierLado) => ({
    x: Math.random() * ancho, y: enCualquierLado ? Math.random() * alto : -10,
    r: 1 + Math.random() * 2.4, v: 0.35 + Math.random() * 0.9, fase: Math.random() * 6.28, a: 0.35 + Math.random() * 0.5,
  });
  medir();
  addEventListener("resize", medir, { passive: true });
  let previo = 0;
  const cuadro = (t) => {
    const dt = Math.min(50, t - (previo || t)) / 16.7; previo = t;
    ctx.clearRect(0, 0, ancho, alto);
    for (const c of copos) {
      c.fase += 0.012 * dt;
      c.y += c.v * dt;
      c.x += Math.sin(c.fase) * 0.35 * dt;
      if (c.y > alto + 10) Object.assign(c, nuevo(false));
      ctx.globalAlpha = c.a;
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 6.283); ctx.fillStyle = "#fff"; ctx.fill();
    }
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
})();
