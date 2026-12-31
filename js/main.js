import { GAMES, REGIONS } from '../data/games.js';
import { LINKS } from '../data/links.js';
import { LOCATIONS } from '../data/locations.js';
import { MARKER_MAPS } from '../data/markerMaps.js';
import { SHEET } from './baseMap.js';
import { loadAmerica } from './geography.js';
import { filterLocations, MIN_MINOR_QUERY, searchMinorPlaces } from './logic.js';
import { createMap } from './map.js';
import { fetchMinorPlaces } from './minorData.js';
import { placeCard, raiseSheet, unfoldMap } from './motion.js';
import { renderGames, renderGroupDetail, renderMinorDetail, renderMinorResults, renderPlaceDetail, renderPlaces } from './panel.js';
import { loadSettings, loadVisited, saveSettings, saveVisited } from './storage.js';

const STATE_COUNT = 50;
const WORLD_HASH = 'world';
const isWorldId = (id) => id.startsWith('london-') || id.startsWith('world-');
const WIDE_LAYOUT = window.matchMedia('(min-width: 760px)');
const byId = (id) => document.getElementById(id);
const ui = {
  svg: byId('map-svg'), status: byId('map-status'), detail: byId('detail'), about: byId('about'), panel: byId('panel'),
  coverage: byId('coverage'), search: byId('search'), games: byId('games'), allGames: byId('all-games'), noGames: byId('no-games'),
  year: byId('year'), yearLabel: byId('year-label'), yearStops: byId('year-stops'),
  places: byId('places'), placesTitle: byId('places-title'), minorResults: byId('minor-results'),
  results: byId('results'), filters: byId('filters'),
};

const gamesById = new Map(GAMES.map((game) => [game.id, game]));
const placesById = new Map(LOCATIONS.map((place) => [place.id, place]));
const yearByGame = Object.fromEntries(GAMES.map((game) => [game.id, game.year]));
const firstYear = Math.min(...GAMES.map((game) => game.year));
const lastYear = Math.max(...GAMES.map((game) => game.year));
const settingLimits = { gameIds: [...gamesById.keys()], firstYear, lastYear, sheet: SHEET };
const gameOf = (place) => REGIONS[place.region].game;

// Minor place ids look like "mojave/Vault 3"; the first part names the marker file.
const minorMapsByFile = new Map(MARKER_MAPS.map((entry) => [entry.file, entry]));
const minorMapOf = (id) => minorMapsByFile.get(id.split('/', 1)[0]);
const gameOfId = (id) => gameOf(placesById.get(id) ?? minorMapOf(id));
const territories = Object.fromEntries(GAMES.map((game) => [game.id, Object.entries(REGIONS)
  .filter(([, region]) => region.game === game.id && !region.territory)
  .map(([id, region]) => ({ id, name: region.name }))]));
const totals = countByGame(LOCATIONS.map(gameOf));
for (const entry of MARKER_MAPS) totals[gameOf(entry)] += entry.count;

const state = {
  ...loadSettings(settingLimits), // games, maxYear and view
  query: '',
  selectedId: null,
  visited: loadVisited((id) => isWorldId(id) || placesById.has(id) || (id.includes('/') && Boolean(minorMapOf(id)))),
};
let map;
let minorPlaces = []; // Every minor place, loaded on the first search. The map still loads its own per area.
let minorRequest = null;
let world = null; // The second sheet, once it has been opened.
let worldRequest = null;
let isWorldPlaced = false;
let isWorldOpen = false;

let coverageText = '';

async function loadWorldSheet() {
  const { createWorldSheet } = await import('./worldSheet.js');
  return createWorldSheet({
    nodes: {
      svgNode: byId('world-svg'), canvasNode: byId('world-canvas'), dustNode: byId('world-dust'),
      placesNode: byId('world-places'), powersNode: byId('powers'),
    },
    detail: ui.detail,
    getPadding,
    visited: state.visited,
    onCard: () => placeCard(ui.detail),
    onSelect: showPlace,
    onOpenBehind: openAmerica,
  });
}

