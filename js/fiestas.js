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

// Festejo de año nuevo: fuegos artificiales y saludo al abrir el sitio, solo el 1.º de enero (hora de Montevideo)
// y una sola vez en cada dispositivo. Para verlo cuando sea: agregar ?anionuevo=1 a la dirección.
(() => {
  const [anio, mes, dia] = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Montevideo", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date()).split("-").map(Number);
  const forzar = /[?&]anionuevo=1\b/.test(location.search);
  if (!forzar && !(mes === 1 && dia === 1)) return;
  const nuevo = mes === 12 ? anio + 1 : anio;
  const CLAVE = "escandalo-anio-nuevo";
  const visto = () => { try { return localStorage.getItem(CLAVE) === String(nuevo); } catch (e) { return true; } };
  // Se anota recién al mostrarlo; si el navegador no deja guardar, no se muestra (saltaría en cada página)
  const anotar = () => { try { localStorage.setItem(CLAVE, String(nuevo)); return visto(); } catch (e) { return false; } };
  if (!forzar && visto()) return;

  const arrancar = () => setTimeout(() => { if (forzar || (!visto() && anotar())) festejar(); }, 700);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar, { once: true });
  else arrancar();

  function festejar() {
    const antes = document.activeElement;
    const capa = document.createElement("div");
    capa.className = "cumple-capa anio-capa";
    capa.setAttribute("role", "dialog");
    capa.setAttribute("aria-modal", "true");
    capa.setAttribute("aria-labelledby", "anio-titulo");
    capa.innerHTML = `
      <canvas class="cumple-papelitos" aria-hidden="true"></canvas>
      <div class="cumple-tarjeta">
        <div class="cumple-torta anio-copas" aria-hidden="true">🥂</div>
        <p class="cumple-chico">Arrancó el año</p>
        <h2 id="anio-titulo">¡Feliz ${nuevo}!</h2>
        <p>Todo Escándalo te desea un año lleno de goles, layouts y buenos puntos.</p>
        <button class="btn" type="button">¡Salud!</button>
      </div>`;
    document.body.appendChild(capa);
    requestAnimationFrame(() => capa.classList.add("ver"));
    const boton = capa.querySelector("button");
    boton.focus({ preventScroll: true });

    const lienzo = capa.querySelector("canvas");
    const parar = matchMedia("(prefers-reduced-motion: reduce)").matches ? () => {} : fuegos(lienzo);
    const cerrar = () => {
      document.removeEventListener("keydown", tecla);
      capa.classList.remove("ver");
      setTimeout(() => { parar(); capa.remove(); }, 350);
      antes?.focus?.({ preventScroll: true });
    };
    const tecla = (e) => {
      if (e.key === "Escape") cerrar();
      if (e.key === "Tab") { e.preventDefault(); boton.focus(); }   // es el único control mientras está abierto
    };
    document.addEventListener("keydown", tecla);
    boton.addEventListener("click", cerrar);
    capa.addEventListener("click", (e) => { if (e.target === capa || e.target === lienzo) cerrar(); });
  }

  // Cohetes que suben y explotan durante unos 9 segundos. Devuelve la función que los corta.
  function fuegos(lienzo) {
    const ctx = lienzo.getContext("2d");
    const COLORES = ["#b44cff", "#ffb81c", "#ff7a1c", "#ffd36b", "#4cd6ff", "#ff4c9b", "#ffffff"];
    const azar = (a, b) => a + Math.random() * (b - a);
    let ancho = 0, alto = 0, vivo = true, previo = 0, proximo = 0, chispas = [], cohetes = [];
    const medir = () => {
      const r = Math.min(devicePixelRatio || 1, 2);
      ancho = innerWidth; alto = innerHeight;
      lienzo.width = ancho * r; lienzo.height = alto * r;
      ctx.setTransform(r, 0, 0, r, 0, 0);
    };
    medir();
    addEventListener("resize", medir);
    const lanzar = () => cohetes.push({ x: azar(ancho * 0.1, ancho * 0.9), y: alto + 10, meta: azar(alto * 0.1, alto * 0.45), color: COLORES[Math.floor(Math.random() * COLORES.length)] });
    const explotar = (c) => {
      const n = ancho < 600 ? 44 : 70, fuerza = azar(3, 5.5), otro = COLORES[Math.floor(Math.random() * COLORES.length)];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + Math.random() * 0.2, v = fuerza * azar(0.55, 1);
        chispas.push({ x: c.x, y: c.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, baja: azar(0.011, 0.02), r: azar(1.4, 2.8), color: i % 3 ? c.color : otro });
      }
    };
    const inicio = performance.now();
    const cuadro = (t) => {
      if (!vivo) return;
      const dt = Math.min(100, t - (previo || t)) / 16.7; previo = t;
      if (t - inicio < 9000 && t >= proximo) { lanzar(); if (Math.random() < 0.35) lanzar(); proximo = t + azar(260, 620); }
      // Se borra de a poco para que quede la estela
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 1; ctx.fillStyle = `rgba(0,0,0,${Math.min(1, 0.2 * dt)})`; ctx.fillRect(0, 0, ancho, alto);
      ctx.globalCompositeOperation = "lighter";
      cohetes = cohetes.filter((c) => {
        c.y -= (4 + (c.y - c.meta) * 0.035) * dt;
        if (c.y <= c.meta) { explotar(c); return false; }
        ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(c.x, c.y, 2.4, 0, 6.283); ctx.fill();
        return true;
      });
      chispas = chispas.filter((p) => {
        p.vx *= 1 - 0.018 * dt; p.vy = p.vy * (1 - 0.018 * dt) + 0.05 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= p.baja * dt;
        if (p.vida <= 0) return false;
        ctx.globalAlpha = p.vida; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        return true;
      });
      if (t - inicio < 9000 || cohetes.length || chispas.length) requestAnimationFrame(cuadro);
      else { ctx.globalCompositeOperation = "source-over"; ctx.clearRect(0, 0, ancho, alto); }
    };
    requestAnimationFrame(cuadro);
    return () => { vivo = false; removeEventListener("resize", medir); };
  }
})();
