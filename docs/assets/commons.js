/* Wikimedia Commons: image search, gallery and lightbox. Shared by the map and the biography. */
(function(){
"use strict";
const T = window.I18N || {};
const strip = h => { const d=document.createElement("div"); d.innerHTML=h||""; return (d.textContent||"").trim(); };
const esc = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const JUNK = /(\bmaps?\b|\bcarte|\bkarte\b|\bplan\b|blason|coat of arms|wappen|logo|flag|locator|signature|unterschrift|hydro|\bsols\b|diagram|cadastre|grave|grab\b|gravestone|book cover|cover\b)/i;

async function api(params){
  const r = await fetch("https://commons.wikimedia.org/w/api.php?"+new URLSearchParams(Object.assign({format:"json",origin:"*"},params)));
  if(!r.ok) throw new Error(r.status);
  return r.json();
}
const years = t => (String(t||"").match(/\b(18[5-9]\d|19\d\d|20\d\d)\b/g)||[]).map(Number);

/* Year of a photo: from the date taken, otherwise from the file name */
function photoYears(title,m){
  const dy = years(strip(m.DateTimeOriginal&&m.DateTimeOriginal.value));
  if(dy.length) return dy;
  return years(title+" "+strip(m.ObjectName&&m.ObjectName.value));
}

/* Filter: First World War era only */
const WW1CAT = /world war i\b|first world war|weltkrieg|grande guerre|guerre 1914|imperial war museum|bundesarchiv bild|australian war memorial|agence rol|meurisse|library and archives canada|battle of|destruction in|1914|1915|1916|1917|1918/i;
function warEra(maxY){
  return (title,m) => {
    const y = photoYears(title,m);
    if(y.length) return Math.min(...y)>=1914 && Math.max(...y)<=maxY;
    if(/\b(DSC|IMG|DSCN|DSCF|P\d{6,})/i.test(title)) return false;
    return WW1CAT.test(strip(m.Categories&&m.Categories.value));
  };
}

function toPhotos(j,filter){
  if(!j.query||!j.query.pages) return [];
  return Object.values(j.query.pages).sort((a,b)=>(a.index||0)-(b.index||0)).map(p=>{
    const ii = p.imageinfo&&p.imageinfo[0];
    if(!ii || !/jpe?g|png|tiff?/.test(ii.mime||"") || JUNK.test(p.title)) return null;
    const m = ii.extmetadata||{};
    if(filter && !filter(p.title,m)) return null;
    const y = photoYears(p.title,m);
    const title = strip(m.ObjectName&&m.ObjectName.value) || p.title.replace(/^File:/,"").replace(/\.[a-z]+$/i,"").replace(/_/g," ");
    return {key:p.title, thumb:ii.thumburl||ii.url, full:(ii.responsiveUrls&&ii.responsiveUrls["2"])||ii.url,
      page:ii.descriptionurl, title, year:y.length?Math.min(...y):null,
      date:strip(m.DateTimeOriginal&&m.DateTimeOriginal.value).slice(0,40),
      author:strip(m.Artist&&m.Artist.value).slice(0,80), lic:strip(m.LicenseShortName&&m.LicenseShortName.value)};
  }).filter(Boolean);
}
const II = {prop:"imageinfo",iiprop:"url|extmetadata|mime",iiurlwidth:"480",
  iiextmetadatafilter:"ObjectName|Artist|DateTimeOriginal|LicenseShortName|Categories"};
const catFiles = (c,f,lim) => api(Object.assign({action:"query",generator:"categorymembers",gcmtitle:"Category:"+c,gcmtype:"file",gcmlimit:String(lim||50)},II)).then(j=>toPhotos(j,f));
const searchFiles = (q,f,lim) => api(Object.assign({action:"query",generator:"search",gsrnamespace:"6",gsrlimit:String(lim||40),gsrsearch:q+" filetype:bitmap"},II)).then(j=>toPhotos(j,f));
async function subCats(c){
  const j = await api({action:"query",list:"categorymembers",cmtitle:"Category:"+c,cmtype:"subcat",cmlimit:"60"});
  return ((j.query&&j.query.categorymembers)||[]).map(x=>x.title.replace(/^Category:/,""));
}

/* Gallery */
function renderGallery(el,list){
  el.innerHTML = list.map((p,i)=>`<figure data-i="${i}"><img loading="lazy" src="${p.thumb}" alt="${esc(p.title)}"><figcaption>${esc(p.title)}${p.date?" · "+esc(p.date):(p.year?" · "+p.year:"")}</figcaption></figure>`).join("");
  el.querySelectorAll("figure").forEach(f=>f.onclick=()=>lbOpen(list,+f.dataset.i));
}
function manualLinks(queries){
  return queries.map(q=>`<a target="_blank" rel="noopener" href="https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(q)}&title=Special:MediaSearch&type=image">${esc(q)}</a>`).join(", ");
}

/* Lightbox */
let lb, lbImg, lbCap, lbList=[], lbI=0;
function ensureLb(){
  if(lb) return;
  lb = document.createElement("div"); lb.id="lightbox";
  lb.innerHTML = `<button class="lb-close" aria-label="${esc(T.close||"Close")}">×</button><button class="lb-btn lb-prev" aria-label="←">‹</button><img alt=""><button class="lb-btn lb-next" aria-label="→">›</button><div class="cap"></div>`;
  document.body.appendChild(lb);
  lbImg = lb.querySelector("img"); lbCap = lb.querySelector(".cap");
  lb.querySelector(".lb-close").onclick=lbClose;
  lb.querySelector(".lb-prev").onclick=()=>lbStep(-1);
  lb.querySelector(".lb-next").onclick=()=>lbStep(1);
  lb.addEventListener("click",ev=>{ if(ev.target===lb) lbClose(); });
}
function lbOpen(list,i){ ensureLb(); lbList=list; lbI=i; lbShow(); lb.classList.add("open"); }
function lbShow(){
  const p = lbList[lbI]; lbImg.src=p.full; lbImg.alt=p.title;
  lbCap.innerHTML = `<b>${esc(p.title)}</b>${p.date?" · "+esc(p.date):""}<br><small>${p.author?esc(p.author)+" · ":""}${esc(p.lic||"")} · <a href="${p.page}" target="_blank" rel="noopener">${esc(T.filePage||"file page")}</a> · ${lbI+1}/${lbList.length}</small>`;
}
function lbStep(d){ lbI=(lbI+d+lbList.length)%lbList.length; lbShow(); }
function lbClose(){ lb.classList.remove("open"); lbImg.src=""; }
const lbIsOpen = () => !!lb && lb.classList.contains("open");
document.addEventListener("keydown",ev=>{
  if(!lbIsOpen()) return;
  if(ev.key==="Escape") lbClose(); if(ev.key==="ArrowLeft") lbStep(-1); if(ev.key==="ArrowRight") lbStep(1);
  ev.stopImmediatePropagation();
},true);

window.Commons = {api,catFiles,searchFiles,subCats,warEra,renderGallery,manualLinks,lbIsOpen,esc,strip};
})();
