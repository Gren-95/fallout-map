# Wasteland Road Atlas

A fan-made interactive map of the United States showing where the Fallout games and TV series take place: 191 main places across eight games and the show, on one real map.

**Open the map: https://gren-95.github.io/fallout-map/**

- Zoom and pan, with each game's territory shaded and the states it reaches highlighted
- Zoom in for about 1,170 minor places, loaded per region and dropped again when you zoom out
- Filter by game or by in-game year, and search main places by game name or real name, and minor places by game name
- Tick off main and minor places you have visited (saved in your browser only, along with your filters and map position)
- Jump to any game's map from the side panel
- Animated map, cards and badges
- Read more about each place on Wikipedia and the Fallout wiki
- A second sheet for Europe and Asia: short notes on what the games say, plus the fan-made *Fallout: London* mod. It loads only when opened
- Link straight to a place, for example `#mojave-hoover-dam`

## Preview locally

```bash
npm run dev    # http://localhost:5178, reloads when a file changes
npm test
```

Needs Node 22 or newer. There is nothing to install and no build step.

## Publish on GitHub Pages

1. Push this folder to a GitHub repository.
2. Open Settings, then Pages. Under "Build and deployment" choose "Deploy from a branch".
3. Pick `main` and `/ (root)`, then save.

All paths are relative, so it works at `username.github.io/repo-name/`.

One exception: link previews need a full address. If you host your own copy, change `og:url` and `og:image` in `index.html`.

## Add or correct a place

Edit `data/locations.js`: one row per place. Add its article titles to `data/links.js` (`npm test` tells you if one is missing). Games and regions are in `data/games.js`.
The Europe and Asia sheet lives in `data/world.js`.
Pale badges mark estimated positions, used when the games never tie a place to a real spot.

## Credits

Names and positions of the minor places in `data/markers/` were adapted from the marker data of the [Fallout Wiki](https://fallout.fandom.com/wiki/Special:AllMaps), whose text is under CC BY-SA. Positions were refitted onto the real map.

Map data from Natural Earth (public domain) and the US Census Bureau through us-atlas. Bundles D3, topojson-client and the Overpass, Special Elite and Permanent Marker fonts; their licenses sit next to the files.

Unofficial fan project, not affiliated with or endorsed by Bethesda. Fallout is a trademark of its owner.
