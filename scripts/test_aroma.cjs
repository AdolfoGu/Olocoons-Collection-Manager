"use strict";
const fs=require("node:fs");
const source=fs.readFileSync("android/app/src/main/assets/app.js","utf8");
const catalog=JSON.parse(fs.readFileSync("data/catalog.json","utf8"));
function test(source,catalog){
const assert = (condition, message) => { if(!condition) throw new Error(message); };
function between(a,b){
  const start=source.indexOf(a),end=source.indexOf(b,start+1);
  assert(start>=0&&end>start,"No se encontró código bajo prueba: "+a);
  return source.slice(start,end);
}
new Function(source);
const data={generations:Object.keys(catalog.generations).map(id=>({id,name:id,year:Number(id.slice(-4)),entries:catalog.records.filter(x=>x.generation===id)}))};
const model=between("  const simpleCatalog","  const media");
const sections=between("  function sections(","  function pieceGrid(");
const checklist=between("  function checklistGroups(","  function checklistPage(");
const names=between("  function profileName(","  function profileAvatar(");
const backup=between("  function parseBackup(","  function compare(");
const run=new Function("data","catalog",model+`
  const A=G.flatMap(z=>z.allItems),V=G.flatMap(z=>z.items),archivedIds=new Set(catalog.archived_records.map(x=>x.id));
  let g=G.find(z=>z.id==="bosque-2010"),sub=0,filter=0,checklistScope=0;
  const s={ids:["bosque-2010/pequena/ciado"],profileName:"Ada Luna"},on=x=>s.ids.includes(x.id),now=()=>"fecha";
  const validId=id=>A.some(x=>x.id===id)||archivedIds.has(id);
  const Olocoons={profilePhoto:()=>"/9j/",validBackupAvatar:p=>p===""||p==="/9j/"};
  `+sections+checklist+names+backup+`
  const result={counts:G.map(z=>z.items.length),total:V.length,unique:new Set(A.map(x=>x.id)).size===A.length,groups:sections(g).map(z=>z.items.length)};
  result.small=shownItems().length;sub=1;result.large=shownItems().length;
  filter=1;result.largeOwned=shownItems().length;sub=0;result.smallOwned=shownItems().length;
  result.scopes=[];for(const scope of [0,2,3,4]){checklistScope=scope;const groups=checklistGroups();result.scopes.push({n:checklistItems().length,headers:checklistLayout(groups,172,4,244,14).headers.length});}
  result.initials=[profileInitials("Ada Luna"),profileInitials("")];
  result.v1=JSON.parse(createBackup(false));result.v2=JSON.parse(createBackup(true));
  result.validV1=!!parseBackup(JSON.stringify(result.v1));result.validV2=!!parseBackup(JSON.stringify(result.v2));
  result.invalid=[null,"{",JSON.stringify({...result.v1,ids:["unknown"]}),JSON.stringify({...result.v1,ids:[s.ids[0],s.ids[0]]}),JSON.stringify({...result.v2,profile:{name:"Ada",photo:"invalid"}}),JSON.stringify({...result.v1,version:99}),JSON.stringify({...result.v2,profile:{name:"x".repeat(61),photo:""}}),"x".repeat(2000001)].every(x=>parseBackup(x)===null);
  result.legacy=!!parseBackup(JSON.stringify({...result.v1,ids:[catalog.archived_records[0].id]}));
  return result;`)(data,catalog);
assert(JSON.stringify(run.counts)==="[20,21,20,23,23,21,21]"&&run.total===149&&run.unique,"Catálogo clásico");
assert(JSON.stringify(run.groups)==="[12,9]"&&run.small===12&&run.large===9&&run.largeOwned===0&&run.smallOwned===1,"Presentaciones independientes");
assert(JSON.stringify(run.scopes)==='[{"n":21,"headers":2},{"n":20,"headers":2},{"n":12,"headers":0},{"n":9,"headers":0}]',"Exportación por presentación");
assert(JSON.stringify(run.initials)==='["AL","MC"]',"Iniciales");
assert(run.v1.version===1&&!run.v1.profile&&run.v2.version===2&&run.v2.profile.name==="Ada Luna"&&run.validV1&&run.validV2&&run.legacy&&run.invalid,"Compatibilidad y rechazo SAV");
return run;
}
const result=test(source,catalog);
console.log("AROMA: catálogo, presentaciones, checklist, perfil y SAV OK ("+result.total+" piezas)");
