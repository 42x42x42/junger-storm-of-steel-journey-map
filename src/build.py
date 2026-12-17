#!/usr/bin/env python3
"""Builds the site "Ernst Jünger: map and biography" in three languages.

    python3 build.py                     # builds ../docs (GitHub Pages)
    BASE_URL=https://my-domain.org python3 build.py   # with your own domain

BASE_URL is the address the site is published at (used for canonical, hreflang,
Open Graph and sitemap.xml). Links inside the site are relative.
"""
import html, json, os, shutil, datetime, pathlib

SRC = pathlib.Path(__file__).resolve().parent
OUT = pathlib.Path(os.environ.get("OUT_DIR", SRC.parent / "docs"))
BASE = os.environ.get("BASE_URL", "https://42x42x42.github.io/junger-storm-of-steel-journey-map").rstrip("/")
LANGS = ["en", "de", "uk"]
TODAY = datetime.date.today().isoformat()
e = lambda s: html.escape(str(s), quote=True)

UI = {
 "de": {
  "langName":"Deu", "ogLocale":"de_DE", "qOpen":"„", "qClose":"“",
  "siteName":"Ernst Jünger · In Stahlgewittern",
  "mapH1":"Der Weg des Leutnants Ernst Jünger · 1914–1918",
  "mapSub":"nach <b>„In Stahlgewittern“</b> · Füsilier-Regiment Nr. 73 „Gibraltar“ · Westfront",
  "mapTitle":"Karte zu „In Stahlgewittern“: Ernst Jüngers Weg 1914–1918",
  "mapDesc":"Interaktive Karte zu Ernst Jüngers „In Stahlgewittern“: 20 Orte von der Champagne bis zur Somme und nach Flandern, mit Daten, Kapiteln, Frontlinie, Grenzen von 1914 und Fotografien aus dem Ersten Weltkrieg.",
  "navMap":"Karte", "navBio":"Biografie", "mapAria":"Interaktive Karte", "skip":"Zum Text",
  "scrollHint":"↓ Chronik als Text",
  "introTitle":"Über die Karte",
  "intro":["„In Stahlgewittern“ (1920) ist das Kriegstagebuch Ernst Jüngers, Leutnant im Hannoverschen Füsilier-Regiment Nr. 73, der von Dezember 1914 bis August 1918 an der Westfront des Ersten Weltkriegs kämpfte und vierzehnmal verwundet wurde.",
           "Die Karte zeigt 20 Orte, an denen die Kapitel des Buches spielen: Bazancourt und Orainville in der Champagne, die Höhe von Les Éparges, Douchy und Monchy im Artois, Guillemont an der Somme, Langemarck und Passchendaele in Flandern, Cambrai, die Frühjahrsoffensive 1918 und das letzte Gefecht bei Favreuil. Fahren Sie mit der Maus über einen Punkt für eine kurze Beschreibung; ein Klick öffnet die ganze Geschichte und Fotografien aus den Jahren 1914–1918."],
  "chronoTitle":"Chronik: Jüngers Weg durch die Kapitel des Buches", "showOnMap":"Auf der Karte zeigen",
  "footer":"Texte: Nacherzählung von Ernst Jüngers „In Stahlgewittern“; Zitate in eigener Wiedergabe, Abweichungen vom Originalwortlaut möglich. Daten und Koordinaten teilweise ungefähr. Karte: OpenTopoMap, Esri, OpenStreetMap. Grenzen von 1914: Projekt historical-basemaps (A. Ourednik). Fotografien: Wikimedia Commons, Urheber und Lizenz sind bei jedem Bild angegeben.",
  "js":{"hint":"Klicken für Details und Fotografien ✦","legendTitle":"Legende","lgFront":"Fronteinsatz","lgWound":"Einsatz mit Verwundung",
   "lgRear":"Etappe: Heimat, Lazarett, Ausbildung","lgFrontLine":"Frontlinie (ungefähr)","lgRoute":"Jüngers Weg","lgBorders":"Staatsgrenzen 1914",
   "btnFront":"Westfront","btnAll":"Ganzer Weg","frontLabel":"FRONTLINIE 1915–17",
   "countries":{"de":"DEUTSCHES REICH","fr":"FRANKREICH","be":"BELGIEN","lu":"LUXEMBURG","nl":"NIEDERLANDE","ch":"SCHWEIZ","gb":"GROSSBRITANNIEN","alsace":"Elsass-Lothringen (deutsch seit 1871)"},
   "layerTopo":"Topografisch (Wälder, Felder, Dörfer)","layerOsm":"OpenStreetMap (gewohnte Straßenkarte)","layerEsri":"Esri Topo (ausführliche Beschriftung)","layerNatGeo":"National Geographic (Vintage)",
   "layerPaper":"Altes Papier (ohne Details)","layerBorders":"Staatsgrenzen 1914","layerToggle":"Kartengrund",
   "close":"Schließen","galTitle":"Fotografien 1914–1918","galSub":"Wikimedia Commons · nur zeitgenössische Aufnahmen · zum Vergrößern klicken",
   "searching":"Suche nach Kriegsaufnahmen im Archiv…","noNet":"Bilder von Wikimedia Commons konnten nicht geladen werden. Manuelle Suche:",
   "none":"Für diesen Ort wurden auf Wikimedia Commons keine Kriegsaufnahmen gefunden. Manuelle Suche:","nonePeriod":"Für diese Zeit wurden auf Wikimedia Commons keine Fotografien gefunden.",
   "filePage":"Dateiseite","play":"Den Weg der Reihe nach abgehen"}},
 "en": {
  "langName":"Eng", "ogLocale":"en_GB", "qOpen":"“", "qClose":"”",
  "siteName":"Ernst Jünger · Storm of Steel",
  "mapH1":"The Route of Lieutenant Ernst Jünger · 1914–1918",
  "mapSub":"after <b>Storm of Steel</b> (In Stahlgewittern) · 73rd Fusilier Regiment “Gibraltar” · Western Front",
  "mapTitle":"Storm of Steel map: Ernst Jünger's route 1914–1918",
  "mapDesc":"Interactive map of Ernst Jünger's route through Storm of Steel: 20 places from Champagne to the Somme and Flanders, with dates, chapters, the front line, 1914 borders and First World War photographs.",
  "navMap":"Map", "navBio":"Biography", "mapAria":"Interactive map", "skip":"Skip to text",
  "scrollHint":"↓ Chronology as text",
  "introTitle":"About the map",
  "intro":["Storm of Steel (In Stahlgewittern, 1920) is the war memoir of Ernst Jünger, a lieutenant in the 73rd Hanoverian Fusilier Regiment who served on the Western Front of the First World War from December 1914 to August 1918 and was wounded fourteen times.",
           "The map marks 20 places where the chapters of the book take place: Bazancourt and Orainville in Champagne, the Les Éparges ridge, Douchy and Monchy in Artois, Guillemont on the Somme, Langemarck and Passchendaele in Flanders, Cambrai, the 1918 spring offensive and the last fight at Favreuil. Hover over a marker for a short summary; click it to open the full story and photographs from 1914–1918."],
  "chronoTitle":"Chronology: Jünger's route through the book", "showOnMap":"Show on the map",
  "footer":"Texts: a retelling of Ernst Jünger's Storm of Steel; quotations are our own translation. Some dates and coordinates are approximate. Map: OpenTopoMap, Esri, OpenStreetMap. 1914 borders: the historical-basemaps project (A. Ourednik). Photographs: Wikimedia Commons, with author and licence shown for each image.",
  "js":{"hint":"Click for details and photographs ✦","legendTitle":"Legend","lgFront":"front-line episode","lgWound":"episode with a wound",
   "lgRear":"rear: home, hospital, training","lgFrontLine":"front line (approx.)","lgRoute":"Jünger's route","lgBorders":"state borders in 1914",
   "btnFront":"Western Front","btnAll":"Whole route","frontLabel":"FRONT LINE 1915–17",
   "countries":{"de":"GERMAN EMPIRE","fr":"FRANCE","be":"BELGIUM","lu":"LUXEMBOURG","nl":"NETHERLANDS","ch":"SWITZERLAND","gb":"UNITED KINGDOM","alsace":"Alsace-Lorraine (German since 1871)"},
   "layerTopo":"Topographic (forests, fields, villages)","layerOsm":"OpenStreetMap (everyday street map)","layerEsri":"Esri Topo (detailed labels)","layerNatGeo":"National Geographic (vintage)",
   "layerPaper":"Old paper (no detail)","layerBorders":"State borders in 1914","layerToggle":"Base map",
   "close":"Close","galTitle":"Photographs 1914–1918","galSub":"Wikimedia Commons · period images only · click to enlarge",
   "searching":"Searching the archive for wartime photographs…","noNet":"Could not load images from Wikimedia Commons. Search manually:",
   "none":"No wartime photographs of this place were found on Wikimedia Commons. Search manually:","nonePeriod":"No photographs from this period were found on Wikimedia Commons.",
   "filePage":"file page","play":"Walk through the route in order"}},
 "uk": {
  "langName":"Укр", "ogLocale":"uk_UA", "qOpen":"«", "qClose":"»",
  "siteName":"Ернст Юнґер · У сталевих грозах",
  "mapH1":"Шлях лейтенанта Ернста Юнґера · 1914–1918",
  "mapSub":"за книжкою <b>«У сталевих грозах»</b> (In Stahlgewittern) · 73-й фузилерний полк «Гібралтар» · Західний фронт",
  "mapTitle":"Мапа «У сталевих грозах»: шлях Ернста Юнґера 1914–1918",
  "mapDesc":"Інтерактивна мапа фронтового шляху Ернста Юнґера за книжкою «У сталевих грозах»: 20 місць від Шампані до Сомми та Фландрії, дати, розділи, лінія фронту, кордони 1914 року та фотографії Першої світової.",
  "navMap":"Мапа", "navBio":"Біографія", "mapAria":"Інтерактивна мапа", "skip":"До тексту",
  "scrollHint":"↓ Хронологія текстом",
  "introTitle":"Про мапу",
  "intro":["«У сталевих грозах» (In Stahlgewittern, 1920) — воєнні мемуари Ернста Юнґера, лейтенанта 73-го Ганноверського фузилерного полку, який пройшов Західний фронт Першої світової війни з грудня 1914 по серпень 1918 року й був поранений чотирнадцять разів.",
           "На мапі позначено 20 місць, де відбуваються розділи книжки: Базанкур і Оренвіль у Шампані, висота Ле-Епарж, Душі й Монші в Артуа, Гійємон на Соммі, Лангемарк і Пасхендале у Фландрії, Камбре, весняний наступ 1918 року й останній бій біля Фаврея. Наведіть курсор на точку, щоб побачити короткий опис, натисніть на неї, щоб відкрити докладну розповідь і фотографії 1914–1918 років."],
  "chronoTitle":"Хронологія: шлях Юнґера за розділами книжки", "showOnMap":"Показати на мапі",
  "footer":"Тексти: переказ книжки Е. Юнґера «У сталевих грозах»; цитати подано у власному перекладі. Дати й координати частково приблизні. Мапа: OpenTopoMap, Esri, OpenStreetMap. Кордони 1914 року: проєкт historical-basemaps (A. Ourednik). Фотографії: Wikimedia Commons, автори й ліцензії вказані біля кожного знімка.",
  "js":{"hint":"Натисніть, щоб відкрити подробиці та фотографії ✦","legendTitle":"Умовні позначки","lgFront":"фронтовий епізод","lgWound":"епізод із пораненням",
   "lgRear":"тил: дім, шпиталь, навчання","lgFrontLine":"лінія фронту (приблизно)","lgRoute":"шлях Юнґера","lgBorders":"кордони держав 1914 р.",
   "btnFront":"Західний фронт","btnAll":"Увесь маршрут","frontLabel":"ЛІНІЯ ФРОНТУ 1915–17",
   "countries":{"de":"НІМЕЦЬКА ІМПЕРІЯ","fr":"ФРАНЦІЯ","be":"БЕЛЬГІЯ","lu":"ЛЮКСЕМБУРГ","nl":"НІДЕРЛАНДИ","ch":"ШВЕЙЦАРІЯ","gb":"ВЕЛИКА БРИТАНІЯ","alsace":"Ельзас-Лотарингія (Німеччина з 1871)"},
   "layerTopo":"Топографічна (ліси, поля, села)","layerOsm":"OpenStreetMap (звичайна мапа)","layerEsri":"Esri Topo (докладні підписи)","layerNatGeo":"National Geographic (вінтажна)",
   "layerPaper":"Старий папір (без деталей)","layerBorders":"Кордони держав 1914 року","layerToggle":"Підкладка",
   "close":"Закрити","galTitle":"Фотографії 1914–1918 рр.","galSub":"Wikimedia Commons · лише знімки доби · натисніть, щоб збільшити",
   "searching":"Шукаю знімки воєнних років в архіві…","noNet":"Не вдалося завантажити знімки з Wikimedia Commons. Пошук вручну:",
   "none":"Знімків воєнних років для цього місця у Wikimedia Commons не знайшлося. Пошук вручну:","nonePeriod":"Знімків цього періоду у Wikimedia Commons не знайшлося.",
   "filePage":"сторінка файлу","play":"Пройти шлях по черзі"}},
}