function setSheet(isWorld) {
  isWorldOpen = isWorld;
  for (const part of ['sheet', 'panel']) {
    byId(`america-${part}`).hidden = isWorld;
    byId(`world-${part}`).hidden = !isWorld;
  }
  byId('switch-sheet').textContent = isWorld ? 'Back to America' : 'Rest of the world';
  ui.status.hidden = true;
  ui.coverage.textContent = isWorld ? 'Europe and Asia, mostly hearsay' : coverageText;
}

async function openWorld() {
  if (!isWorldOpen) {
    closeDetail();
    setSheet(true);
    setAddress('');
  }
  if (!world) await waitForWorld();
  if (!isWorldOpen) return; // Swapped back while it was still loading.
  // Centering needs the sheet's size, which it only has while it is open.
  if (!isWorldPlaced) world.map.showHome({ animate: false });
  isWorldPlaced = true;
  raiseSheet(byId('world-sheet'));
}

async function waitForWorld() {
  ui.status.textContent = 'Unfolding the map…';
  ui.status.hidden = false;
  try {
    worldRequest ??= loadWorldSheet();
    world = await worldRequest;
    ui.status.hidden = true;
  } catch (error) {
    worldRequest = null;
    setSheet(false);
    setAddress('');
    ui.status.textContent = 'The world map could not load. Check your connection and try again.';
    ui.status.hidden = false;
    throw error;
  }
}

function openAmerica() {
  if (!isWorldOpen) return;
  closeDetail();
  setSheet(false);
  setAddress('');
  raiseSheet(byId('america-sheet'));
}

// An empty id leaves only the open sheet in the address.
function setAddress(id) {
  const hash = id || (isWorldOpen ? WORLD_HASH : '');
  history.replaceState(null, '', hash ? `#${hash}` : location.pathname + location.search);
}

const openMap = () => (isWorldOpen ? world?.map : map);

function countByGame(gameIds) {
  const counts = Object.fromEntries(GAMES.map((game) => [game.id, 0]));
  for (const id of gameIds) counts[id] += 1;
  return counts;
}

function renderGameList() {
  renderGames(ui.games, GAMES, {
    active: state.games,
    maxYear: state.maxYear,
    totals,
    visitedCounts: countByGame([...state.visited].filter((id) => !isWorldId(id)).map(gameOfId)),
    territories,
  });
}

function update() {
  const places = filterLocations(LOCATIONS, REGIONS, { ...state, yearByGame });
  if (state.selectedId && !places.some((place) => place.id === state.selectedId)) closeDetail();
  const reached = map.setVisible(places, {
    games: new Set([...state.games].filter((id) => yearByGame[id] <= state.maxYear)),
    query: state.query,
  });
  saveSettings(state, settingLimits);
  coverageText = `${reached.size} of ${STATE_COUNT} states reached`;
  if (!isWorldOpen) ui.coverage.textContent = coverageText;
  ui.yearLabel.textContent = state.maxYear;
  ui.placesTitle.textContent = `Places (${places.length})`;
  renderPlaces(ui.places, places, REGIONS, {
    gamesById, visited: state.visited, selectedId: state.selectedId, openAll: Boolean(state.query.trim()),
  });
  renderSearchResults(places.length);
  placeResults();
}

// While searching, results sit right under the search box. Otherwise the filters come first.
function placeResults() {
  if (state.query.trim()) ui.filters.before(ui.results);
  else ui.filters.after(ui.results);
}

function renderSearchResults(mainCount) {
  if (state.query.trim().length >= MIN_MINOR_QUERY) loadMinorPlaces();
  const found = searchMinorPlaces(minorPlaces, state);
  renderMinorResults(ui.minorResults, found, state.visited);
  const hasOnlyMinor = !mainCount && found.length > 0;
  ui.places.hidden = hasOnlyMinor;
  ui.placesTitle.hidden = hasOnlyMinor;
}

