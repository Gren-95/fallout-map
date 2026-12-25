import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, REGIONS } from '../data/games.js';
import { LINKS } from '../data/links.js';
import { MARKER_MAPS } from '../data/markerMaps.js';
import { LOCATIONS } from '../data/locations.js';
import { WORLD_GROUPS, WORLD_PLACES, WORLD_POWERS, WORLD_TITLES } from '../data/world.js';
import { clusterPoints, filterLocations, pickVisibleLabels, searchMinorPlaces, spreadApart, thinOut } from '../js/logic.js';
import { parseSettings } from '../js/storage.js';

const yearByGame = Object.fromEntries(GAMES.map((game) => [game.id, game.year]));
const everything = { games: new Set(GAMES.map((game) => game.id)), maxYear: 2296, query: '', yearByGame };
const filter = (changes) => filterLocations(LOCATIONS, REGIONS, { ...everything, ...changes });

test('should give every place a unique id and a known region', () => {
  assert.equal(new Set(LOCATIONS.map((place) => place.id)).size, LOCATIONS.length);
  for (const place of LOCATIONS) assert.ok(REGIONS[place.region], place.name);
});

test('should give every place a link entry with a Fallout wiki article', () => {
  assert.deepEqual(Object.keys(LINKS).sort(), LOCATIONS.map((place) => place.id).sort());
  for (const [id, [, falloutTitle]] of Object.entries(LINKS)) assert.ok(falloutTitle, id);
});

test('should link every region to a game and use every region', () => {
  const ids = new Set(GAMES.map((game) => game.id));
  for (const [id, region] of Object.entries(REGIONS)) {
    assert.ok(ids.has(region.game), id);
    assert.ok(LOCATIONS.some((place) => place.region === id), id);
  }
});

test('should keep coordinates within the United States and nearby sea', () => {
  for (const { name, lat, lon, text, realPlace } of LOCATIONS) {
    assert.ok(lat > 24 && lat < 72 && lon > -170 && lon < -66, name);
    assert.ok(text && realPlace, name);
  }
});

test('should return every place when no filter is set', () => {
  assert.equal(filter({}).length, LOCATIONS.length);
});

test('should hide games that are off or set after the chosen year', () => {
  assert.ok(filter({ games: new Set(['fo3']) }).every((place) => REGIONS[place.region].game === 'fo3'));
  assert.ok(filter({ maxYear: 2102 }).every((place) => REGIONS[place.region].game === 'fo76'));
  assert.equal(filter({ games: new Set() }).length, 0);
});

test('should search names, real places and regions without case or outer spaces', () => {
  assert.ok(filter({ query: '  hoover DAM ' }).some((place) => place.name === 'Hoover Dam'));
  assert.ok(filter({ query: 'fenway park' }).some((place) => place.name === 'Diamond City'));
  assert.equal(filter({ query: 'zzzz(' }).length, 0);
});

test('should group close points and leave distant ones alone', () => {
  const clusters = clusterPoints([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 100, y: 0 }], 30);
  assert.deepEqual(clusters.map((cluster) => [cluster.x, cluster.points.length]), [[5, 2], [100, 1]]);
  assert.deepEqual(clusterPoints([], 30), []);
});

test('should match every minor marker file to its index entry', () => {
  for (const map of MARKER_MAPS) {
    const rows = JSON.parse(readFileSync(new URL(`../data/markers/${map.file}.json`, import.meta.url)));
    assert.equal(rows.length, map.count, map.file);
    assert.ok(REGIONS[map.region], map.file);
    assert.equal(new Set(rows.map(([name]) => name)).size, rows.length, `${map.file} has repeated names`);
    for (const [name, lat, lon] of rows) {
      const isInside = lat >= map.south - 0.001 && lat <= map.north + 0.001 && lon >= map.west - 0.001 && lon <= map.east + 0.001;
      assert.ok(name && isInside, `${map.file}: ${name}`);
    }
  }
});

test('should thin out crowded points but keep the first', () => {
  const points = [{ x: 0, y: 0 }, { x: 5, y: 0 }, { x: 40, y: 0 }, { x: -3, y: 2 }];
  assert.deepEqual(thinOut(points, 10), [points[0], points[2]]);
});