def url(lang, page):   # page: "" (map) or "biography.html"
    return f"{BASE}/{lang}/{page}"

def head(lang, page, title, desc, jsonld):
    alts = "\n".join(f'<link rel="alternate" hreflang="{l}" href="{url(l,page)}">' for l in LANGS)
    xdef = f"{BASE}/" if page == "" else url("en", page)
    og_alt = "\n".join(f'<meta property="og:locale:alternate" content="{UI[l]["ogLocale"]}">' for l in LANGS if l != lang)
    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="{url(lang,page)}">
{alts}
<link rel="alternate" hreflang="x-default" href="{xdef}">
<meta property="og:type" content="{'website' if page=='' else 'profile'}">
<meta property="og:site_name" content="{e(UI[lang]['siteName'])}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url(lang,page)}">
<meta property="og:image" content="{BASE}/assets/og-map.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:locale" content="{UI[lang]['ogLocale']}">
{og_alt}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{BASE}/assets/og-map.png">
<meta name="theme-color" content="#e9dcbc">
<link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Old+Standard+TT:ital,wght@0,400;0,700;1,400&family=Playfair+Display+SC:wght@700;900&display=swap" rel="stylesheet">
<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>
"""

def header(lang, page, brand_html):
    u = UI[lang]
    cur = lambda p: ' aria-current="page"' if p == page else ""
    langs = "".join(f'<a href="../{l}/{page}" hreflang="{l}" lang="{l}"{" aria-current=\"page\"" if l==lang else ""}>{UI[l]["langName"]}</a>' for l in LANGS)
    return f"""<a class="skip" href="#content">{e(u['skip'])}</a>