function loadMinorPlaces() {
  if (minorRequest) return;
  minorRequest = Promise.all(MARKER_MAPS.map((entry) => fetchMinorPlaces(entry, gamesById.get(gameOf(entry)))))
    .then((lists) => {
      minorPlaces = lists.flat();
      update();
    })
    .catch((error) => {
      minorRequest = null; // Allows another try with the next letter typed.
      throw error;
    });
}

function showPlace(id, options) {
  if (isWorldOpen) {
    world.show(id, options);
    setAddress(id);
    return;
  }
  const place = placesById.get(id);
  state.selectedId = id;
  renderPlaceDetail(ui.detail, {
    place,
    region: REGIONS[place.region],
    game: gamesById.get(gameOf(place)),
    links: LINKS[id],
    isVisited: state.visited.has(id),
  });
  placeCard(ui.detail);
  map.selectMinor(null);
  map.select(id, options);
  setAddress(id);
  markCurrentInList();
}

function showMinorPlace(place) {
  closeDetail();
  renderMinorDetail(ui.detail, { place, region: REGIONS[place.region], isVisited: state.visited.has(place.id) });
  placeCard(ui.detail);
  map.selectMinor(place.id);
}

function handleMinorResultClick(event) {
  const button = event.target.closest('[data-minor]');
  if (!button) return;
  const place = minorPlaces.find(({ id }) => id === button.dataset.minor);
  showMinorPlace(place);
  map.showMinor(place);
  if (!WIDE_LAYOUT.matches) window.scrollTo({ top: 0 });
}

function closeDetail() {
  state.selectedId = null;
  ui.detail.hidden = true;
  if (isWorldOpen) {
    world?.close();
    setAddress('');
    return;
  }
  map.selectMinor(null);
  map.select(null);
  setAddress('');
  markCurrentInList();
}

function markCurrentInList() {
  for (const button of ui.places.querySelectorAll('[data-place]')) {
    if (button.dataset.place === state.selectedId) {
      button.setAttribute('aria-current', 'true');
      button.closest('details').open = true;
    } else button.removeAttribute('aria-current');
  }
}

function resetFilters() {
  state.games = new Set(gamesById.keys());
  state.maxYear = lastYear;
  state.query = '';
  ui.year.value = lastYear;
  ui.search.value = '';
  renderGameList();
}

async function openFromAddress(options) {
  const id = decodeURIComponent(location.hash.slice(1));
  if (id === WORLD_HASH || isWorldId(id)) {
    await openWorld();
    if (world?.has(id)) showPlace(id, options);
    return;
  }
  if (!placesById.has(id)) return;
  openAmerica();
  revealGame(gameOfId(id));
  showPlace(id, options);
}

function handlePlaceClick(event) {
  const button = event.target.closest('[data-place]');
  if (!button) return;
  showPlace(button.dataset.place);
  if (!WIDE_LAYOUT.matches) window.scrollTo({ top: 0 });
}

// Lifts any filter that hides this game.
function revealGame(game) {
  state.games.add(game);
  if (yearByGame[game] > state.maxYear) {
    state.maxYear = yearByGame[game];
    ui.year.value = state.maxYear;
  }
  state.query = '';
  ui.search.value = '';
  renderGameList();
  update();
}

function goToTerritory(territory) {
  closeDetail();
  revealGame(REGIONS[territory].game);
  map.showTerritory(territory);
  if (!WIDE_LAYOUT.matches) window.scrollTo({ top: 0 });
}

function toggleVisited(id, isVisited) {
  if (isVisited) state.visited.add(id);
  else state.visited.delete(id);
  if (!saveVisited(state.visited)) {
    ui.status.textContent = 'Your browser blocked saving, so visited places will reset when you leave.';
    ui.status.hidden = false;
  }
  if (isWorldId(id)) {
    world.refresh();
    return;
  }
  renderGameList();
  update();
}

