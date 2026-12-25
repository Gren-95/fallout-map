// The second sheet: Europe and Asia. Loaded only when somebody opens it.
import { WORLD_GROUPS, WORLD_PLACES, WORLD_POWERS, WORLD_TITLES } from '../data/world.js';
import { loadWorld } from './geography.js';
import { createMap } from './map.js';
import { renderGroupDetail, renderPlaces, renderPowers, renderWorldDetail } from './panel.js';

const placesById = new Map(WORLD_PLACES.map((place) => [place.id, place]));
const titlesById = new Map(WORLD_TITLES.map((title) => [title.id, title]));

export async function createWorldSheet({ nodes, detail, getPadding, visited, onCard, onSelect, onOpenBehind }) {
  let selectedId = null;
  const map = await createMap({
    ...nodes,
    geography: await loadWorld(),
    locations: WORLD_PLACES,
    regions: WORLD_GROUPS,
    gamesById: titlesById,
    minorMaps: [],
    visited,
    getPadding,
    onSelect,
    onOpenBehind,
    onSelectMinor: () => {},
    onViewChange: () => {},
    onOpenGroup(places) {
      select(null);
      renderGroupDetail(detail, places, WORLD_GROUPS, titlesById);
      onCard();
    },
  });

  function renderList() {
    renderPlaces(nodes.placesNode, WORLD_PLACES, WORLD_GROUPS, { gamesById: titlesById, visited, selectedId, openAll: true });
  }

  function select(id, options) {
    selectedId = id;
    map.select(id, options);
    renderList();
  }

  function renderDetail() {
    const place = placesById.get(selectedId);
    const title = titlesById.get(WORLD_GROUPS[place.region].game);
    renderWorldDetail(detail, { place, title, isVisited: visited.has(place.id) });
  }

  renderPowers(nodes.powersNode, WORLD_POWERS);
  map.setVisible(WORLD_PLACES, { games: new Set(), query: '' });
  renderList();

  return {
    map,
    has: (id) => placesById.has(id),
    show(id, options) {
      selectedId = id;
      renderDetail();
      onCard();
      select(id, options);
    },
    close: () => select(null),
    showLondon: () => map.showTerritory('london'),
    refresh() {
      map.redraw();
      renderList();
    },
  };
}
