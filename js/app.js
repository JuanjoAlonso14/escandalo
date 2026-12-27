// App instalable: registra el service worker (/sw.js) y agrega "Instalar la app" en el pie.
// Android y Chrome de compu: usa el aviso de instalación del navegador.
// iPhone/iPad: explica cómo agregarla a la pantalla de inicio (Safari no tiene aviso propio).
(() => {
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
  }
  const instalada = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (instalada) return;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  let aviso = null;
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "app-btn";
  boton.innerHTML = `<span aria-hidden="true">📲</span> <span>Instalar la app</span>`;
  const mostrarBoton = () => {
    const pie = document.querySelector("footer");
    if (!pie || boton.isConnected) return;
    const links = pie.querySelector(".links");
    if (links) links.after(boton); else pie.appendChild(boton);
  };

  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); aviso = e; mostrarBoton(); });
  addEventListener("appinstalled", () => boton.remove());
  if (ios) mostrarBoton();

  boton.addEventListener("click", async () => {
    if (aviso) {
      aviso.prompt();
      const { outcome } = await aviso.userChoice;
      aviso = null;
      if (outcome === "accepted") boton.remove();
      return;
    }
    ayudaIos();
  });

  function ayudaIos() {
    let m = document.querySelector(".app-modal");
    if (!m) {
      m = document.createElement("div");
      m.className = "quiz-modal app-modal";
      m.setAttribute("role", "dialog");
      m.setAttribute("aria-modal", "true");
      m.setAttribute("aria-label", "Instalar la app");
      m.innerHTML = `<div class="quiz-caja app-caja">
        <div class="quiz-top"><span>Instalar la app</span><button class="quiz-x" aria-label="Cerrar">${typeof ico === "function" ? ico("cerrar") : "×"}</button></div>
        <img src="/assets/logos/icon-192.png" alt="" width="72" height="72">
        <ol>
          <li>Tocá el botón <b>Compartir</b> (el cuadrado con la flecha para arriba).</li>
          <li>Elegí <b>Agregar a inicio</b>.</li>
          <li>Tocá <b>Agregar</b>: la bomba queda en tu pantalla como una app.</li>
        </ol>
      </div>`;
      document.body.appendChild(m);
      m.addEventListener("click", (e) => { if (e.target === m || e.target.closest(".quiz-x")) m.classList.remove("open"); });
    }
    m.classList.add("open");
  }
})();
