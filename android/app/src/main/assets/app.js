"use strict";
const $ = id => document.getElementById(id);
let selected = null;
const kinds = {figura:"Figura",llavero:"Llavero",megacoco:"Megacoco",personaje:"Personaje",candidato:"Candidato"};
const normalize = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function node(tag, text, cls) {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function theme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("theme").textContent = dark ? "Claro" : "Oscuro";
}
function openGeneration(g) {
  selected = g.id;
  $("title").textContent = g.name;
  $("intro").textContent = String(g.year);
  $("grid").hidden = true;
  $("back").hidden = false;
  $("detail").hidden = false;
  const search = node("input");
  search.type = "search"; search.placeholder = "Buscar nombre o tipo"; search.setAttribute("aria-label","Buscar en esta generación");
  const filter = node("select"); filter.setAttribute("aria-label","Tipo de registro");
  for (const [value,label] of [["all","Todos"],["documentada","Piezas documentadas"],["referencia","Referencias pendientes"]]) {
    const option = node("option",label); option.value=value; filter.append(option);
  }
  const controls = node("div",undefined,"catalog-controls"); controls.append(search,filter);
  const results = node("div",undefined,"catalog-items");
  const count = node("p",undefined,"muted"); count.setAttribute("aria-live","polite");
  function render() {
    const q = normalize(search.value.trim());
    const entries = g.entries.filter(e => (filter.value === "all" || filter.value === e.status) && normalize(e.name+" "+kinds[e.kind]).includes(q));
    count.textContent = entries.length+" resultados";
    results.replaceChildren();
    for (const e of entries) {
      const item = node("article",undefined,"catalog-item");
      const info = node("div",undefined,"catalog-info");
      info.append(node("strong",e.name),node("span",kinds[e.kind]+" · "+(e.status==="documentada"?"Documentada":"Por confirmar"),"muted"));
      const details = node("details"); details.append(node("summary","Fuente y notas"),node("p",e.note,"muted"),node("p",e.source,"source"));
      item.append(info,details); results.append(item);
    }
    if (!entries.length) results.append(node("p","No hay registros para este filtro.","muted"));
  }
  search.addEventListener("input",render); filter.addEventListener("change",render);
  $("detail").replaceChildren(node("h2","Catálogo histórico"),node("p",g.piece_count+" piezas documentadas · "+g.reference_count+" referencias","muted"),node("p",g.research.note,"muted"),controls,count,results);
  render();
}
window.backToGenerations = () => {
  if (!selected) return false;
  selected = null;
  $("title").textContent = "Generaciones";
  $("intro").textContent = "Explora la historia de tu colección.";
  $("grid").hidden = false;
  $("back").hidden = true;
  $("detail").hidden = true;
  return true;
};
$("back").addEventListener("click",window.backToGenerations);
try {
  theme(Olocoons.dark());
  $("theme").addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme !== "dark";
    Olocoons.setDark(dark); theme(dark);
  });
  const data = JSON.parse(Olocoons.catalog());
  if (data.error) throw Error(data.error);
  for (const g of data.generations) {
    const card = node("button",undefined,"generation");
    const cover = node("div",undefined,"cover");
    cover.append(node("strong",String(g.year)),node("small","Portada pendiente"));
    const body = node("div",undefined,"body");
    body.append(node("strong",g.name),node("span",g.piece_count+" piezas · "+g.reference_count+" referencias"),node("span","Ver catálogo ›"));
    card.append(cover,body);
    card.addEventListener("click",()=>openGeneration(g));
    $("grid").append(card);
  }
} catch(e) { $("error").textContent = "No se pudo cargar el catálogo local. " + e.message; }