<header class="site-header">
  <nav class="nav left" aria-label="menu"><a href="./"{cur("")}>{e(u['navMap'])}</a><a href="biography.html"{cur("biography.html")}>{e(u['navBio'])}</a></nav>
  <div class="brand">{brand_html}</div>
  <nav class="nav right" aria-label="language">{langs}</nav>
</header>"""

PERSON = lambda lang: {
  "@type":"Person","@id":f"{BASE}/#ernst-junger","name":{"de":"Ernst Jünger","en":"Ernst Jünger","uk":"Ернст Юнґер"}[lang],
  "alternateName":"Ernst Jünger","birthDate":"1895-03-29","deathDate":"1998-02-17",
  "birthPlace":{"@type":"Place","name":"Heidelberg"},"deathPlace":{"@type":"Place","name":"Riedlingen"},
  "nationality":"German","award":["Pour le Mérite (1918)","Goethe Prize (1982)"],
  "sameAs":["https://en.wikipedia.org/wiki/Ernst_J%C3%BCnger","https://de.wikipedia.org/wiki/Ernst_J%C3%BCnger"]}

def merged_events(lang):
    base = json.load(open(SRC/"events_base.json", encoding="utf-8"))
    tr = json.load(open(SRC/f"events_{lang}.json", encoding="utf-8"))
    return [dict(ev, **tr[str(ev["id"])]) for ev in base]

def map_page(lang):
    u = UI[lang]; evs = merged_events(lang)
    jsonld = {"@context":"https://schema.org","@graph":[
      {"@type":"WebPage","@id":url(lang,"")+"#page","url":url(lang,""),"name":u["mapTitle"],"description":u["mapDesc"],"inLanguage":lang,
       "about":{"@id":f"{BASE}/#book"},"primaryImageOfPage":f"{BASE}/assets/og-map.png","dateModified":TODAY},
      {"@type":"Book","@id":f"{BASE}/#book","name":"In Stahlgewittern","alternateName":["Storm of Steel","У сталевих грозах"],
       "author":{"@id":f"{BASE}/#ernst-junger"},"datePublished":"1920","inLanguage":"de"},
      PERSON(lang),
      {"@type":"ItemList","name":u["chronoTitle"],"itemListOrder":"https://schema.org/ItemListOrderAscending",
       "itemListElement":[{"@type":"ListItem","position":ev["id"],"name":f'{ev["place"]} — {ev["date"]}',"url":url(lang,"")+f'#event-{ev["id"]}'} for ev in evs]}]}
    def kind(ev): return {"rear":"rear","wound":"wound"}.get(ev["kind"],"front")
    items = "\n".join(f"""<li class="{kind(ev)}" id="event-{ev['id']}"><article>
  <span class="n" aria-hidden="true">{ev['id']}</span>
  <div class="meta"><time>{e(ev['date'])}</time></div>
  <h3>{ev['id']}. {e(ev['place'])}</h3>
  <div class="chap">{e(ev['chapter'])}</div>
  {''.join(f'<p>{e(p)}</p>' for p in ev['text'])}
  {f'<blockquote>{u["qOpen"]}{e(ev["quote"])}{u["qClose"]}</blockquote>' if ev['quote'] else ''}
  <ul class="facts">{''.join(f'<li>{e(f)}</li>' for f in ev['facts'])}</ul>
  <button class="btn-link" type="button" data-show-event="{ev['id']}">{e(u['showOnMap'])} ↑</button>
