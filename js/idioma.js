// Idioma del sitio: español por defecto, inglés si el visitante lo elige (queda guardado en este navegador).
// Los textos se escriben en español; en inglés se traducen acá, en el navegador, con el diccionario
// de js/idioma-en.js (textos exactos + patrones para fechas y números). Lo que no está en el
// diccionario queda en español. sesion-boot.js ya dejó <html lang="en"> antes del primer pintado.
(() => {
  const raiz = document.documentElement;
  const ingles = raiz.lang === "en";
  const base = (document.currentScript && document.currentScript.src.replace(/idioma\.js.*$/, "")) || "/js/";

  // Botón EN / ES en la barra de arriba: guarda la elección y recarga
  const ponerBoton = () => {
    const nav = document.querySelector("header.nav");
    if (!nav || nav.querySelector(".idioma-btn")) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "idioma-btn";
    b.setAttribute("translate", "no");
    b.lang = ingles ? "es" : "en";
    b.textContent = ingles ? "ES" : "EN";
    b.title = ingles ? "Ver en español" : "View in English";
    b.setAttribute("aria-label", b.title);
    b.addEventListener("click", () => {
      try { localStorage.setItem("escandalo-idioma", ingles ? "es" : "en"); } catch (e) {}
      location.reload();
    });
    nav.insertBefore(b, nav.querySelector(".burger") || null);
  };
  ponerBoton();
  if (!ingles) return;

  const cargar = (archivo) => new Promise((ok) => {
    const s = document.createElement("script");
    s.src = base + archivo;
    s.onload = s.onerror = ok;
    document.head.appendChild(s);
  });
  const mostrar = () => raiz.classList.add("traducido");
  // El quiz trae su propio banco en inglés (pesado: solo en la página que lo usa)
  if (document.querySelector("#quiz")) cargar("preguntas-en.js");

  cargar("idioma-en.js").then(() => {
    const T = window.TRADUCCION_EN;
    if (!T) { mostrar(); return; }
    const { frases, patrones } = T;
    const LETRA = /[A-Za-zÁÉÍÓÚáéíóúÑñ¿¡]/;
    const norm = (s) => s.replace(/\s+/g, " ").trim();

    // Devuelve la traducción, o null si no hay
    function tr(s) {
      if (Object.prototype.hasOwnProperty.call(frases, s)) return frases[s];
      for (const [re, f] of patrones) {
        const m = s.match(re);
        if (m) { const r = typeof f === "function" ? f(m, tr) : s.replace(re, f); if (r != null) return r; }
      }
      // "texto ·" o "· texto": se traduce lo de adentro
      const borde = s.match(/^([·–—] )?(.+?)( [·–—])?$/);
      if (borde && (borde[1] || borde[3])) {
        const t = tr(borde[2]);
        return t == null ? null : (borde[1] || "") + t + (borde[3] || "");
      }
      // Partes separadas por " · ", " – " o " — " (ej. "Copa Primavera · Fase de grupos")
      const partes = s.split(/( [·–—] )/);
      if (partes.length > 1) return unir(partes, (p, i) => i % 2 === 0);
      // Varias oraciones: una por una
      const oraciones = s.split(/(?<=[.!?…:])\s+(?=[¿¡A-ZÁÉÍÓÚÑ0-9])/);
      if (oraciones.length > 1) return unir(oraciones.flatMap((o, i) => (i ? [" ", o] : [o])), (p, i) => i % 2 === 0);
      return null;
    }
    function unir(trozos, esTexto) {
      let cambio = false;
      const r = trozos.map((p, i) => {
        if (!esTexto(p, i)) return p;
        const t = tr(p);
        if (t == null) return p;
        cambio = true;
        return t;
      });
      return cambio ? r.join("") : null;
    }

    const SALTAR = /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE)$/;
    const ATRS = ["placeholder", "title", "aria-label", "alt"];
    const fuera = (el) => !el || SALTAR.test(el.tagName) || el.closest('[translate="no"]');
    function texto(n) {
      const v = n.nodeValue;
      if (!v || !LETRA.test(v) || fuera(n.parentElement)) return;
      const k = norm(v), t = tr(k);
      if (t == null || t === k) return;
      n.nodeValue = v.match(/^\s*/)[0] + t + v.match(/\s*$/)[0];
    }
    function atributos(el) {
      if (el.closest('[translate="no"]')) return;
      for (const a of ATRS) {
        const v = el.getAttribute(a);
        if (!v || !LETRA.test(v)) continue;
        const t = tr(norm(v));
        if (t != null && t !== v) el.setAttribute(a, t);
      }
    }
    function recorrer(nodo) {
      if (nodo.nodeType === 3) { texto(nodo); return; }
      if (nodo.nodeType !== 1) return;
      atributos(nodo);
      nodo.querySelectorAll("[placeholder],[title],[aria-label],[alt]").forEach(atributos);
      const w = document.createTreeWalker(nodo, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) texto(n);
    }

    recorrer(raiz);
    // Lo que las páginas pintan después (datos de la base, quiz, juego, mensajes) se traduce al aparecer
    new MutationObserver((cambios) => {
      for (const c of cambios) {
        if (c.type === "childList") c.addedNodes.forEach(recorrer);
        else if (c.type === "characterData") texto(c.target);
        else atributos(c.target);
      }
    }).observe(raiz, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRS });
    window.Idioma = { ingles: true, t: (s) => tr(norm(String(s))) ?? s };
    mostrar();
  });
})();
