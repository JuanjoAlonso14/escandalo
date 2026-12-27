// "Agregar a mi calendario": las prácticas (se repiten todas las semanas) y los próximos torneos,
// para Google Calendar (un link por evento) o como archivo .ics (iPhone, Outlook, cualquier calendario).
// Se abre con cualquier botón [data-agenda]; data-agenda="<id de torneo>" muestra solo ese torneo.
// Usa TEAM.entrenamientos y TORNEOS (data.js o la base). La base guarda solo la hora de inicio de
// cada práctica: se anota de 2 horas.
(() => {
  const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const BYDAY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const HORAS_PRACTICA = 2;
  const UTC_UY = -3;   // Uruguay no cambia la hora: UTC−3 todo el año
  const SITIO = "https://escandaloultimate.com";
  const t = (s) => (window.Idioma ? Idioma.t(s) : s);   // en inglés, los eventos también
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const enUtc = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
  const dia = (iso) => iso.replaceAll("-", "");
  const diaSiguiente = (iso) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10).replaceAll("-", ""); };
  const hoyUy = () => new Date(Date.now() + UTC_UY * 3600e3).toISOString().slice(0, 10);
  const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const corta = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${d} ${MESES[m - 1]}`; };

  // La próxima vez que toca esa práctica (día y hora de Montevideo)
  function proxima(diaSemana, hora) {
    const wd = DIAS.indexOf(diaSemana);
    const [h, m] = String(hora).split(":").map(Number);
    if (wd < 0 || isNaN(h)) return null;
    const ahoraUy = new Date(Date.now() + UTC_UY * 3600e3);
    const d = new Date(Date.UTC(ahoraUy.getUTCFullYear(), ahoraUy.getUTCMonth(), ahoraUy.getUTCDate(), h - UTC_UY, m || 0));
    d.setUTCDate(d.getUTCDate() + ((wd - ahoraUy.getUTCDay() + 7) % 7));
    if (d.getTime() < Date.now()) d.setUTCDate(d.getUTCDate() + 7);
    return d;
  }

  function eventos(soloTorneo) {
    const lista = [];
    if (!soloTorneo && typeof TEAM !== "undefined") {
      for (const e of TEAM.entrenamientos || []) {
        const inicio = proxima(e.dia, e.hora);
        if (!inicio) continue;
        lista.push({
          id: "practica-" + BYDAY[DIAS.indexOf(e.dia)].toLowerCase(), grupo: "practicas",
          titulo: t("Práctica de Escándalo"), texto: `${e.dia} ${e.hora} · ${e.lugar}`, lugar: e.lugar,
          inicio, fin: new Date(inicio.getTime() + HORAS_PRACTICA * 3600e3), // la hora va en UTC, así que el día de la repetición también (21 h o más en Uruguay ya es el día siguiente en UTC)
          repite: `FREQ=WEEKLY;BYDAY=${BYDAY[inicio.getUTCDay()]}`,
          detalle: `${t("Práctica de Escándalo Ultimate.")}${e.mapa ? " " + t("Ubicación:") + " " + e.mapa : ""} ${SITIO}`,
        });
      }
    }
    if (typeof TORNEOS !== "undefined") {
      const hoy = hoyUy();
      for (const tor of TORNEOS) {
        if (!tor.desde || (tor.hasta || tor.desde) < hoy) continue;
        if (soloTorneo && tor.id !== soloTorneo) continue;
        lista.push({
          id: "torneo-" + tor.id, grupo: "torneos", titulo: `${tor.nombre} · Escándalo`,
          texto: `${tor.nombre.split(" · ")[0]} · ${corta(tor.desde)}${tor.hasta && tor.hasta !== tor.desde ? " – " + corta(tor.hasta) : ""}`,
          lugar: tor.lugar || "", desde: tor.desde, hasta: tor.hasta || tor.desde,
          detalle: `${t("Torneo de Escándalo Ultimate.")} ${SITIO}/torneo#${tor.id}`,
        });
      }
    }
    return lista;
  }

  const linkGoogle = (ev) => {
    const p = new URLSearchParams({ action: "TEMPLATE", text: ev.titulo, details: ev.detalle, location: ev.lugar,
      dates: ev.inicio ? `${enUtc(ev.inicio)}/${enUtc(ev.fin)}` : `${dia(ev.desde)}/${diaSiguiente(ev.hasta)}` });
    if (ev.repite) p.set("recur", "RRULE:" + ev.repite);
    return "https://calendar.google.com/calendar/render?" + p.toString();
  };

  // Archivo .ics (RFC 5545): textos escapados, líneas cortadas y fin de línea CRLF
  const textoIcs = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  const cortar = (linea) => { const c = Array.from(linea), out = []; for (let i = 0; i < c.length; i += 60) out.push((i ? " " : "") + c.slice(i, i + 60).join("")); return out.join("\r\n"); };
  function ics(lista) {
    const sello = enUtc(new Date());
    const lineas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Escandalo Ultimate//Calendario//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Escándalo Ultimate"];
    for (const ev of lista) {
      lineas.push("BEGIN:VEVENT", `UID:${ev.id}@escandaloultimate.com`, `DTSTAMP:${sello}`);
      if (ev.inicio) lineas.push(`DTSTART:${enUtc(ev.inicio)}`, `DTEND:${enUtc(ev.fin)}`);
      else lineas.push(`DTSTART;VALUE=DATE:${dia(ev.desde)}`, `DTEND;VALUE=DATE:${diaSiguiente(ev.hasta)}`);
      if (ev.repite) lineas.push("RRULE:" + ev.repite);
      lineas.push(`SUMMARY:${textoIcs(ev.titulo)}`, `LOCATION:${textoIcs(ev.lugar)}`, `DESCRIPTION:${textoIcs(ev.detalle)}`, "END:VEVENT");
    }
    lineas.push("END:VCALENDAR");
    return lineas.map(cortar).join("\r\n") + "\r\n";
  }
  function descargar(lista, nombre) {
    const url = URL.createObjectURL(new Blob([ics(lista)], { type: "text/calendar;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: nombre });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  // Ventana con la lista de eventos
  let modal = null, actuales = [];
  function abrir(soloTorneo) {
    actuales = eventos(soloTorneo);
    if (!modal) {
      modal = document.createElement("div");
      modal.className = "quiz-modal agenda-modal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-label", "Agregar a mi calendario");
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal || e.target.closest(".quiz-x")) { cerrar(); return; }
        const uno = e.target.closest("[data-ics]");
        if (uno) { const ev = actuales.find((x) => x.id === uno.dataset.ics); if (ev) descargar([ev], ev.id + ".ics"); return; }
        if (e.target.closest("[data-ics-todo]")) descargar(actuales, "escandalo-ultimate.ics");
      });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("open")) cerrar(); });
    }
    const fila = (ev) => `<li><span>${esc(ev.texto)}</span>
      <a class="chip" href="${esc(linkGoogle(ev))}" target="_blank" rel="noopener">Google</a>
      <button class="chip" type="button" data-ics="${esc(ev.id)}" aria-label="Descargar .ics: ${esc(ev.texto)}">.ics</button></li>`;
    const grupo = (clave, titulo) => { const l = actuales.filter((x) => x.grupo === clave); return l.length ? `<h4>${titulo}</h4><ul class="agenda-lista">${l.map(fila).join("")}</ul>` : ""; };
    const ico_ = (n) => (typeof ico === "function" ? ico(n) : "×");
    modal.innerHTML = `<div class="quiz-caja agenda-caja">
      <div class="quiz-top"><span>Agregar a mi calendario</span><button class="quiz-x" aria-label="Cerrar">${ico_("cerrar")}</button></div>
      ${actuales.length ? `<p class="agenda-ayuda">Con Google se abre tu Google Calendar. En iPhone u Outlook, usá el archivo .ics.</p>
      ${grupo("practicas", "Prácticas (todas las semanas)")}${grupo("torneos", "Próximos torneos")}
      <div class="quiz-fin"><button class="btn" type="button" data-ics-todo>${actuales.length > 1 ? "Descargar todo (.ics)" : "Descargar (.ics)"}</button></div>`
      : `<p class="agenda-ayuda">No hay nada para agendar por ahora.</p>`}
    </div>`;
    modal.classList.add("open");
    modal.querySelector(".quiz-x").focus();
  }
  function cerrar() { modal.classList.remove("open"); }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-agenda]");
    if (b) { e.preventDefault(); abrir(b.dataset.agenda || ""); }
  });
})();
