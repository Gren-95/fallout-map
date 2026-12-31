# Wasteland Road Atlas

A map of where the Fallout games and the TV series take place, drawn on the real United States. It has 191 main places and 1,173 minor ones.

https://gren-95.github.io/fallout-map/

![The map, with road-sign badges for each game](preview.jpg)

Zoom in to see the minor places, or search for one by name. You can filter by title or by in-game year, and tick off places you have been to. Ticks and filters are saved in your browser and nowhere else.

Each place has a card with links to Wikipedia and the Fallout wiki where there is an article. Main places also have their own address, for example [#mojave-hoover-dam](https://gren-95.github.io/fallout-map/#mojave-hoover-dam).

![The Mojave with the Hoover Dam card open](docs/mojave.jpg)

There is a second map of Europe and Asia under the first one. Click its edge to swap them. It has notes on what the games say about those countries, and the places from Fallout: London, which is a fan-made mod.

![Swapping between the two maps](docs/swap.gif)

## What is on the map

| Badge | Title | Set in | Areas | Main places | Minor places |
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

A pale badge means the position is a guess, because the games never tie that place to a real spot. The positions of all minor places are estimates.

## Running it

You need Node 22 or newer. There are no packages to install and no build step.

```bash
npm run dev    # http://localhost:5178, reloads when a file changes
npm test
```

To host a copy on GitHub Pages, fork the repository and set Pages to deploy from `main` and `/ (root)`. Change `og:url` and `og:image` in `index.html` to your own address, or link previews will point here.

## Adding or correcting a place

Use [this form](https://github.com/Gren-95/fallout-map/issues/new?template=place.yml), or edit the files yourself:

- `data/locations.js` has the main places, one row each
- `data/links.js` has their Wikipedia and Fallout wiki titles
- `data/games.js` has the titles and regions
- `data/world.js` has the Europe and Asia map
- `data/markers/` has the minor places, one file per in-game map

`npm test` will tell you if a new place is missing something.

## Credits

Names and positions of the minor places in `data/markers/` were adapted from the marker data of the [Fallout Wiki](https://fallout.fandom.com/wiki/Special:AllMaps), whose text is under CC BY-SA. I refitted the positions onto the real map.

Map data is from Natural Earth (public domain) and the US Census Bureau through us-atlas. The site bundles [D3](https://d3js.org), [topojson-client](https://github.com/topojson/topojson-client) and the Overpass, Special Elite and Permanent Marker fonts. Their licenses are next to the files.

If you like the map, you can [donate with PayPal](https://paypal.me/gren9559).

This is an unofficial fan project, not affiliated with or endorsed by Bethesda or Team FOLON. Fallout is a trademark of its owner.
