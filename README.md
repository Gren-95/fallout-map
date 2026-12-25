<div align="center">

<a href="https://gren-95.github.io/fallout-map/"><img src="preview.jpg" alt="A weathered paper map of the United States covered in road-sign badges" width="100%"></a>

# Wasteland Road Atlas

**Where the Fallout games and TV series take place, on one real map.**

[![Open the map](https://img.shields.io/badge/Open%20the%20map-8a3b17?style=for-the-badge&labelColor=2a1d13)](https://gren-95.github.io/fallout-map/)
![Main places](https://img.shields.io/badge/main_places-191-2f5a55?style=for-the-badge&labelColor=2a1d13)
![Minor places](https://img.shields.io/badge/minor_places-1173-b3782a?style=for-the-badge&labelColor=2a1d13)
![npm dependencies](https://img.shields.io/badge/npm_dependencies-0-57432f?style=for-the-badge&labelColor=2a1d13)

[Features](#features) · [What is on it](#what-is-on-the-map) · [Run it](#run-it-locally) · [Add a place](#add-or-correct-a-place) · [Credits](#credits)

</div>

## Two maps, one table

America lies on top. The rest of the world waits underneath, with its edge sticking out. Click it to swap.

<div align="center"><img src="docs/swap.gif" alt="The America map being swapped for the map of Europe and Asia" width="800"></div>

## Features

- 🗺️ **Every title gets its own badge.** Its territory is shaded, and the states it reaches turn gold
- 🔍 **Zoom in for 1,173 minor places.** They load per region and go away again when you zoom out
- 🔎 **Search everything,** from Hoover Dam to Coyote Den
- ✅ **Tick off where you have been.** Ticks, filters and map position are saved in your browser only
- ⏳ **Filter by title or in-game year,** from 2102 to 2296
- 📖 **Read more** about each place on Wikipedia and the Fallout wiki
- 🌍 **Europe and Asia,** with short notes on what the games say, plus the fan-made *Fallout: London* mod
- 🔗 **Link straight to a place,** for example [`#mojave-hoover-dam`](https://gren-95.github.io/fallout-map/#mojave-hoover-dam)

| Up close in the Mojave | *Fallout: London*, a fan-made mod |
|:---:|:---:|
| <img src="docs/mojave.jpg" alt="The Mojave with Hoover Dam selected and its card open"> | <img src="docs/london.jpg" alt="London with Westminster selected and its card open"> |

<details>
<summary><b>On a phone</b></summary>
<br>
<div align="center"><img src="docs/phone.jpg" alt="Diamond City on a phone-sized screen" width="300"></div>
</details>

## What is on the map

| | Title | Set in | Areas | Main places | Minor places |
|:---:|---|:---:|---|:---:|:---:|
| <img src="docs/badges/fo76.svg" width="36" alt=""> | **Fallout 76** | 2102 | Appalachia, The Pitt, Atlantic City | 29 | 369 |
| <img src="docs/badges/fo1.svg" width="36" alt=""> | **Fallout** | 2161 | Southern California | 12 |  |
| <img src="docs/badges/tactics.svg" width="36" alt=""> | **Fallout Tactics** | 2197 | The Midwest | 15 |  |
| <img src="docs/badges/bos.svg" width="36" alt=""> | **Brotherhood of Steel** | 2208 | Texas | 3 |  |
| <img src="docs/badges/fo2.svg" width="36" alt=""> | **Fallout 2** | 2241 | Northern California, Pacific Ocean | 14 |  |
| <img src="docs/badges/fo3.svg" width="36" alt=""> | **Fallout 3** | 2277 | Capital Wasteland, Point Lookout, The Pitt, Anchorage | 31 | 203 |
| <img src="docs/badges/fnv.svg" width="36" alt=""> | **Fallout: New Vegas** | 2281 | Mojave Wasteland, Zion Canyon, Big MT, Sierra Madre, The Divide | 30 | 285 |
| <img src="docs/badges/fo4.svg" width="36" alt=""> | **Fallout 4** | 2287 | The Commonwealth, Far Harbor, Nuka-World | 29 | 316 |
| <img src="docs/badges/show.svg" width="36" alt=""> | **Fallout (TV series)** | 2296 | Los Angeles, New Vegas (series) | 28 |  |
| <img src="docs/badges/london.svg" width="36" alt=""> | **Fallout: London** (fan-made mod) | 2237 | London | 13 | |

Pale badges on the map are estimates, used when the games never tie a place to a real spot. All minor places are estimates too.

## Run it locally

```bash
npm run dev    # http://localhost:5178, reloads when a file changes
npm test
```

Needs Node 22 or newer. There is nothing to install and no build step.

<details>
<summary><b>Host your own copy on GitHub Pages</b></summary>

1. Fork this repository, or push the folder to a new one.
2. Open Settings, then Pages. Under "Build and deployment" choose "Deploy from a branch".
3. Pick `main` and `/ (root)`, then save.
4. Change `og:url` and `og:image` in `index.html` to your address, so link previews work.

All other paths are relative, so it works at `username.github.io/repo-name/`.
</details>

<details>
<summary><b>Find your way around the code</b></summary>

| Where | What |
|---|---|
| `data/locations.js` | The main places, one row each |
| `data/links.js` | Wikipedia and Fallout wiki titles |
| `data/games.js` | Titles and regions |
| `data/world.js` | The Europe and Asia sheet |
| `data/markers/` | Minor places, one file per in-game map |
| `js/baseMap.js` | Draws the paper map on a canvas |
| `js/map.js` | Zoom, badges and labels |
| `js/main.js` | Ties the map and side panel together |
</details>

## Add or correct a place

The easy way: [suggest it with this form](https://github.com/Gren-95/fallout-map/issues/new?template=place.yml).

To do it yourself, add a row to `data/locations.js` and its article titles to `data/links.js`. `npm test` tells you if something is missing.

## Support

If you enjoy this map, you can [donate with PayPal](https://paypal.me/gren9559).

## Credits

Names and positions of the minor places in `data/markers/` were adapted from the marker data of the [Fallout Wiki](https://fallout.fandom.com/wiki/Special:AllMaps), whose text is under CC BY-SA. Positions were refitted onto the real map.

Map data from Natural Earth (public domain) and the US Census Bureau through us-atlas. Bundles [D3](https://d3js.org), [topojson-client](https://github.com/topojson/topojson-client) and the Overpass, Special Elite and Permanent Marker fonts; their licenses sit next to the files.

<div align="center"><sub>Unofficial fan project, not affiliated with or endorsed by Bethesda or Team FOLON. Fallout is a trademark of its owner.</sub></div>