</article></li>""" for ev in evs)
    data = json.dumps(evs, ensure_ascii=False).replace("</", "<\\/")
    i18n = json.dumps(dict(u["js"], qOpen=u["qOpen"], qClose=u["qClose"]), ensure_ascii=False)
    return head(lang, "", u["mapTitle"], u["mapDesc"], jsonld) + f"""<link rel="stylesheet" href="../assets/leaflet.css">
<link rel="stylesheet" href="../assets/site.css">
</head>
<body>
{header(lang, "", f'<h1>{e(u["mapH1"])}</h1><div class="sub">{u["mapSub"]}</div>')}
<section id="map-section" class="map-section" aria-label="{e(u['mapAria'])}">
  <div id="mapwrap"><div id="map"></div><div id="paper-overlay"></div></div>
  <a class="scroll-hint" href="#content">{e(u['scrollHint'])}</a>
  <div class="tl-bar">
    <button id="play" title="{e(u['js']['play'])}" aria-label="{e(u['js']['play'])}">▶</button>
    <div id="timeline"><div class="axis"></div><div id="tl-tip"></div></div>
  </div>
</section>
<main id="content" class="prose">
  <h2>{e(u['introTitle'])}</h2>
  {''.join(f'<p>{e(p)}</p>' for p in u['intro'])}
  <h2>{e(u['chronoTitle'])}</h2>
  <ol class="chrono">
{items}
  </ol>
