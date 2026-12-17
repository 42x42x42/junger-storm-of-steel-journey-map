# Ernst Jünger · Storm of Steel · 1914–1918

An interactive map of Ernst Jünger's route on the Western Front, chapter by chapter, following *Storm of Steel* (*In Stahlgewittern*), plus a biography with photographs from every period of his life. In English, German and Ukrainian.

## 🗺 [Open the map → 42x42x42.github.io/junger-storm-of-steel-journey-map/en/](https://42x42x42.github.io/junger-storm-of-steel-journey-map/en/)

[![Screenshot of the map: Ernst Jünger's route 1914–1918 on the Western Front](screenshots/map-en.jpg)](https://42x42x42.github.io/junger-storm-of-steel-journey-map/en/)

**Site (picks your browser's language):** https://42x42x42.github.io/junger-storm-of-steel-journey-map/

- Map: [EN](https://42x42x42.github.io/junger-storm-of-steel-journey-map/en/) · [DE](https://42x42x42.github.io/junger-storm-of-steel-journey-map/de/) · [UK](https://42x42x42.github.io/junger-storm-of-steel-journey-map/uk/)
- Biography: [EN](https://42x42x42.github.io/junger-storm-of-steel-journey-map/en/biography.html) · [DE](https://42x42x42.github.io/junger-storm-of-steel-journey-map/de/biography.html) · [UK](https://42x42x42.github.io/junger-storm-of-steel-journey-map/uk/biography.html)

## What is on the map

- 20 places from the book, from Hanover and Champagne to the Somme, Flanders, Cambrai and Favreuil, with dates, chapters and a timeline.
- Hover a marker for a short summary; click it for the full story and photographs from 1914–1919 (Wikimedia Commons, period images only).
- Topographic base map, an approximate front line for 1915–1917, and state borders as of 1914.

## Structure

| Path | What |
|---|---|
| `src/` | Source: `build.py`, data and texts, styles and scripts (`src/assets/`) |
| `docs/` | The built site that GitHub Pages serves. Don't edit by hand. |
| `screenshots/` | Images for this README |

## Rebuilding

```bash
cd src
python3 build.py                                   # builds ../docs for GitHub Pages
BASE_URL=https://my-domain.org python3 build.py    # with your own domain
```

Texts and data:

- `src/events_base.json`: coordinates, dates on the timeline and photo search queries for the 20 places;
- `src/events_en.json`, `src/events_de.json`, `src/events_uk.json`: the texts of the events in each language;
- `src/bio_en.json`, `src/bio_de.json`, `src/bio_uk.json`: the biography;
- interface strings: the `UI` block in `src/build.py`.

After editing, rebuild and commit `docs/`.

## Sources and credits

- Texts: a retelling of Ernst Jünger's *Storm of Steel*; quotations are our own rendering and may differ from the original wording. Some dates and coordinates are approximate.
- Map: [OpenTopoMap](https://opentopomap.org) (CC-BY-SA), [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, Esri. Library: [Leaflet](https://leafletjs.com).
- 1914 borders: [historical-basemaps](https://github.com/aourednik/historical-basemaps) by A. Ourednik.
- Photographs: [Wikimedia Commons](https://commons.wikimedia.org), loaded live; author and licence are shown for every image.