function bindEvents() {
  ui.search.addEventListener('input', () => { state.query = ui.search.value; update(); });
  ui.year.addEventListener('input', () => { state.maxYear = Number(ui.year.value); renderGameList(); update(); });
  ui.games.addEventListener('change', ({ target }) => {
    if (target.checked) state.games.add(target.value);
    else state.games.delete(target.value);
    update();
  });
  ui.games.addEventListener('click', (event) => {
    const button = event.target.closest('[data-territory]');
    if (button) goToTerritory(button.dataset.territory);
  });
  ui.allGames.addEventListener('click', () => { resetFilters(); update(); });
  ui.noGames.addEventListener('click', () => { state.games.clear(); renderGameList(); update(); });
  ui.places.addEventListener('click', handlePlaceClick);
  ui.minorResults.addEventListener('click', handleMinorResultClick);
  ui.detail.addEventListener('click', (event) => {
    if (event.target.closest('.close')) closeDetail();
    else handlePlaceClick(event);
  });
  ui.detail.addEventListener('change', ({ target }) => {
    if (target.dataset.visited) toggleVisited(target.dataset.visited, target.checked);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !ui.detail.hidden && !ui.about.open) closeDetail();
  });
  byId('open-about').addEventListener('click', () => {
    ui.about.showModal();
    placeCard(ui.about);
  });
  ui.about.addEventListener('click', ({ target }) => {
    if (target === ui.about || target.closest('.close')) ui.about.close(); // The dialog itself is only hit outside its text.
  });
  byId('switch-sheet').addEventListener('click', () => (isWorldOpen ? openAmerica() : openWorld()));
  byId('go-london').addEventListener('click', () => {
    closeDetail();
    world?.showLondon();
    if (!WIDE_LAYOUT.matches) window.scrollTo({ top: 0 });
  });
  byId('world-places').addEventListener('click', handlePlaceClick);
  byId('zoom-in').addEventListener('click', () => openMap()?.zoomBy(1.8));
  byId('zoom-out').addEventListener('click', () => openMap()?.zoomBy(1 / 1.8));
  byId('zoom-reset').addEventListener('click', () => openMap()?.showHome());
  window.addEventListener('hashchange', () => openFromAddress());
}

// Space covered by the panel and the open card, so the map centers in what is left.
function getPadding() {
  const isWide = WIDE_LAYOUT.matches;
  return {
    top: 0,
    right: isWide ? ui.detail.offsetWidth : 0,
    bottom: isWide ? 0 : ui.detail.offsetHeight,
    left: isWide ? ui.panel.offsetWidth + 16 : 0,
  };
}

async function start() {
  ui.year.min = firstYear;
  ui.year.max = lastYear;
  ui.year.value = state.maxYear;
  byId('first-year').textContent = firstYear;
  byId('last-year').textContent = lastYear;
  ui.yearStops.innerHTML = GAMES.map((game) => `<option value="${game.year}"></option>`).join('');
  map = await createMap({
    geography: await loadAmerica(),
    svgNode: ui.svg,
    canvasNode: byId('map-canvas'),
    dustNode: byId('dust'),
    locations: LOCATIONS,
    regions: REGIONS,
    gamesById,
    getPadding,
    minorMaps: MARKER_MAPS,
    visited: state.visited,
    onViewChange: (view) => {
      state.view = view;
      saveSettings(state, settingLimits);
    },
    onSelect: (id) => showPlace(id),
    onSelectMinor: showMinorPlace,
    onOpenBehind: openWorld,
    onOpenGroup: (places) => {
      closeDetail();
      renderGroupDetail(ui.detail, places, REGIONS, gamesById);
      placeCard(ui.detail);
    },
  });
  bindEvents();
  renderGameList();
  const isPlaceLink = placesById.has(decodeURIComponent(location.hash.slice(1)));
  if (state.view && !isPlaceLink) map.setView(state.view); // A link picks its own zoom.
  else map.showHome({ animate: false });
  update();
  ui.status.hidden = true;
  unfoldMap(byId('map'));
  openFromAddress({ animate: false });
}

start().catch((error) => {
  ui.status.textContent = 'The map could not load. Check your connection and reload the page.';
  throw error;
});