</main>
<footer class="site-footer">{e(u['footer'])}</footer>
<div id="modal"><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="modal-title"></div></div>
<script>window.I18N={i18n};</script>
<script type="application/json" id="events-data">{data}</script>
<script src="../assets/leaflet.js"></script>
<script src="../assets/borders_1914.js"></script>
<script src="../assets/commons.js"></script>
<script src="../assets/map.js"></script>
</body>
</html>
"""

def bio_page(lang):
    u = UI[lang]; b = json.load(open(SRC/f"bio_{lang}.json", encoding="utf-8"))
    page = "biography.html"
    jsonld = {"@context":"https://schema.org","@graph":[
      {"@type":"ProfilePage","@id":url(lang,page)+"#page","url":url(lang,page),"name":b["title"],"description":b["description"],
       "inLanguage":lang,"mainEntity":{"@id":f"{BASE}/#ernst-junger"},"dateModified":TODAY},
      dict(PERSON(lang), description=b["lead"]),
      {"@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":u["navMap"],"item":url(lang,"")},
        {"@type":"ListItem","position":2,"name":u["navBio"],"item":url(lang,page)}]}]}
    facts = "".join(f"<dt>{e(k)}</dt><dd>{e(v)}</dd>" for k, v in b["facts"])
    toc = "".join(f'<li><a href="#{p["id"]}">{p["from"]}–{p["to"]}: {e(p["title"])}</a></li>' for p in b["periods"])
    toc += f'<li><a href="#works">{e(b["worksTitle"])}</a></li><li><a href="#legacy">{e(b["legacyTitle"])}</a></li>'
    periods = "\n".join(f"""<section class="period" id="{p['id']}">
  <h2>{e(p['title'])}</h2>
  <div class="yrs">{p['from']}–{p['to']}</div>
  {''.join(f'<p>{e(x)}</p>' for x in p['paras'])}
  {f'<p><a href="./">{e(b["mapCta"])}</a></p>' if p['id']=='war1' else ''}
  <div class="gal-h">{e(b['photosTitle'])} <small>{e(b['photosSub'])}</small></div>
  <div class="gallery tall" data-from="{p['from'] if p['id']!='youth' else 1850}" data-to="{p['to']}"></div>
