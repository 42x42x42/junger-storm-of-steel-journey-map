/* Map of Ernst Jünger's route 1914–1918. Data and UI strings come from the page (events-data, I18N). */
(function(){
"use strict";
const T = window.I18N;
const EVENTS = JSON.parse(document.getElementById("events-data").textContent);
const C = window.Commons, esc = C.esc;

/* ──────────────── MAP ──────────────── */
const map = L.map("map",{zoomControl:true,minZoom:5,maxZoom:17,zoomSnap:.25});
map.setView([50.0,4.0],7);

const topo = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{subdomains:"abc",maxZoom:17,className:"topo-tiles",
  attribution:'&copy; <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA), &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
const esriTopo = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",{maxZoom:18,className:"topo-tiles",attribution:"Esri, HERE, Garmin, OpenStreetMap"});
const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,className:"plain-tiles",
  attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
const natgeo = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}",{maxZoom:17,maxNativeZoom:16,className:"topo-tiles",attribution:"Esri, National Geographic"});
const paper = L.layerGroup([
  L.tileLayer("https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png",{subdomains:"abcd",maxZoom:19,className:"paper-tiles",attribution:"&copy; OpenStreetMap, &copy; CARTO"}),
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}",{maxZoom:13,className:"relief-tiles",attribution:"Esri"})
]);
natgeo.addTo(map);
map.on("baselayerchange",ev=>map.getContainer().classList.toggle("bare",ev.layer===paper));
const zoomCls=()=>map.getContainer().classList.toggle("z-hi",map.getZoom()>=9);
map.on("zoomend",zoomCls);

/* graticule */
for(let lat=46;lat<=54;lat+=.5) L.polyline([[lat,0],[lat,15]],{className:"grid-line",interactive:false}).addTo(map);
for(let lng=0;lng<=15;lng+=.5) L.polyline([[45,lng],[55,lng]],{className:"grid-line",interactive:false}).addTo(map);

/* front line 1915–1917 (approximate) */
const FRONT = [[51.15,2.72],[51.03,2.86],[50.93,2.89],[50.86,2.96],[50.80,2.95],[50.73,2.90],[50.62,2.88],[50.53,2.80],[50.45,2.77],[50.37,2.76],
 [50.29,2.79],[50.20,2.72],[50.12,2.66],[50.04,2.70],[49.96,2.75],[49.90,2.78],[49.79,2.80],[49.70,2.79],[49.60,2.85],[49.52,2.93],[49.47,3.02],
 [49.42,3.22],[49.42,3.45],[49.44,3.70],[49.40,3.87],[49.31,4.02],[49.25,4.22],[49.20,4.45],[49.18,4.65],[49.19,4.85],[49.22,5.00],[49.23,5.18],
 [49.23,5.33],[49.18,5.45],[49.10,5.56],[49.066,5.598],[49.03,5.62],[48.98,5.60],[48.89,5.53],[48.85,5.62],[48.88,5.80],[48.90,5.95],[48.90,6.06],[48.80,6.28],[48.72,6.55],
 [48.62,6.78],[48.50,6.95],[48.35,7.03],[48.20,7.05],[48.05,7.08],[47.92,7.10],[47.80,7.08],[47.62,7.08],[47.50,7.13]];
L.polyline(FRONT,{color:"#f2e6c8",weight:9,opacity:.85,interactive:false}).addTo(map);
L.polyline(FRONT,{color:"#9b1c13",weight:3.2,opacity:.9,interactive:false}).addTo(map);
L.polyline(FRONT,{color:"#9b1c13",weight:7,opacity:.75,dashArray:"1.5 7",lineCap:"butt",interactive:false}).addTo(map);
L.marker([49.70,2.60],{interactive:false,keyboard:false,icon:L.divIcon({className:"",html:`<div class="front-label" style="transform:rotate(-80deg)">${esc(T.frontLabel)}</div>`,iconSize:[0,0]})}).addTo(map);

/* state borders in 1914 (aourednik/historical-basemaps, world_1914, simplified) */
const TINT={de:"#b0574a",fr:"#3f66a0",be:"#c99a20",lu:"#5f8f3a",nl:"#d07a20",ch:"#9a4a8a",gb:"#7a7a3a",it:"#3a8a6a",at:"#8a6a3a",dk:"#6a5aa0"};
const borders1914 = L.layerGroup();
Object.entries(window.BORDERS_1914).forEach(([k,polys])=>{
  L.polygon(polys,{stroke:false,fillColor:TINT[k],fillOpacity:.09,interactive:false}).addTo(borders1914);
  L.polygon(polys,{fill:false,color:"#fbf3df",weight:6,opacity:.75,interactive:false}).addTo(borders1914);
  L.polygon(polys,{fill:false,color:"#4a2a5a",weight:2.2,opacity:.85,dashArray:"10 4 2 4",interactive:false}).addTo(borders1914);
});
const CL=T.countries;
[[CL.de,51.15,9.2],[CL.fr,48.2,2.9],[CL.be,50.3,4.75],[CL.lu,49.86,6.12,1],[CL.nl,52.25,5.6],[CL.ch,46.85,7.9],[CL.gb,51.55,-0.9],[CL.alsace,48.62,7.25,1]]
 .forEach(([n,la,lo,sm])=>L.marker([la,lo],{interactive:false,keyboard:false,icon:L.divIcon({className:"",html:`<div class="country-label${sm?" sm":""}">${esc(n)}</div>`,iconSize:[0,0]})}).addTo(borders1914));
borders1914.addTo(map);

const layersCtl = L.control.layers({[T.layerNatGeo]:natgeo,[T.layerTopo]:topo,[T.layerOsm]:osm,[T.layerEsri]:esriTopo,[T.layerPaper]:paper},
  {[T.layerBorders]:borders1914},{position:"topleft",collapsed:true}).addTo(map);
const tgl = layersCtl.getContainer().querySelector(".leaflet-control-layers-toggle");
tgl.setAttribute("data-label",T.layerToggle+" ▾"); tgl.title=T.layerToggle;

/* city labels (shown on the old-paper base map) */
const CITIES = [["Paris",48.857,2.352,1],["Reims",49.258,4.032],["Verdun",49.160,5.384],["Arras",50.291,2.778],["Amiens",49.894,2.296],["Lille",50.629,3.057],
 ["Cambrai",50.176,3.235],["Bapaume",50.103,2.849],["Péronne",49.932,2.936],["St-Quentin",49.847,3.287],["Ypres",50.851,2.885],["Bruxelles",50.850,4.352,1],
 ["Metz",49.119,6.175],["Nancy",48.692,6.184],["Strassburg",48.573,7.752],["Hannover",52.376,9.732,1],["Berlin",52.520,13.405,1],["Heidelberg",49.399,8.672],
 ["Köln",50.937,6.960],["Frankfurt",50.110,8.682],["Laon",49.564,3.620],["St-Mihiel",48.889,5.540],["Calais",50.951,1.858],["Luxemburg",49.611,6.130]];
CITIES.forEach(([n,la,lo,big])=>L.marker([la,lo],{interactive:false,keyboard:false,
  icon:L.divIcon({className:"",html:`<div class="city-label${big?" big":""}"><span class="dot"></span>${n}</div>`,iconSize:[0,0],iconAnchor:[4,9]})}).addTo(map));

/* route and markers */
const route = EVENTS.map(e=>[e.lat,e.lng]);
L.polyline(route,{color:"#2b2014",weight:2.2,opacity:.75,dashArray:"6 6",interactive:false}).addTo(map);
const kindCls = e => e.kind==="rear"?"rear":e.kind==="wound"?"wound":"";
const markers = {};
EVENTS.forEach(e=>{
  const m = L.marker([e.lat,e.lng],{icon:L.divIcon({className:"",html:`<div class="stamp ${kindCls(e)}" data-id="${e.id}">${e.id}</div>`,iconSize:[30,30],iconAnchor:[15,15]}),
    riseOnHover:true,alt:`${e.id}. ${e.place}`}).addTo(map);
  m.bindTooltip(`<div class="date">${esc(e.date)}</div><h3>${e.id}. ${esc(e.place)}</h3><div class="chap">${esc(e.chapter)}</div>${esc(e.short)}<div class="hint">${esc(T.hint)}</div>`,
    {className:"card",direction:"top",offset:[0,-14],opacity:1});
  m.on("mouseover",()=>highlight(e.id,true));
  m.on("mouseout",()=>highlight(e.id,false));
  m.on("click",()=>openModal(e.id));
  m.on("keypress",ev=>{ if(ev.originalEvent.key==="Enter") openModal(e.id); });
  markers[e.id]=m;
});

/* legend */
const legend = L.control({position:"topright"});
legend.onAdd = ()=>{
  const d = L.DomUtil.create("div","legend");
  d.innerHTML = `<h2>${esc(T.legendTitle)}</h2>
   <div class="row"><span class="mini"></span>${esc(T.lgFront)}</div>
   <div class="row"><span class="mini w"></span>${esc(T.lgWound)}</div>
   <div class="row"><span class="mini r"></span>${esc(T.lgRear)}</div>
   <div class="row"><svg width="26" height="8" aria-hidden="true"><line x1="0" y1="4" x2="26" y2="4" stroke="#9b1c13" stroke-width="3"/><line x1="0" y1="4" x2="26" y2="4" stroke="#9b1c13" stroke-width="7" stroke-dasharray="1.5 6"/></svg>${esc(T.lgFrontLine)}</div>
   <div class="row"><svg width="26" height="8" aria-hidden="true"><line x1="0" y1="4" x2="26" y2="4" stroke="#2b2014" stroke-width="2" stroke-dasharray="5 4"/></svg>${esc(T.lgRoute)}</div>
   <div class="row"><svg width="26" height="8" aria-hidden="true"><line x1="0" y1="4" x2="26" y2="4" stroke="#4a2a5a" stroke-width="2" stroke-dasharray="8 3 2 3"/></svg>${esc(T.lgBorders)}</div>
   <button id="btn-front">${esc(T.btnFront)}</button>
   <button id="btn-all">${esc(T.btnAll)}</button>`;
  L.DomEvent.disableClickPropagation(d);
  return d;
};
legend.addTo(map);
const frontBounds = L.latLngBounds(EVENTS.filter(e=>e.kind!=="rear").map(e=>[e.lat,e.lng])).pad(.12);
const allBounds = L.latLngBounds(route).pad(.08);
map.fitBounds(frontBounds); zoomCls();
document.getElementById("btn-front").onclick=()=>map.flyToBounds(frontBounds,{duration:1});
document.getElementById("btn-all").onclick=()=>map.flyToBounds(allBounds,{duration:1});

/* ──────────────── TIMELINE ──────────────── */
const tl = document.getElementById("timeline"), tip = document.getElementById("tl-tip");
const T0 = 1914*12+7, T1 = 1918*12+10;          // Aug 1914 … Nov 1918
const pos = ([y,m])=>((y*12+m-1)-T0)/(T1-T0)*100;
/* Wide screens: items are placed along a horizontal time axis (left: --p).
   Phones (CSS, max-width 700px): the same items flow in a vertical scrolling column, in DOM order,
   so year labels are inserted right before the first event of each year. */
for(let y=1915;y<=1918;y++) tl.insertAdjacentHTML("beforeend",`<div class="tick" style="--p:${pos([y,1])}%"></div>`);
let lastP=-99, up=false, lastY=null;
EVENTS.forEach(e=>{
  const p = pos(e.t); up = (p-lastP<2.6) ? !up : false; lastP=p;
  if(e.t[0]!==lastY){ lastY=e.t[0]; tl.insertAdjacentHTML("beforeend",`<div class="year" style="--p:${lastY===1914?1.5:pos([lastY,1])}%">${lastY}</div>`); }
  const el = document.createElement("button");
  el.className = "ev "+kindCls(e)+(up?" up":""); el.style.setProperty("--p",p+"%"); el.textContent=e.id; el.dataset.id=e.id;
  el.setAttribute("aria-label",`${e.id}. ${e.place}, ${e.date}`);
  el.onmouseenter=()=>{ if(vertical()) return; tip.textContent=`${e.id}. ${e.place} — ${e.date}`; tip.style.left=Math.min(Math.max(p,8),92)+"%"; tip.style.display="block"; highlight(e.id,true); markers[e.id].openTooltip(); };
  el.onmouseleave=()=>{ tip.style.display="none"; highlight(e.id,false); markers[e.id].closeTooltip(); };
  el.onclick=()=>{ map.flyTo([e.lat,e.lng],Math.max(map.getZoom(),9),{duration:.9}); setTimeout(()=>openModal(e.id),950); };
  tl.appendChild(el);
});
tl.insertAdjacentHTML("beforeend",`<div class="tick end" style="--p:${pos([1918,11])}%"></div><div class="year end" style="--p:${pos([1918,11])-1}%">11.XI</div>`);
function vertical(){ return getComputedStyle(tl).flexDirection==="column"; }
function highlight(id,on){
  document.querySelectorAll(`.stamp[data-id="${id}"],#timeline .ev[data-id="${id}"]`).forEach(n=>n.classList.toggle("active",on));
  if(on&&vertical()){ const b=tl.querySelector(`.ev[data-id="${id}"]`); if(b) tl.scrollTo({top:b.offsetTop-tl.clientHeight/2,behavior:"smooth"}); }
}

/* autoplay */
let playing=false, playIdx=0, playTimer=null;
const playBtn=document.getElementById("play");
playBtn.onclick=()=>{ playing?stopPlay():startPlay(); };
function clearActive(){ document.querySelectorAll(".active").forEach(n=>n.classList.remove("active")); Object.values(markers).forEach(m=>m.closeTooltip()); }
function startPlay(){ playing=true; playBtn.textContent="❚❚"; playIdx=0; step(); }
function stopPlay(){ playing=false; playBtn.textContent="▶"; clearTimeout(playTimer); clearActive(); }
function step(){
  if(!playing) return;
  if(playIdx>=EVENTS.length){ stopPlay(); return; }
  const e=EVENTS[playIdx]; clearActive();
  map.flyTo([e.lat,e.lng], e.kind==="rear"?7:9, {duration:1.4});
  setTimeout(()=>{ if(playing){ highlight(e.id,true); markers[e.id].openTooltip(); } },1450);
  playIdx++; playTimer=setTimeout(step,4600);
}

/* ──────────────── MODAL ──────────────── */
const modal=document.getElementById("modal"), sheet=document.getElementById("sheet");
let current=null, lastFocus=null;
function openModal(id){
  if(playing) stopPlay();
  const e=EVENTS.find(x=>x.id===id); if(!e) return;
  if(!modal.classList.contains("open")) lastFocus=document.activeElement;
  current=e;
  const i=EVENTS.indexOf(e);
  sheet.innerHTML=`
   <button class="close" aria-label="${esc(T.close)}">×</button>
   <span class="num">${e.id}</span>
   <div class="mdate">${esc(e.date)}</div>
   <h2 id="modal-title">${esc(e.place)}</h2>
   <div class="mchap">${esc(e.chapter)}</div>
   <div class="body">${e.text.map(p=>`<p>${esc(p)}</p>`).join("")}${e.quote?`<blockquote>${T.qOpen}${esc(e.quote)}${T.qClose}</blockquote>`:""}</div>
   <ul class="facts">${e.facts.map(f=>`<li>${esc(f)}</li>`).join("")}</ul>
   <div class="gal-h">${esc(T.galTitle)} <small>${esc(T.galSub)}</small></div>
   <div class="gallery" id="gallery"><div class="msg"><span class="spinner"></span>${esc(T.searching)}</div></div>
   <div class="navrow">
     <button id="prevEv" ${i===0?"disabled":""}>← ${i>0?EVENTS[i-1].id+". "+esc(EVENTS[i-1].place):""}</button>
     <button id="nextEv" ${i===EVENTS.length-1?"disabled":""}>${i<EVENTS.length-1?EVENTS[i+1].id+". "+esc(EVENTS[i+1].place):""} →</button>
   </div>`;
  sheet.querySelector(".close").onclick=closeModal;
  sheet.querySelector("#prevEv").onclick=()=>go(-1);
  sheet.querySelector("#nextEv").onclick=()=>go(1);
  modal.classList.add("open"); sheet.scrollTop=0;
  sheet.querySelector(".close").focus({preventScroll:true});
  clearActive(); highlight(e.id,true);
  if(history.replaceState) history.replaceState(null,"","#event-"+e.id);
  loadPhotos(e);
}
function go(d){ const i=EVENTS.indexOf(current)+d; if(i<0||i>=EVENTS.length) return; const n=EVENTS[i]; map.panTo([n.lat,n.lng]); openModal(n.id); }
function closeModal(){
  modal.classList.remove("open"); if(current) highlight(current.id,false);
  if(history.replaceState) history.replaceState(null,"",location.pathname+location.search);
  if(lastFocus&&lastFocus.focus) lastFocus.focus({preventScroll:true});
}
modal.addEventListener("click",ev=>{ if(ev.target===modal) closeModal(); });
document.addEventListener("keydown",ev=>{
  if(!modal.classList.contains("open")) return;
  if(ev.key==="Escape") closeModal(); if(ev.key==="ArrowLeft") go(-1); if(ev.key==="ArrowRight") go(1);
});

/* "show on the map" buttons in the chronology below the map */
document.querySelectorAll("[data-show-event]").forEach(b=>b.addEventListener("click",()=>{
  const e=EVENTS.find(x=>x.id===+b.dataset.showEvent);
  document.getElementById("map-section").scrollIntoView({behavior:"smooth"});
  setTimeout(()=>{ map.flyTo([e.lat,e.lng],Math.max(map.getZoom(),9),{duration:.9}); setTimeout(()=>openModal(e.id),950); },450);
}));
/* a link like #event-9 opens that event */
const m0 = location.hash.match(/^#event-(\d+)$/);
if(m0) setTimeout(()=>{ const e=EVENTS.find(x=>x.id===+m0[1]); if(e){ map.setView([e.lat,e.lng],9); openModal(e.id); } },300);

/* ── photos: 1914–1919 only ── */
const photoCache={};
const WW1SUB=/world war i\b|first world war|destruction|1914|1915|1916|1917|1918|guerre|weltkrieg|krieg|battle/i;
async function loadPhotos(e){
  const g=document.getElementById("gallery");
  let list=photoCache[e.id];
  if(!list){
    const filter=C.warEra(e.id===20?1920:1919);
    list=[]; const seen=new Set(); let ok=false;
    const add=arr=>{ for(const p of arr){ if(!seen.has(p.key)&&list.length<10){ seen.add(p.key); list.push(p);} } };
    const tryStep=async fn=>{ if(list.length>=10) return; try{ add(await fn()); ok=true; }catch(_){} };
    for(const c of e.cats||[]){
      if(list.length>=10) break;
      let subs=[]; try{ subs=await C.subCats(c); ok=true; }catch(_){}
      for(const sc of subs.filter(x=>WW1SUB.test(x)).slice(0,3)) await tryStep(()=>C.catFiles(sc,filter));
      await tryStep(()=>C.catFiles(c,filter));
    }
    for(const q of e.photos) await tryStep(()=>C.searchFiles(q,filter));
    if(!ok){ if(current===e) g.innerHTML=`<div class="msg">${esc(T.noNet)} ${C.manualLinks(e.photos)}</div>`; return; }
    photoCache[e.id]=list;
  }
  if(current!==e) return;
  if(!list.length){ g.innerHTML=`<div class="msg">${esc(T.none)} ${C.manualLinks(e.photos)}</div>`; return; }
  C.renderGallery(g,list);
}
})();
