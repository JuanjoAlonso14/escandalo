// Botón de menú del celular y pie de página (año, Instagram y mail) de las páginas que no lo arman por su cuenta.
(() => {
  const burger = document.querySelector("#burger"), menu = document.querySelector("#menu");
  if (burger && menu) {
    burger.onclick = () => menu.classList.toggle("open");
    menu.addEventListener("click", () => menu.classList.remove("open"));
  }
  const anio = document.querySelector("#year"), ig = document.querySelector("#ig"), mail = document.querySelector("#mail");
  if (anio) anio.textContent = new Date().getFullYear();
  if (typeof TEAM === "undefined") return;
  if (ig) ig.href = TEAM.instagram;
  if (mail) mail.href = "mailto:" + TEAM.email;
})();