</section>""" for p in b["periods"])
    works = "".join(f'<tr><td>{e(y)}</td><td><b>{e(t)}</b><br><span class="orig">{e(o)}</span></td></tr>' for y, o, t in b["works"])
    i18n = json.dumps(dict(u["js"], portraitCaption=b["portraitCaption"]), ensure_ascii=False)
    return head(lang, page, b["title"], b["description"], jsonld) + f"""<link rel="stylesheet" href="../assets/site.css">
</head>
<body>
{header(lang, page, f'<a href="./" style="color:inherit;text-decoration:none"><div class="title">{e(u["mapH1"])}</div></a><div class="sub">{u["mapSub"]}</div>')}
<main id="content" class="prose">
  <section class="bio-hero">
    <figure class="portrait" id="portrait" hidden><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width="240" height="320"><figcaption></figcaption></figure>
    <div>
      <h1>{e(b['h1'])}</h1>
      <p class="lead">{e(b['sub'])}</p>
      <p>{e(b['lead'])}</p>
      <dl class="dl">{facts}</dl>
    </div>
  </section>
  <nav aria-label="toc"><h2>{e(b['tocTitle'])}</h2><ol class="toc">{toc}</ol></nav>
{periods}
  <section id="undated" hidden>
    <h2>{e(b['undatedTitle'])}</h2>
    <div class="gallery tall" id="undated-gallery"></div>
  </section>
  <section id="works"><h2>{e(b['worksTitle'])}</h2><table class="works"><tbody>{works}</tbody></table></section>
  <section id="legacy"><h2>{e(b['legacyTitle'])}</h2>{''.join(f'<p>{e(x)}</p>' for x in b['legacy'])}
    <p><a href="./">{e(b['mapCta'])}</a></p></section>