test('should only merge a region into a territory of the same game', () => {
  for (const region of Object.values(REGIONS).filter((item) => item.territory)) {
    assert.equal(REGIONS[region.territory].game, region.game);
  }
});

test('should separate markers at the same spot and leave fixed ones in place', () => {
  const [a, b] = spreadApart([{ x: 5, y: 5, isFixed: true }, { x: 5, y: 5 }], 30);
  assert.deepEqual([a.x, a.y], [5, 5]);
  assert.ok(Math.hypot(b.x - a.x, b.y - a.y) >= 29.9);
});

test('should drop later labels that overlap earlier ones', () => {
  const box = (x) => ({ x, y: 0, width: 10, height: 10 });
  assert.deepEqual(pickVisibleLabels([box(0), box(5), box(10)]), [true, false, true]);
  assert.deepEqual(pickVisibleLabels([box(0), box(20)], [box(5)]), [false, true]);
});

test('should restore valid settings and replace damaged ones', () => {
  const limits = { gameIds: ['fo1', 'fo3'], firstYear: 2102, lastYear: 2287, sheet: { x: -10, y: -10, width: 100, height: 50 } };
  const view = { x: 1, y: 2, k: 3 };
  assert.deepEqual(parseSettings({ hidden: ['fo1', 'gone'], maxYear: 2200, view }, limits), { games: new Set(['fo3']), maxYear: 2200, view });
  assert.deepEqual(parseSettings({ hidden: ['fo1', 'fo3'], maxYear: 2200, view: null }, limits).games, new Set());
  const defaults = { games: new Set(['fo1', 'fo3']), maxYear: 2287, view: null };
  for (const damaged of [null, 5, 'x', {}, { hidden: 1, maxYear: '9', view: { x: 'a', y: 0, k: 0 } },
    { view: { x: -1644, y: 5, k: 1 } }, { view: { x: 5, y: 41, k: 1 } }]) {
    assert.deepEqual(parseSettings(damaged, limits), defaults);
  }
});

test('should give every world place a unique id, a known group and an article', () => {
  const ids = new Set(WORLD_PLACES.map((place) => place.id));
  const titles = new Set(WORLD_TITLES.map((title) => title.id));
  assert.equal(ids.size, WORLD_PLACES.length);
  for (const { id, region, site, article, lat, lon } of WORLD_PLACES) {
    assert.match(id, /^(world|london)-/);
    assert.ok(titles.has(WORLD_GROUPS[region].game), id);
    assert.ok(['wikipedia', 'fallout'].includes(site) && article, id);
    assert.ok(lat > 0 && lat < 72 && lon > -12 && lon < 150, id);
  }
  for (const place of LOCATIONS) assert.ok(!ids.has(place.id) && !/^(world|london)-/.test(place.id), place.id);
});

test('should only shade countries that exist on the world map, once each', () => {
  const { objects } = JSON.parse(readFileSync(new URL('../data/geo/world.json', import.meta.url)));
  const known = new Set(objects.countries.geometries.map((shape) => shape.properties.name));
  const shaded = WORLD_POWERS.flatMap((power) => power.countries);
  assert.equal(new Set(shaded).size, shaded.length);
  for (const name of shaded) assert.ok(known.has(name), name);
});

test('should find minor places by name within the shown games, best matches first', () => {
  const nv = { id: 'fnv', year: 2281 };
  const fo4 = { id: 'fo4', year: 2287 };
  const places = [['Old Coyote Mines', nv], ['Coyote Den', nv], ['Coyote Farm', fo4]]
    .map(([name, game]) => ({ name, game, searchText: name.toLowerCase() }));
  const search = (changes) => searchMinorPlaces(places, { games: new Set(['fnv', 'fo4']), maxYear: 2296, query: ' COYOTE ', ...changes })
    .map((place) => place.name);
  assert.deepEqual(search(), ['Coyote Den', 'Coyote Farm', 'Old Coyote Mines']);
  assert.deepEqual(search({ maxYear: 2281 }), ['Coyote Den', 'Old Coyote Mines']);
  assert.deepEqual(search({ games: new Set(['fo4']) }), ['Coyote Farm']);
  assert.deepEqual(search({ query: 'c' }), []);
  assert.deepEqual(search({ query: '' }), []);
});
