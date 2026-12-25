// Describes what each sheet shows: its shapes, projection and labels. js/map.js draws either one.
import { THAMES, WORLD_POWERS } from '../data/world.js';

const { d3, topojson } = window;

const MAP_WIDTH = 975;
const MAP_HEIGHT = 610;
const CENTER = [MAP_WIDTH / 2, MAP_HEIGHT / 2];
// Leaves room around the sheet, so the one behind it shows.
const HOME = { x: CENTER[0], y: CENTER[1], width: 1050, height: 660 };
const AMERICA_SCALE = 1300;
// Alaska and Hawaii are drawn as insets, as in a printed atlas: [x, y, width, height].
const INSETS = [[-66, 462, 276, 146], [212, 520, 128, 88]];
const AMERICA_LAYERS = ['states', 'neighbours', 'urban', 'lakes', 'rivers', 'roads'];
// Points that must fit on the world sheet: Ireland, Lapland, Kamchatka, Japan, the Philippines and Yemen.
const WORLD_EDGES = [[-11, 52], [-9, 37], [25, 71], [160, 58], [146, 43], [127, 6], [45, 12]];
const THAMES_WIDTH = 0.018; // About 200 m in map units.

async function loadLayer(name) {
  const response = await fetch(`data/geo/${name}.json`);
  if (!response.ok) throw new Error(`Could not load map layer ${name}: ${response.status}`);
  return response.json();
}

const toFeatures = (topology) => topojson.feature(topology, Object.values(topology.objects)[0]).features;

function innerBorders(topology) {
  const mesh = topojson.mesh(topology, Object.values(topology.objects)[0], (a, b) => a !== b);
  return mesh.coordinates.map((coordinates) => ({ type: 'LineString', coordinates }));
}

// Rounds the bends of a line that has only a few points.
function smoothPath(projection) {
  const line = d3.line().curve(d3.curveCatmullRom);
  return Object.assign((feature) => line(feature.coordinates.map((point) => projection(point))), {
    bounds: d3.geoPath(projection).bounds,
  });
}

export async function loadAmerica() {
  const [layers, cities] = await Promise.all([Promise.all(AMERICA_LAYERS.map(loadLayer)), loadLayer('cities')]);
  const [states, neighbours, urban, lakes, rivers, roads] = layers.map(toFeatures);
  const withInsets = d3.geoAlbersUsa().scale(AMERICA_SCALE).translate(CENTER);
  const mainland = d3.geoAlbers().scale(AMERICA_SCALE).translate(CENTER);
  const insetPath = d3.geoPath(withInsets);
  const mainlandPath = d3.geoPath(mainland);
  return {
    project: (lon, lat) => (lat > 50 ? withInsets : mainland)([lon, lat]),
    stateOf: ({ lon, lat }) => states.find((feature) => d3.geoContains(feature, [lon, lat]))?.properties.name,
    cities: cities.map(([name, rank, lon, lat]) => ({ name, rank, position: mainland([lon, lat]) })),
    home: HOME,
    maxZoom: 500,
    selectZoom: 8,
    minPadding: 1.2,
    baseMap: {
      behind: { name: 'Rest of the world', image: 'textures/worldSheet.webp' },
      insets: INSETS,
      isOccupied: true,
      layers: {
        neighbours: { features: neighbours, path: mainlandPath },
        states: { features: states, path: insetPath },
        urban: { features: urban, path: mainlandPath },
        lakes: { features: lakes, path: mainlandPath },
        rivers: { features: rivers, path: mainlandPath },
        borders: { features: innerBorders(layers[0]), path: insetPath },
        roads: { features: roads, path: mainlandPath },
      },
    },
  };
}

export async function loadWorld() {
  const [countries, london, cities] = await Promise.all(['world', 'london', 'worldCities'].map(loadLayer));
  const projection = d3.geoMercator() // North stays up everywhere, so London is not tilted.
    .fitExtent([[10, 10], [MAP_WIDTH - 10, MAP_HEIGHT - 10]], { type: 'MultiPoint', coordinates: WORLD_EDGES });
  const path = d3.geoPath(projection);
  return {
    project: (lon, lat) => projection([lon, lat]),
    stateOf: () => undefined,
    cities: cities.map(([name, lon, lat]) => ({ name, rank: 0, position: projection([lon, lat]) })),
    home: HOME,
    maxZoom: 2500,
    selectZoom: 3,
    minPadding: 0.1,
    baseMap: {
      behind: { name: 'America', image: 'textures/americaSheet.webp' },
      landColors: new Map(WORLD_POWERS.flatMap(({ color, countries: names }) => names.map((name) => [name, color]))),
      riverWidth: THAMES_WIDTH,
      layers: {
        states: { features: toFeatures(countries), path },
        urban: { features: toFeatures(london), path },
        rivers: { features: [{ type: 'LineString', coordinates: THAMES }], path: smoothPath(projection) },
        borders: { features: innerBorders(countries), path },
      },
    },
  };
}
