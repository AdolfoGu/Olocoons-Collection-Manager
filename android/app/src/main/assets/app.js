"use strict";
const $ = id => document.getElementById(id);
let selected = null;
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
  $("detail").replaceChildren(node("h2","Catálogo en preparación"),node("p","Las figuras y fotografías de esta generación se incorporarán tras verificar las fuentes.","muted"));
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
    body.append(node("strong",g.name),node("span","Ver catálogo ›"));
    card.append(cover,body);
    card.addEventListener("click",()=>openGeneration(g));
    $("grid").append(card);
  }
} catch(e) { $("error").textContent = "No se pudo cargar el catálogo local. " + e.message; }
