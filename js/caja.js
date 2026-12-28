// Caja del equipo: balance, ingresos (aportes) y egresos. Lectura para cualquiera con sesión; escritura solo admin.
(() => {
  // La caja arrancó en mayo de 2026. Cada año nuevo aparece solo; los anteriores se eligen con los botones de arriba.
  const INICIO = "2026-05";
  const TODOS_LOS_MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]
    .map((nom, i) => ({ n: i + 1, nom }));
  const claveMes = (anio, n) => `${anio}-${String(n).padStart(2, "0")}`;
  const mesesDe = (anio) => TODOS_LOS_MESES.filter((m) => claveMes(anio, m.n) >= INICIO);
  // Año y mes de hoy en Uruguay
  const hoyUy = () => {
    const [anio, mes] = new Date().toLocaleDateString("en-CA", { timeZone: "America/Montevideo" }).split("-").map(Number);
    return { anio, mes };
  };
  const anios = () => {
    const primero = Number(INICIO.slice(0, 4)), ultimo = Math.max(primero, hoyUy().anio);
    return Array.from({ length: ultimo - primero + 1 }, (_, i) => primero + i);
  };
  let ANIO = anios().pop(), MESES = mesesDe(ANIO);   // año que se está mirando
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const plata = (n) => {
    const v = Number(n) || 0;
    return v.toLocaleString("es-UY", { maximumFractionDigits: 0 });
  };
  const raiz = document.querySelector("#caja");
  if (!raiz) return;

  document.querySelector("#year").textContent = new Date().getFullYear();
  const burger = document.querySelector("#burger"), menu = document.querySelector("#menu");
  if (burger && menu) {
    burger.onclick = () => menu.classList.toggle("open");
    menu.addEventListener("click", () => menu.classList.remove("open"));
  }
  if (typeof TEAM !== "undefined") {
    const ig = document.querySelector("#ig"), mail = document.querySelector("#mail");
    if (ig) ig.href = TEAM.instagram;
    if (mail) mail.href = "mailto:" + TEAM.email;
  }

  const vacio = (t) => (raiz.innerHTML = `<p class="adm-vacio">${t}</p>`);
  let esAdmin = false, jugadores = [], ingresos = [], egresos = [];
  let previos = { ingresos: [], egresos: [] };   // movimientos de los años anteriores al que se mira (para el saldo)

  async function pedir(ruta, opciones = {}) {
    const r = await fetch(`${SUPABASE.url}/rest/v1/${ruta}`, {
      ...opciones,
      headers: { ...(await Sesion.headers()), Prefer: "return=representation", ...(opciones.headers || {}) },
      signal: AbortSignal.timeout(8000),
    });
    return r;
  }
  async function rpc(nombre, cuerpo) {
    const r = await pedir(`rpc/${nombre}`, { method: "POST", body: JSON.stringify(cuerpo) });
    if (!r.ok) {
      let c = {}; try { c = await r.clone().json(); } catch (e) {}
      throw new Error(c.message || `Error ${r.status}`);
    }
    return r;
  }

  function sumaMes(lista, mes, campoMonto = "monto") {
    return lista.filter((x) => x.mes === mes).reduce((s, x) => s + Number(x[campoMonto]), 0);
  }

  function abrirModal(html) {
    document.querySelector(".adm-modal")?.remove();
    const m = document.createElement("div");
    m.className = "quiz-modal open adm-modal";
    m.innerHTML = `<div class="quiz-caja">${html}</div>`;
    document.body.appendChild(m);
    m.addEventListener("click", (e) => { if (e.target === m || e.target.closest("[data-cerrar]")) m.remove(); });
    return m;
  }

  function celdaNum(valor, attrs, est = "") {
    const v = Number(valor) || 0;
    const marca = { antes: "—", exento: "—", receso: "—", debe: "falta" }[est] || "";
    const cls = { antes: " caja-nocorr", exento: " caja-nocorr", receso: " caja-nocorr", debe: " caja-debe" }[est] || "";
    const txt = v ? plata(v) : marca;
    const titulo = { antes: "Todavía no estaba en el equipo", exento: "No aporta", receso: "Este mes no hay aporte (no se paga cancha)", debe: "Falta este aporte" }[est];
    if (!esAdmin) return `<td class="caja-num${cls}"${titulo ? ` title="${titulo}"` : ""}>${txt}</td>`;
    return `<td class="caja-num caja-edit${cls}" ${attrs} title="${titulo ? titulo + " · " : ""}Editar">${txt || "·"}</td>`;
  }

  // ---- Qué le corresponde aportar a cada uno ----
  // caja_desde: primer mes en que aporta ("2026-07-01"); null = desde que arranca la caja. caja_exento: no aporta.
  const NOMBRE_MES = ["", "enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  function desdeMes(j) {
    if (!j.caja_desde) return MESES[0].n;
    const [a, m] = String(j.caja_desde).split("-").map(Number);
    return a < ANIO ? 1 : a > ANIO ? 13 : m;
  }
  function mesVencido(n) {
    const h = hoyUy();
    return claveMes(ANIO, n) <= claveMes(h.anio, h.mes);
  }
  // Meses sin aporte para nadie: en diciembre y enero no se paga cancha (receso de verano)
  const MESES_SIN_APORTE = [12, 1];
  const aporteDe = (j, n) => ingresos.find((x) => x.jugador_id === j.id && x.mes === n && Number(x.monto) > 0);
  // pago | debe | antes (todavía no estaba) | exento | receso (mes sin aporte) | futuro (mes que no llegó)
  function estadoMes(j, n) {
    if (aporteDe(j, n)) return "pago";
    if (MESES_SIN_APORTE.includes(n)) return "receso";
    if (j.caja_exento) return "exento";
    if (n < desdeMes(j)) return "antes";
    if (!mesVencido(n)) return "futuro";
    return "debe";
  }
  // Primer mes en que aporta ("2026-07"); nunca antes de que arrancara la caja
  const claveDesde = (j) => { const c = String(j.caja_desde || "").slice(0, 7); return c > INICIO ? c : INICIO; };
  function textoDesde(j) {
    if (j.caja_exento) return "No aporta";
    const [a, m] = claveDesde(j).split("-").map(Number);
    return `Desde ${NOMBRE_MES[m]}${a === ANIO ? "" : ` de ${a}`}`;
  }
  // Aporte de referencia de cada mes: el monto más común entre los que pagaron (si nadie pagó, el del mes anterior)
  function montoComun(lista) {
    const cuenta = {};
    lista.filter((x) => x.jugador_id && Number(x.monto) > 0).forEach((x) => { cuenta[Number(x.monto)] = (cuenta[Number(x.monto)] || 0) + 1; });
    const mas = Object.entries(cuenta).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0];
    return mas ? Number(mas[0]) : 0;
  }
  function aporteReferencia() {
    const ref = {};
    // Al empezar el año se usa el aporte del último mes pago del año anterior
    const pagos = previos.ingresos.filter((x) => x.jugador_id && Number(x.monto) > 0);
    const ultimoMes = pagos.map((x) => claveMes(x.anio, x.mes)).sort().pop();
    let ultimo = montoComun(pagos.filter((x) => claveMes(x.anio, x.mes) === ultimoMes));
    for (const m of MESES) {
      ultimo = montoComun(ingresos.filter((x) => x.mes === m.n)) || ultimo;
      ref[m.n] = ultimo;
    }
    return ref;
  }
  function resumenJugadores() {
    const ref = aporteReferencia();
    return jugadores.map((j) => {
      const meses = MESES.map((m) => ({ ...m, est: estadoMes(j, m.n), monto: Number(aporteDe(j, m.n)?.monto) || 0 }));
      const faltan = meses.filter((m) => m.est === "debe");
      return { j, meses, faltan, pagado: meses.reduce((s, m) => s + m.monto, 0),
        deuda: faltan.reduce((s, m) => s + (ref[m.n] || 0), 0), ref };
    });
  }

  function pintar() {
    const ingPorMes = MESES.map((m) => sumaMes(ingresos, m.n));
    const egrPorMes = MESES.map((m) => sumaMes(egresos, m.n));
    const balPorMes = ingPorMes.map((ing, i) => ing - egrPorMes[i]);
    const suma = (lista) => lista.reduce((s, x) => s + Number(x.monto), 0);
    const hayPrevios = previos.ingresos.length || previos.egresos.length;
    const saldoPrevio = suma(previos.ingresos) - suma(previos.egresos);
    const saldoFinal = hayPrevios || ingresos.length || egresos.length ? saldoPrevio + balPorMes.reduce((s, b) => s + b, 0) : null;

    const yoId = Number((Sesion.actual() || {}).jugador_id);
    const { anio: anioHoy, mes: mesHoy } = hoyUy();
    const lista = anios();
    const mesPlanilla = anioHoy === ANIO ? MESES.find((m) => m.n === mesHoy) : null;
    // Aviso del mes en curso: solo si ese mes me toca aportar (no en receso, ni antes de entrar, ni si no aporto)
    const yoJug = jugadores.find((j) => j.id === yoId);
    const estHoy = mesPlanilla && yoJug ? estadoMes(yoJug, mesHoy) : null;
    const avisoMio = estHoy === "pago" || estHoy === "debe"
      ? `<a class="caja-mio ${estHoy === "pago" ? "ok" : "falta"}" href="#caja-yo">${mesPlanilla.nom}: ${estHoy === "pago" ? "pagaste" : "falta tu aporte"}</a>`
      : "";

    const filasJug = jugadores.map((j) => {
      const montos = MESES.map((m) => {
        const fila = ingresos.find((x) => x.jugador_id === j.id && x.mes === m.n);
        return celdaNum(fila?.monto, `data-aporte data-id="${j.id}" data-mes="${m.n}" data-monto="${fila ? fila.monto : ""}"`, estadoMes(j, m.n));
      }).join("");
      const yo = j.id === yoId;
      const desdeTxt = j.caja_exento || desdeMes(j) > MESES[0].n ? `<small class="caja-desde">${esc(textoDesde(j))}</small>` : "";
      const nombre = esAdmin
        ? `<button type="button" class="caja-nom-btn" data-desde="${j.id}" title="Cambiar desde cuándo aporta">${esc(j.nombre)}${desdeTxt}</button>`
        : `${esc(j.nombre)}${desdeTxt}`;
      return `<tr class="${yo ? "caja-yo" : ""}" ${yo ? 'id="caja-yo"' : ""}><th class="caja-nom">${nombre}</th>${montos}</tr>`;
    }).join("");

    const nombresInv = [...new Set(ingresos.filter((x) => x.invitado).map((x) => x.invitado))]
      .sort((a, b) => a.localeCompare(b, "es"));
    const filasInv = nombresInv.map((nombre) => {
      const montos = MESES.map((m) => {
        const fila = ingresos.find((x) => x.invitado === nombre && x.mes === m.n);
        return celdaNum(fila?.monto, `data-aporte data-invitado="${esc(nombre)}" data-mes="${m.n}" data-monto="${fila ? fila.monto : ""}"`);
      }).join("");
      return `<tr><th class="caja-nom">${esc(nombre)}</th>${montos}</tr>`;
    }).join("");

    const conceptos = [...new Set(egresos.map((x) => x.concepto))].sort((a, b) => a.localeCompare(b, "es"));
    const filasEgr = (conceptos.length ? conceptos : ["Cancha"]).map((concepto) => {
      const montos = MESES.map((m) => {
        const fila = egresos.find((x) => x.concepto === concepto && x.mes === m.n);
        return celdaNum(fila?.monto, `data-egreso data-concepto="${esc(concepto)}" data-mes="${m.n}" data-monto="${fila ? fila.monto : ""}"`);
      }).join("");
      return `<tr><th class="caja-nom">${esc(concepto)}</th>${montos}</tr>`;
    }).join("");

    const thMeses = MESES.map((m) => `<th>${m.nom}</th>`).join("");
    const clsBal = (n) => (n > 0 ? "pos" : n < 0 ? "neg" : "");

    raiz.innerHTML = `
      <div class="adm-cab">
        <div><h1 class="title">Caja del <span>equipo</span></h1>
          <p class="caja-sub">${ANIO} · ${NOMBRE_MES[MESES[0].n]} a diciembre${esAdmin ? " · podés cargar aportes y egresos" : ""}</p></div>
        ${esAdmin ? `<div class="caja-acciones">
          <button class="btn" data-nuevo-aporte>${ico("mas")} Cargar aporte</button>
          <button class="btn ghost" data-nuevo-egreso>${ico("mas")} Cargar egreso</button>
        </div>` : ""}
      </div>
      ${lista.length > 1 ? `<div class="asi-meses-sel" role="group" aria-label="Elegir año"><span>Año:</span>${lista.map((a) =>
        `<button type="button" class="chip${a === ANIO ? " on" : ""}" data-anio="${a}" aria-pressed="${a === ANIO}">${a}</button>`).join("")}</div>` : ""}
      ${avisoMio}

      <h2 class="grupo-ult">Balance</h2>
      <div class="caja-bloque"><div class="caja-tabla"><table>
        <thead><tr><th></th>${thMeses}</tr></thead>
        <tbody>
          <tr><th class="caja-nom">Ingresos</th>${ingPorMes.map((n) => `<td class="caja-num">${n ? plata(n) : ""}</td>`).join("")}</tr>
          <tr><th class="caja-nom">Egresos</th>${egrPorMes.map((n) => `<td class="caja-num">${n ? plata(n) : ""}</td>`).join("")}</tr>
          <tr class="caja-resaltar"><th class="caja-nom">Balance</th>${balPorMes.map((n, i) => `<td class="caja-num ${clsBal(n)}">${(ingPorMes[i] || egrPorMes[i]) ? plata(n) : ""}</td>`).join("")}</tr>
        </tbody>
      </table></div></div>
      <p class="caja-saldo">Saldo de caja${ANIO < anioHoy ? ` al cierre de ${ANIO}` : ""}: <b class="${clsBal(saldoFinal ?? 0)}">${saldoFinal == null ? "—" : plata(saldoFinal)}</b>${hayPrevios ? ` · incluye ${plata(saldoPrevio)} que venían de ${ANIO - 1}` : ""}</p>

      <div class="caja-tit">
        <h2 class="grupo-ult">Ingresos</h2>
        ${esAdmin ? `<div class="caja-export" role="group" aria-label="Exportar ingresos">
          <span>Exportar</span>
          <button type="button" class="btn ghost" data-exportar="pdf">${ico("descargar")} PDF</button>
          <button type="button" class="btn ghost" data-exportar="csv">${ico("descargar")} CSV</button>
        </div>` : ""}
      </div>
      <p class="caja-ayuda caja-leyenda"><span class="caja-debe">falta</span> aporte pendiente · <span class="caja-nocorr">—</span> no le correspondía (todavía no estaba en el equipo) · en diciembre y enero no hay aporte${esAdmin ? " · tocá un nombre para cambiar desde cuándo aporta" : ""}</p>
      <div class="caja-bloque"><div class="caja-tabla"><table>
        <thead><tr><th>Jugador</th>${thMeses}</tr></thead>
        <tbody>
          ${filasJug || `<tr><td colspan="${MESES.length + 1}" class="caja-vacio">Sin jugadores</td></tr>`}
          <tr class="caja-sep"><th colspan="${MESES.length + 1}">Jugador invitado</th></tr>
          ${filasInv || `<tr><td colspan="${MESES.length + 1}" class="caja-vacio">Todavía no hay invitados cargados</td></tr>`}
          <tr class="caja-resaltar"><th class="caja-nom">Total</th>${ingPorMes.map((n) => `<td class="caja-num">${n ? plata(n) : ""}</td>`).join("")}</tr>
        </tbody>
      </table></div></div>

      <h2 class="grupo-ult">Egresos</h2>
      <div class="caja-bloque"><div class="caja-tabla"><table>
        <thead><tr><th>Gasto</th>${thMeses}</tr></thead>
        <tbody>
          ${filasEgr}
          <tr class="caja-resaltar"><th class="caja-nom">Total</th>${egrPorMes.map((n) => `<td class="caja-num">${n ? plata(n) : ""}</td>`).join("")}</tr>
        </tbody>
      </table></div></div>`;
    fijarMeses();
  }

  function fijarMeses() {
    const movil = window.matchMedia("(max-width: 800px)").matches;
    const nav = document.querySelector("header.nav");
    const top = nav ? nav.getBoundingClientRect().height : 62;
    raiz.querySelectorAll(".caja-bloque").forEach((bloque) => {
      const caja = bloque.querySelector(".caja-tabla");
      const table = caja.querySelector("table");
      const cabeza = table.tHead;
      let pin = bloque.querySelector(".caja-meses");
      if (!movil) {
        if (pin) pin.remove();
        table.querySelector("colgroup.caja-anchos")?.remove();
        cabeza.style.visibility = "";
        table.style.tableLayout = "";
        table.style.width = "";
        [...cabeza.rows[0].cells].forEach((c) => { c.style.width = ""; });
        return;
      }
      if (!pin) {
        pin = document.createElement("div");
        pin.className = "caja-meses";
        const clon = document.createElement("table");
        clon.appendChild(cabeza.cloneNode(true));
        pin.appendChild(clon);
        caja.before(pin);
        caja.addEventListener("scroll", () => { pin.scrollLeft = caja.scrollLeft; }, { passive: true });
      }
      pin.style.top = top + "px";
      const clon = pin.querySelector("table");
      cabeza.style.visibility = "visible";
      table.style.tableLayout = "auto";
      table.style.width = "";
      [...cabeza.rows[0].cells].forEach((c) => { c.style.width = ""; });
      const origen = [...cabeza.rows[0].cells];
      const anchos = origen.map((c) => c.getBoundingClientRect().width);
      const total = anchos.reduce((a, b) => a + b, 0);
      let cols = table.querySelector("colgroup.caja-anchos");
      if (!cols) {
        cols = document.createElement("colgroup");
        cols.className = "caja-anchos";
        table.insertBefore(cols, table.firstChild);
      }
      cols.innerHTML = anchos.map((w) => `<col style="width:${w}px">`).join("");
      table.style.tableLayout = "fixed";
      table.style.width = total + "px";
      clon.style.tableLayout = "fixed";
      clon.style.width = total + "px";
      const dest = [...clon.tHead.rows[0].cells];
      anchos.forEach((w, i) => {
        origen[i].style.width = w + "px";
        dest[i].style.width = w + "px";
      });
      cabeza.style.visibility = "collapse";
      pin.scrollLeft = caja.scrollLeft;
    });
  }

  if (!fijarMeses.listo) {
    fijarMeses.listo = true;
    window.addEventListener("resize", fijarMeses);
    window.matchMedia("(max-width: 800px)").addEventListener("change", fijarMeses);
  }

  // Con más de un año para elegir, el formulario aclara en cuál se está cargando
  const textoMesForm = () => (anios().length > 1 ? `Mes de ${ANIO}` : "Mes");
  function formAporte({ id, invitado, mes, monto } = {}) {
    const optsJug = jugadores.map((j) => `<option value="${j.id}" ${j.id === Number(id) ? "selected" : ""}>${esc(j.nombre)}</option>`).join("");
    const optsMes = MESES.map((m) => `<option value="${m.n}" ${m.n === Number(mes) ? "selected" : ""}>${m.nom}</option>`).join("");
    const tipo = invitado ? "invitado" : "jugador";
    const m = abrirModal(`
      <div class="quiz-top"><span>${monto ? "Editar aporte" : "Cargar aporte"}</span><button class="quiz-x" data-cerrar aria-label="Cerrar">${ico("cerrar")}</button></div>
      <form class="adm-form" novalidate>
        <label>Quién
          <select name="tipo">
            <option value="jugador" ${tipo === "jugador" ? "selected" : ""}>Jugador del equipo</option>
            <option value="invitado" ${tipo === "invitado" ? "selected" : ""}>Jugador invitado</option>
          </select>
        </label>
        <label data-campo="jugador">Jugador<select name="jugador_id"><option value="">Elegí…</option>${optsJug}</select></label>
        <label data-campo="invitado" hidden>Nombre del invitado<input name="invitado" value="${esc(invitado || "")}" placeholder="Ej: Tonga"></label>
        <div class="adm-fila">
          <label>${textoMesForm()}<select name="mes">${optsMes}</select></label>
          <label>Monto<input name="monto" type="number" min="0" step="1" value="${monto || ""}" placeholder="300"></label>
        </div>
        <p class="caja-ayuda">Dejá el monto en 0 para borrar ese aporte.</p>
        <small class="adm-error" aria-live="polite"></small>
        <div class="adm-botones"><button type="button" class="btn ghost" data-cerrar>Cancelar</button><button class="btn" type="submit">Guardar</button></div>
      </form>`);
    const f = m.querySelector("form"), err = f.querySelector(".adm-error");
    const syncTipo = () => {
      const inv = f.tipo.value === "invitado";
      f.querySelector('[data-campo="jugador"]').hidden = inv;
      f.querySelector('[data-campo="invitado"]').hidden = !inv;
    };
    syncTipo();
    f.tipo.addEventListener("change", syncTipo);
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); err.textContent = "";
      const mesN = Number(f.mes.value), montoN = f.monto.value === "" ? 0 : Number(f.monto.value);
      if (!Number.isFinite(montoN) || montoN < 0) return (err.textContent = "El monto no es válido.");
      let jugador_id = null, inv = null;
      if (f.tipo.value === "jugador") {
        jugador_id = f.jugador_id.value ? Number(f.jugador_id.value) : null;
        if (!jugador_id) return (err.textContent = "Elegí el jugador.");
      } else {
        inv = f.invitado.value.trim();
        if (!inv) return (err.textContent = "Escribí el nombre del invitado.");
      }
      const boton = f.querySelector('[type="submit"]'); boton.disabled = true;
      try {
        await rpc("guardar_caja_ingreso", { p_anio: ANIO, p_mes: mesN, p_monto: montoN || null, p_jugador_id: jugador_id, p_invitado: inv });
        m.remove(); await cargar();
      } catch (er) { err.textContent = er.message; boton.disabled = false; }
    });
  }

  function formEgreso({ concepto, mes, monto } = {}) {
    const optsMes = MESES.map((m) => `<option value="${m.n}" ${m.n === Number(mes) ? "selected" : ""}>${m.nom}</option>`).join("");
    const m = abrirModal(`
      <div class="quiz-top"><span>${monto ? "Editar egreso" : "Cargar egreso"}</span><button class="quiz-x" data-cerrar aria-label="Cerrar">${ico("cerrar")}</button></div>
      <form class="adm-form" novalidate>
        <label>Concepto<input name="concepto" value="${esc(concepto || "Cancha")}" placeholder="Ej: Cancha" list="caja-conceptos"></label>
        <datalist id="caja-conceptos">${[...new Set(egresos.map((x) => x.concepto))].map((c) => `<option value="${esc(c)}">`).join("")}</datalist>
        <div class="adm-fila">
          <label>${textoMesForm()}<select name="mes">${optsMes}</select></label>
          <label>Monto<input name="monto" type="number" min="0" step="1" value="${monto || ""}" placeholder="5000"></label>
        </div>
        <p class="caja-ayuda">Dejá el monto en 0 para borrar ese egreso.</p>
        <small class="adm-error" aria-live="polite"></small>
        <div class="adm-botones"><button type="button" class="btn ghost" data-cerrar>Cancelar</button><button class="btn" type="submit">Guardar</button></div>
      </form>`);
    const f = m.querySelector("form"), err = f.querySelector(".adm-error");
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); err.textContent = "";
      const conceptoTxt = f.concepto.value.trim(), mesN = Number(f.mes.value), montoN = f.monto.value === "" ? 0 : Number(f.monto.value);
      if (!conceptoTxt) return (err.textContent = "Escribí el concepto.");
      if (!Number.isFinite(montoN) || montoN < 0) return (err.textContent = "El monto no es válido.");
      const boton = f.querySelector('[type="submit"]'); boton.disabled = true;
      try {
        await rpc("guardar_caja_egreso", { p_anio: ANIO, p_mes: mesN, p_concepto: conceptoTxt, p_monto: montoN || null });
        m.remove(); await cargar();
      } catch (er) { err.textContent = er.message; boton.disabled = false; }
    });
  }

  // ---- Desde cuándo aporta (solo admin) ----
  function formDesde(j) {
    const actual = j.caja_exento ? "exento" : claveDesde(j);
    const lista = anios();
    const opts = lista.flatMap((a) => mesesDe(a).map((m) => {
      const v = claveMes(a, m.n);
      return `<option value="${v}" ${v === actual ? "selected" : ""}>Desde ${m.nom.toLowerCase()}${lista.length > 1 ? ` de ${a}` : ""}${v === INICIO ? " (desde que arrancó la caja)" : ""}</option>`;
    })).join("");
    const m = abrirModal(`
      <div class="quiz-top"><span>${esc(j.nombre)}</span><button class="quiz-x" data-cerrar aria-label="Cerrar">${ico("cerrar")}</button></div>
      <form class="adm-form" novalidate>
        <label>¿Desde cuándo aporta?
          <select name="desde">${opts}<option value="exento" ${actual === "exento" ? "selected" : ""}>No aporta</option></select>
        </label>
        <p class="caja-ayuda">Los meses de antes no se cuentan como deuda.</p>
        <small class="adm-error" aria-live="polite"></small>
        <div class="adm-botones"><button type="button" class="btn ghost" data-cerrar>Cancelar</button><button class="btn" type="submit">Guardar</button></div>
      </form>`);
    const f = m.querySelector("form"), err = f.querySelector(".adm-error");
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); err.textContent = "";
      const v = f.desde.value, exento = v === "exento";
      const cuerpo = { caja_exento: exento, caja_desde: exento || v === INICIO ? null : `${v}-01` };
      const boton = f.querySelector('[type="submit"]'); boton.disabled = true;
      try {
        const r = await pedir(`jugadores?id=eq.${j.id}&select=id`, { method: "PATCH", body: JSON.stringify(cuerpo) });
        if (!r.ok) throw new Error(`No se pudo guardar (error ${r.status}).`);
        m.remove(); await cargar();
      } catch (er) { err.textContent = er.message; boton.disabled = false; }
    });
  }

  // ---- Exportar ingresos: CSV (planilla) o PDF (informe para imprimir / guardar) ----
  const hoyTexto = () => new Date().toLocaleDateString("es-UY", { day: "numeric", month: "long", year: "numeric" });
  const fechaArchivo = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const textoMes = (m) => ({ pago: String(m.monto), debe: "falta", antes: "no corresponde", exento: "no aporta", receso: "sin aporte", futuro: "" }[m.est]);

  function exportarCsv() {
    const filas = resumenJugadores();
    const campo = (v) => { const s = String(v ?? ""); return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const lineas = [
      ["Jugador", "Aporta", ...MESES.map((m) => m.nom), "Pagado", "Meses que faltan", "Faltan", "Deuda estimada"],
      ...filas.map((r) => [r.j.nombre, textoDesde(r.j), ...r.meses.map(textoMes), r.pagado, r.faltan.length,
        r.faltan.map((m) => m.nom).join(", "), r.deuda]),
      ["Total", "", ...MESES.map((m) => filas.reduce((s, r) => s + r.meses.find((x) => x.n === m.n).monto, 0)),
        filas.reduce((s, r) => s + r.pagado, 0), filas.reduce((s, r) => s + r.faltan.length, 0), "", filas.reduce((s, r) => s + r.deuda, 0)],
    ];
    // ";" y BOM: Excel en español lo abre en columnas y con los tildes bien
    const csv = "\uFEFF" + lineas.map((l) => l.map(campo).join(";")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `caja-aportes-${ANIO}-${fechaArchivo()}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function exportarPdf() {
    const filas = resumenJugadores();
    const ventana = window.open("", "_blank");
    if (!ventana) { alert("El navegador bloqueó la ventana del PDF. Permití las ventanas emergentes para este sitio."); return; }
    const alDia = filas.filter((r) => !r.faltan.length && !r.j.caja_exento).length;
    const conDeuda = filas.filter((r) => r.faltan.length);
    const deudaTotal = filas.reduce((s, r) => s + r.deuda, 0);
    const celda = (m) => ({ pago: `<td class="pago">${plata(m.monto)}</td>`, debe: `<td class="debe">falta</td>`,
      antes: `<td class="nc">—</td>`, exento: `<td class="nc">—</td>`, receso: `<td class="nc">—</td>`, futuro: `<td></td>` }[m.est]);
    const detalle = filas.map((r) => `
      <section class="jug ${r.faltan.length ? "con-deuda" : "ok"}">
        <h3>${esc(r.j.nombre)} <small>${esc(textoDesde(r.j))}</small></h3>
        ${r.j.caja_exento ? `<p>No aporta.</p>` : `
        <p><b>Pagó:</b> ${r.meses.filter((m) => m.est === "pago").map((m) => `${m.nom} ($${plata(m.monto)})`).join(", ") || "nada todavía"}${r.pagado ? ` · total $${plata(r.pagado)}` : ""}</p>
        <p class="${r.faltan.length ? "falta" : "aldia"}"><b>${r.faltan.length ? `Le falta${r.faltan.length > 1 ? "n" : ""}:` : "Al día"}</b> ${r.faltan.map((m) => `${m.nom} (≈ $${plata(r.ref[m.n])})`).join(", ")}${r.faltan.length > 1 ? ` · ≈ $${plata(r.deuda)}` : ""}</p>
        ${r.meses.some((m) => m.est === "antes") ? `<p class="nota">${esc(r.meses.filter((m) => m.est === "antes").map((m) => m.nom).join(", "))}: no le correspondía, todavía no estaba en el equipo.</p>` : ""}`}
      </section>`).join("");
    ventana.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <title>Caja Escándalo · Aportes ${ANIO} · ${fechaArchivo()}</title>
      <style>
        @page{size:A4;margin:14mm}
        *{box-sizing:border-box}
        body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1b1b24;margin:0;padding:20px;font-size:12px;background:#fff}
        header{display:flex;align-items:center;gap:14px;border-bottom:3px solid #b44cff;padding-bottom:12px;margin-bottom:14px}
        header img{width:54px;height:54px;object-fit:contain}
        h1{font-size:20px;margin:0}
        header p{margin:2px 0 0;color:#666}
        .resumen{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 16px}
        .resumen div{flex:1;min-width:120px;border:1px solid #e3e3ea;border-radius:8px;padding:8px 10px}
        .resumen b{display:block;font-size:18px}
        .resumen .rojo b{color:#c4204a}
        .tabla{overflow-x:auto;margin-bottom:6px}
        table{width:100%;border-collapse:collapse}
        th,td{border:1px solid #e3e3ea;padding:4px 5px;text-align:center}
        thead th{background:#f3eefc;font-size:10.5px;text-transform:uppercase;letter-spacing:.03em}
        tbody th{text-align:left;font-weight:600;white-space:nowrap}
        td.pago{color:#1b1b24}
        td.debe{background:#fde7ec;color:#c4204a;font-weight:700}
        td.nc{color:#aaa;background:#f7f7f9}
        td.num{font-weight:700}
        .leyenda{color:#666;font-size:10.5px;margin:0 0 18px}
        h2{font-size:15px;margin:18px 0 8px;color:#6b2bb0}
        .detalle{columns:2;column-gap:14px}
        .jug{break-inside:avoid;border:1px solid #e3e3ea;border-left:4px solid #2f9e5b;border-radius:6px;padding:7px 10px;margin:0 0 9px}
        .jug.con-deuda{border-left-color:#c4204a}
        .jug h3{margin:0 0 3px;font-size:13px}
        .jug h3 small{font-weight:400;color:#777;font-size:11px}
        .jug p{margin:2px 0}
        .falta{color:#c4204a}
        .aldia{color:#2f9e5b}
        .nota{color:#888;font-size:10.5px}
        .barra{position:sticky;top:0;display:flex;gap:10px;justify-content:flex-end;margin:-20px -20px 14px;padding:10px 20px;background:#f3eefc}
        .barra button{font:inherit;font-weight:700;border:0;border-radius:99px;padding:8px 18px;background:#b44cff;color:#fff;cursor:pointer}
        @media print{.barra{display:none}body{padding:0}}
        @media (max-width:600px){.detalle{columns:1}table{font-size:10px}th,td{padding:3px 2px}}
      </style></head><body>
      <div class="barra"><button type="button">Guardar como PDF / imprimir</button></div>
      <header><img src="${location.origin}/assets/logos/logo.webp" alt="">
        <div><h1>Caja del equipo · Aportes ${ANIO}</h1><p>Escándalo Ultimate · actualizado al ${esc(hoyTexto())}</p></div></header>
      <div class="resumen">
        <div><b>${alDia}</b>al día</div>
        <div class="rojo"><b>${conDeuda.length}</b>con meses pendientes</div>
        <div class="rojo"><b>$${plata(deudaTotal)}</b>deuda estimada</div>
        <div><b>$${plata(filas.reduce((s, r) => s + r.pagado, 0))}</b>aportado</div>
      </div>
      <div class="tabla"><table>
        <thead><tr><th>Jugador</th>${MESES.map((m) => `<th>${m.nom.slice(0, 3)}</th>`).join("")}<th>Faltan</th><th>Deuda ≈</th></tr></thead>
        <tbody>${filas.map((r) => `<tr><th>${esc(r.j.nombre)}</th>${r.meses.map(celda).join("")}<td class="num">${r.faltan.length || ""}</td><td class="num">${r.deuda ? "$" + plata(r.deuda) : ""}</td></tr>`).join("")}</tbody>
      </table></div>
      <p class="leyenda"><b>falta</b>: aporte pendiente · <b>—</b>: no le correspondía (todavía no estaba en el equipo, o no aporta). En diciembre y enero no hay aporte porque no se paga cancha. La deuda es estimada con el aporte más común de cada mes.</p>
      <h2>Detalle por jugador</h2>
      <div class="detalle">${detalle}</div>
      </body></html>`);
    ventana.document.close();
    // Sin scripts dentro de la ventana (la política de seguridad del sitio no los deja): se manejan desde acá.
    // En compu abre directo el diálogo; en el celular queda el botón de arriba.
    ventana.document.querySelector(".barra button").addEventListener("click", () => ventana.print());
    if (!matchMedia("(pointer:coarse)").matches) {
      const imprimir = () => setTimeout(() => ventana.print(), 300);
      if (ventana.document.readyState === "complete") imprimir(); else ventana.addEventListener("load", imprimir);
    }
  }

  raiz.addEventListener("click", (e) => {
    const exp = e.target.closest("[data-exportar]");
    if (exp && esAdmin) return exp.dataset.exportar === "csv" ? exportarCsv() : exportarPdf();
    const anio = e.target.closest("[data-anio]");
    if (anio) {
      if (Number(anio.dataset.anio) !== ANIO) cargar(Number(anio.dataset.anio)).catch((er) => vacio(`No se pudo cargar la caja: ${esc(er.message)}`));
      return;
    }
    const nom = e.target.closest("[data-desde]");
    if (nom && esAdmin) { const j = jugadores.find((x) => x.id === Number(nom.dataset.desde)); if (j) formDesde(j); return; }
    if (e.target.closest("[data-nuevo-aporte]")) return formAporte({});
    if (e.target.closest("[data-nuevo-egreso]")) return formEgreso({});
    const cel = e.target.closest(".caja-edit");
    if (!cel || !esAdmin) return;
    if (cel.hasAttribute("data-aporte")) {
      return formAporte({
        id: cel.dataset.id || "",
        invitado: cel.dataset.invitado || "",
        mes: cel.dataset.mes,
        monto: cel.dataset.monto,
      });
    }
    if (cel.hasAttribute("data-egreso")) {
      return formEgreso({ concepto: cel.dataset.concepto, mes: cel.dataset.mes, monto: cel.dataset.monto });
    }
  });

  // La base devuelve de a 1000 filas como máximo: se piden todas las páginas
  async function pedirTodo(ruta) {
    const todo = [];
    for (let desde = 0; ; desde += 1000) {
      const r = await pedir(`${ruta}&limit=1000&offset=${desde}`);
      if (!r.ok) throw new Error("No se pudo leer la caja.");
      const parte = await r.json();
      todo.push(...parte);
      if (parte.length < 1000) return todo;
    }
  }
  let pedido = 0;
  async function cargar(anio = ANIO) {
    const este = ++pedido;
    const [js, ing, egr, ingAntes, egrAntes] = await Promise.all([
      pedirTodo("jugadores?select=id,slug,nombre,apodo,activo,caja_desde,caja_exento&activo=eq.true&order=nombre.asc,id.asc"),
      pedirTodo(`caja_ingresos?select=*&anio=eq.${anio}&order=mes.asc,id.asc`),
      pedirTodo(`caja_egresos?select=*&anio=eq.${anio}&order=mes.asc,id.asc`),
      pedirTodo(`caja_ingresos?select=anio,mes,monto,jugador_id&anio=lt.${anio}&order=id.asc`),
      pedirTodo(`caja_egresos?select=monto&anio=lt.${anio}&order=id.asc`),
    ]);
    if (este !== pedido) return;   // mientras cargaba se eligió otro año
    ANIO = anio; MESES = mesesDe(anio);
    jugadores = js; ingresos = ing; egresos = egr;
    previos = { ingresos: ingAntes, egresos: egrAntes };
    pintar();
  }

  (async () => {
    if (typeof SUPABASE === "undefined" || !SUPABASE) return vacio("La caja todavía no está disponible en el sitio publicado.");
    if (!(await Sesion.token())) { location.href = "/login"; return; }
    try {
      esAdmin = (await Sesion.rol()) === "admin";
      await cargar();
    } catch (e) { vacio(`No se pudo cargar la caja: ${esc(e.message)}`); }
  })();
})();
