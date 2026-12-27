// Rankings internos del quiz y del minijuego: solo para jugadores con cuenta.
// Guarda con la función guardar_puntaje de la base y lee la tabla con ranking()
// (la tabla de puntajes no se puede leer directo; ver supabase/migrations/20261227010000_rankings.sql).
(() => {
  const conCuenta = () => typeof SUPABASE !== "undefined" && SUPABASE && typeof Sesion !== "undefined" && Sesion.actual && !!Sesion.actual();
  const rpc = async (fn, cuerpo) => {
    const r = await fetch(`${SUPABASE.url}/rest/v1/rpc/${fn}`, { method: "POST", headers: await Sesion.headers(), body: JSON.stringify(cuerpo) });
    if (!r.ok) throw new Error(`${fn}: ${r.status}`);
    return r.status === 204 ? null : r.json();
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const MEDALLAS = ["🥇", "🥈", "🥉"];

  // Lista de posiciones: los primeros `max` y, si quedaste más abajo, también tu fila
  function tabla(lista, max = 10) {
    if (!lista || !lista.length) return `<p class="ranking-vacio">Todavía nadie tiene puntaje acá. ¡Estrenalo!</p>`;
    const filas = lista.map((x, i) => ({ ...x, pos: i + 1 }));
    let ver = filas.slice(0, max);
    const yo = filas.find((f) => f.yo);
    if (yo && yo.pos > max) ver = [...ver, null, yo];
    return `<ol class="ranking-lista">${ver.map((f) => !f ? `<li class="rk-sep" aria-hidden="true">…</li>` : `
      <li class="${f.yo ? "yo" : ""}">
        <span class="rk-pos">${f.pos <= 3 ? MEDALLAS[f.pos - 1] : f.pos}</span>
        <span class="rk-ini" aria-hidden="true">${esc(Array.from(f.apodo || f.nombre)[0] || "?")}</span>
        <span class="rk-nom" translate="no">${esc(f.apodo || String(f.nombre).split(" ")[0])}</span>
        <b class="rk-pts">${f.puntos}${f.total ? `<small>/${f.total}</small>` : ""}</b>
      </li>`).join("")}</ol>`;
  }

  // Pinta el ranking dentro de `zona` (muestra "Cargando…" mientras tanto)
  async function mostrar(zona, juego, nivel = 0, max = 10) {
    zona.innerHTML = `<p class="ranking-cargando">Cargando…</p>`;
    try { zona.innerHTML = tabla(await rpc("ranking", { p_juego: juego, p_nivel: nivel }), max); }
    catch (e) { zona.innerHTML = `<p class="ranking-vacio">No se pudo cargar el ranking.</p>`; }
  }

  window.Ranking = {
    disponible: conCuenta,
    guardar: (juego, nivel, puntos, total = null) => conCuenta()
      ? rpc("guardar_puntaje", { p_juego: juego, p_nivel: nivel, p_puntos: puntos, p_total: total }).catch(() => {})
      : Promise.resolve(),
    mostrar,
  };
})();