</main>
<footer class="site-footer">{e(u['footer'])}</footer>
<script>window.I18N={i18n};</script>
<script src="../assets/commons.js"></script>
<script src="../assets/bio.js"></script>
</body>
</html>
"""

def root_page():
    links = [("en","Map and biography in English"),("de","Karte und Biografie auf Deutsch"),("uk","Мапа і біографія українською")]
    alts = "\n".join(f'<link rel="alternate" hreflang="{l}" href="{url(l,"")}">' for l in LANGS)
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ernst Jünger, Storm of Steel: map 1914–1918 · Karte · Мапа</title>
<meta name="description" content="Interactive map of Ernst Jünger's First World War route from Storm of Steel, with his biography. In English, German and Ukrainian.">
<link rel="canonical" href="{BASE}/">
{alts}
<link rel="alternate" hreflang="x-default" href="{BASE}/">
<meta property="og:title" content="Ernst Jünger · Storm of Steel · 1914–1918"><meta property="og:image" content="{BASE}/assets/og-map.png">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/site.css">
<script>
(function(){{var L=(navigator.languages||[navigator.language||"en"]).map(function(x){{return x.toLowerCase().slice(0,2)}});
 for(var i=0;i<L.length;i++){{ if(L[i]==="uk"){{location.replace("uk/");return}} if(L[i]==="de"){{location.replace("de/");return}} if(L[i]==="en"){{location.replace("en/");return}} }}
 location.replace("en/");}})();
</script>
</head>
<body>
<main class="prose" style="text-align:center;padding-top:15vh">
<h1 style="font-family:'Playfair Display SC',serif">Ernst Jünger · Storm of Steel · 1914–1918</h1>
<ul style="list-style:none;padding:0;font-size:20px;line-height:2">
{''.join(f'<li><a href="{l}/" hreflang="{l}" lang="{l}">{t}</a></li>' for l,t in links)}
</ul>
</main>
</body>
</html>
"""

def main():
    if OUT.exists(): shutil.rmtree(OUT)
    shutil.copytree(SRC/"assets", OUT/"assets")
    (OUT/"index.html").write_text(root_page(), encoding="utf-8")
    for lang in LANGS:
        (OUT/lang).mkdir(parents=True, exist_ok=True)
        (OUT/lang/"index.html").write_text(map_page(lang), encoding="utf-8")
        (OUT/lang/"biography.html").write_text(bio_page(lang), encoding="utf-8")
    # sitemap with hreflang alternates
    urls = []
    for page in ["", "biography.html"]:
        for lang in LANGS:
            alt = "".join(f'\n    <xhtml:link rel="alternate" hreflang="{l}" href="{url(l,page)}"/>' for l in LANGS)
            urls.append(f"  <url>\n    <loc>{url(lang,page)}</loc>\n    <lastmod>{TODAY}</lastmod>{alt}\n  </url>")
    (OUT/"sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
        + f"  <url><loc>{BASE}/</loc><lastmod>{TODAY}</lastmod></url>\n" + "\n".join(urls) + "\n</urlset>\n", encoding="utf-8")
    (OUT/".nojekyll").write_text("")
    (OUT/"robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n", encoding="utf-8")
    print("built", OUT, "base:", BASE)

if __name__ == "__main__":
    main()
