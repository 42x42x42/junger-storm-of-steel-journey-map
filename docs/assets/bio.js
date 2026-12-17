/* Biography: photographs of Ernst Jünger from Wikimedia Commons, grouped into life periods by the year taken. */
(function(){
"use strict";
const T = window.I18N, C = window.Commons, esc = C.esc;
const galleries = [...document.querySelectorAll(".gallery[data-from]")];
const undatedWrap = document.getElementById("undated");
const undatedGal = document.getElementById("undated-gallery");
const portrait = document.getElementById("portrait");
const isHim = (title,m) => /j(ü|u|ue)nger/i.test(title+" "+C.strip(m.ObjectName&&m.ObjectName.value)) && !/friedrich[ _]georg/i.test(title);

galleries.forEach(g=>g.innerHTML=`<div class="msg"><span class="spinner"></span>${esc(T.searching)}</div>`);

(async function(){
  const all=[], seen=new Set(); let ok=false;
  const add=arr=>{ for(const p of arr) if(!seen.has(p.key)){ seen.add(p.key); all.push(p); } };
  const tryStep=async fn=>{ try{ add(await fn()); ok=true; }catch(_){} };
  await tryStep(()=>C.catFiles("Ernst Jünger",isHim,100));
  let subs=[]; try{ subs=await C.subCats("Ernst Jünger"); ok=true; }catch(_){}
  for(const sc of subs.filter(s=>!/grave|grab|house|haus|museum|works|books|signature|friedrich/i.test(s)).slice(0,6)) await tryStep(()=>C.catFiles(sc,isHim,60));
  for(const q of ["Ernst Jünger","Ernst Jünger 1918","Ernst Jünger 1920","Ernst Jünger Bundesarchiv","Ernst Jünger Wilflingen"]) await tryStep(()=>C.searchFiles(q,isHim,40));

  if(!ok){
    galleries.forEach(g=>g.innerHTML=`<div class="msg">${esc(T.noNet)} ${C.manualLinks(["Ernst Jünger"])}</div>`);
    return;
  }
  /* by period */
  galleries.forEach(g=>{
    const from=+g.dataset.from, to=+g.dataset.to;
    const list=all.filter(p=>p.year&&p.year>=from&&p.year<=to).sort((a,b)=>a.year-b.year).slice(0,12);
    if(list.length) C.renderGallery(g,list);
    else g.innerHTML=`<div class="msg">${esc(T.nonePeriod)}</div>`;
  });
  const und=all.filter(p=>!p.year).slice(0,12);
  if(und.length){ undatedWrap.hidden=false; C.renderGallery(undatedGal,und); }
  /* portrait: the one closest to 1918–1920, otherwise any */
  const dated=all.filter(p=>p.year).sort((a,b)=>Math.abs(a.year-1919)-Math.abs(b.year-1919));
  const pick=dated[0]||all[0];
  if(pick&&portrait){
    const img=portrait.querySelector("img");
    img.src=pick.thumb; img.alt=pick.title;
    portrait.querySelector("figcaption").textContent=`${T.portraitCaption}${pick.year?", "+pick.year:""}`;
    portrait.hidden=false;
    portrait.onclick=()=>window.open(pick.page,"_blank","noopener");
  }
})();
})();
