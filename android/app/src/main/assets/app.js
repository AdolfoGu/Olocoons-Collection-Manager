"use strict";
const $ = id => document.getElementById(id);
let selected = null;
const media = window.catalogMedia || Object.create(null);
if (Object.values(media).some(a=>a.rights==="pendiente")) {
  const warning = document.createElement("p");
  warning.className="muted"; warning.textContent="Vista previa privada de imágenes · fuentes y derechos pendientes · no distribuir";
  document.querySelector("footer").append(warning);
}
function visual(key, label, cssClass) {
  const info = media[key];
  const box = node("div",undefined,cssClass);
  const fallback = node("span",label,"image-placeholder");
  box.append(fallback);
  if (info && /^catalog-media\/[a-f0-9]{64}\.(png|jpg|webp)$/.test(info.path)) {
    const img = node("img"); img.alt = label; img.loading="lazy";
    img.addEventListener("load",()=>{fallback.hidden=true;});
    img.addEventListener("error",()=>{img.hidden=true;fallback.hidden=false;});
    img.src=info.path; box.append(img);
  }
  return box;
}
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
      const picture=visual(e.id,"Sin imagen","record-image");
      const art=media[e.id];
      const info = node("div",undefined,"catalog-info");
      info.append(node("strong",e.name),node("span",kinds[e.kind]+" · "+(e.status==="documentada"?"Documentada":"Por confirmar"),"muted"));
      const details = node("details"); details.append(node("summary","Fuente y notas"),node("p",e.note,"muted"),node("p",e.source,"source"));
      if (art) {
        info.append(node("span",art.kind==="foto"?"Fotografía de referencia":"Ilustración de referencia","muted"));
        details.append(node("p",art.credit+" · "+(art.rights==="pendiente"?"Origen y derechos pendientes":art.rights),"muted"),node("p",art.source,"source"));
      }
      item.append(picture,info,details); results.append(item);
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
    const cover = visual("cover/"+g.id,String(g.year)+" · Portada pendiente","cover");
    const body = node("div",undefined,"body");
    body.append(node("strong",g.name),node("span",g.piece_count+" piezas · "+g.reference_count+" referencias"),node("span","Ver catálogo ›"));
    if(media["cover/"+g.id]) body.append(node("span",media["cover/"+g.id].rights==="pendiente"?"Portada en revisión":"Portada: "+media["cover/"+g.id].credit));
    card.append(cover,body);
    card.addEventListener("click",()=>openGeneration(g));
    $("grid").append(card);
  }
} catch(e) { $("error").textContent = "No se pudo cargar el catálogo local. " + e.message; }
