import { shieldIcon } from './shield.js';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (text) => text.replace(/[&<>"']/g, (character) => ESCAPES[character]);

export function renderGames(container, games, { active, maxYear, totals, visitedCounts, territories }) {
  container.innerHTML = games.map((game) => {
    const total = totals[game.id];
    const visited = visitedCounts[game.id];
    const [mainMap, ...addOnMaps] = territories[game.id];
    return `<div class="game-row${game.year > maxYear ? ' is-later' : ''}" style="--game:${game.color}">
      <label class="game">
        <input type="checkbox" value="${game.id}" ${active.has(game.id) ? 'checked' : ''}>
        ${shieldIcon(game)}
        <span class="game-name">${escapeHtml(game.name)}
          <small>${game.year}, ${visited ? `${visited} of ${total} visited` : `${total} places`}${game.isSpinOff ? ', spin-off' : ''}</small></span>
      </label>
      ${visited ? `<div class="progress" aria-hidden="true"><span style="width:${Math.max(2, (visited / total) * 100)}%"></span></div>` : ''}
      <div class="game-maps">
        <button type="button" class="go" data-territory="${mainMap.id}" aria-label="Go to the ${escapeHtml(game.name)} map">Go to map</button>
        ${addOnMaps.map(({ id, name }) => `<button type="button" class="add-on" data-territory="${id}">${escapeHtml(name)}</button>`).join('')}
      </div></div>`;
  }).join('');
}

const MINOR_RESULT_LIMIT = 40;

export function renderMinorResults(container, places, visited) {
  container.hidden = !places.length;
  const rest = places.length - MINOR_RESULT_LIMIT;
  container.innerHTML = `<h2>Small places (${places.length})</h2>
    <ul>${places.slice(0, MINOR_RESULT_LIMIT).map(({ id, name, game }) => (
    `<li><button type="button" class="minor-result" data-minor="${escapeHtml(id)}">${shieldIcon(game)}<span>${escapeHtml(name)}${
      visited.has(id) ? ' <span class="visited-mark">visited</span>' : ''}<small>${escapeHtml(game.name)}</small></span></button></li>`)).join('')}</ul>
    ${rest > 0 ? `<p class="empty">And ${rest} more. Keep typing to narrow it down.</p>` : ''}`;
}

const openedRegions = new WeakMap(); // The regions the reader has open, per list. Kept while a search unfolds them all.

// Regions fold. `openAll` unfolds them for a search or a short list; otherwise the reader's own choice is kept.
export function renderPlaces(container, places, regions, { gamesById, visited, selectedId, openAll }) {
  const isSearchResult = container.querySelector('details[data-auto], .empty');
  if (!isSearchResult) {
    openedRegions.set(container, new Set([...container.querySelectorAll('details[open]')].map((node) => node.dataset.region)));
  }
  if (!places.length) {
    container.innerHTML = '<p class="empty">No places match. Try a shorter search, or turn more titles on.</p>';
    return;
  }
  const opened = openedRegions.get(container);
  container.innerHTML = [...groupByTerritory(places, regions)].map(([regionId, items]) => {
    const isOpen = openAll || opened.has(regionId) || items.some((place) => place.id === selectedId);
    const visitedCount = items.filter((place) => visited.has(place.id)).length;
    return `<details data-region="${regionId}" ${isOpen ? 'open' : ''} ${openAll ? 'data-auto' : ''}>
    <summary>${shieldIcon(gamesById.get(regions[regionId].game))}<h3>${escapeHtml(regions[regionId].name)}</h3>
      <span class="region-count">${visitedCount ? `${visitedCount} of ` : ''}${items.length}</span></summary>
    <ul>${items.map((place) => `<li><button type="button" data-place="${place.id}"
      ${place.id === selectedId ? 'aria-current="true"' : ''}>${escapeHtml(place.name)}${
  visited.has(place.id) ? ' <span class="visited-mark">visited</span>' : ''}</button></li>`).join('')}</ul></details>`;
  }).join('');
}

function linkMarkup(baseUrl, title, siteName) {
  if (!title) return '';
  const url = baseUrl + encodeURIComponent(title.replaceAll(' ', '_'));
  return `<li><a href="${url}" target="_blank" rel="noopener">${escapeHtml(title)}</a> on ${siteName}</li>`;
}

function visitedMarkup(id, isVisited) {
  return `<label class="visited"><input type="checkbox" data-visited="${escapeHtml(id)}" ${isVisited ? 'checked' : ''}>
      I have been here</label>`;
}

export function renderPlaceDetail(container, { place, region, game, links, isVisited }) {
  const [wikipediaTitle, falloutTitle] = links;
  container.style.setProperty('--game', game.color);
  container.innerHTML = `
    <button type="button" class="close" aria-label="Close">&times;</button>
    <div class="detail-head">${shieldIcon(game)}<h2 tabindex="-1">${escapeHtml(place.name)}</h2></div>
    <p class="detail-text">${escapeHtml(place.text)}</p>
    <dl>
      <dt>Title</dt><dd>${escapeHtml(game.name)}</dd>
      ${region.addOn ? `<dt>Add-on</dt><dd>${escapeHtml(region.addOn)}</dd>` : ''}
      <dt>Set in</dt><dd>${game.year}</dd>
      <dt>Real place</dt><dd>${escapeHtml(place.realPlace)}${place.isApproximate ? ' (estimate)' : ''}</dd>
    </dl>
    <h3>Read more</h3>
    <ul class="read-more">
      ${linkMarkup('https://en.wikipedia.org/wiki/', wikipediaTitle, 'Wikipedia')}
      ${linkMarkup('https://fallout.fandom.com/wiki/', falloutTitle, 'the Fallout wiki')}
    </ul>
    ${visitedMarkup(place.id, isVisited)}`;
  container.hidden = false;
}

export function renderMinorDetail(container, { place, region, isVisited }) {
  container.style.setProperty('--game', place.game.color);
  container.innerHTML = `
    <button type="button" class="close" aria-label="Close">&times;</button>
    <div class="detail-head">${shieldIcon(place.game)}<h2 tabindex="-1">${escapeHtml(place.name)}</h2></div>
    <dl>
      <dt>Title</dt><dd>${escapeHtml(place.game.name)}</dd>
      <dt>Region</dt><dd>${escapeHtml(region.name)}</dd>
      ${region.addOn ? `<dt>Add-on</dt><dd>${escapeHtml(region.addOn)}</dd>` : ''}
      <dt>Position</dt><dd>Estimated from the in-game map</dd>
    </dl>
    ${place.article ? `<h3>Read more</h3><ul class="read-more">${
  linkMarkup('https://fallout.fandom.com/wiki/', place.article, 'the Fallout wiki')}</ul>` : ''}
    ${visitedMarkup(place.id, isVisited)}`;
  container.hidden = false;
}

export function renderPowers(container, powers) {
  container.innerHTML = powers.map(({ name, color }) => (
    `<li><span class="swatch" style="background:${color}"></span>${escapeHtml(name)}</li>`)).join('');
}

const ARTICLE_SITES = {
  wikipedia: ['https://en.wikipedia.org/wiki/', 'Wikipedia'],
  fallout: ['https://fallout.fandom.com/wiki/', 'the Fallout wiki'],
};

// Only London can be ticked off: the other notes are places nobody can visit in a game.
export function renderWorldDetail(container, { place, title, isVisited }) {
  const [baseUrl, siteName] = ARTICLE_SITES[place.site];
  container.style.setProperty('--game', title.color);
  container.innerHTML = `
    <button type="button" class="close" aria-label="Close">&times;</button>
    <div class="detail-head">${shieldIcon(title)}<h2 tabindex="-1">${escapeHtml(place.name)}</h2></div>
    <p class="detail-text">${escapeHtml(place.text)}</p>
    <dl>
      <dt>Source</dt><dd>${escapeHtml(title.name)}</dd>
      ${title.year ? `<dt>Set in</dt><dd>${title.year}</dd>` : ''}
    </dl>
    <h3>Read more</h3>
    <ul class="read-more">${linkMarkup(baseUrl, place.article, siteName)}</ul>
    ${title.isNote ? '' : visitedMarkup(place.id, isVisited)}`;
  container.hidden = false;
}

export function renderGroupDetail(container, places, regions, gamesById) {
  container.style.setProperty('--game', 'var(--sign)');
  container.innerHTML = `
    <button type="button" class="close" aria-label="Close">&times;</button>
    <div class="detail-head"><h2 tabindex="-1">${places.length} places at this spot</h2></div>
    <ul class="group">${places.map((place) => `<li><button type="button" data-place="${place.id}">${
  shieldIcon(gamesById.get(regions[place.region].game))}${escapeHtml(place.name)}</button></li>`).join('')}</ul>`;
  container.hidden = false;
}

function groupByTerritory(places, regions) {
  const groups = new Map();
  for (const place of places) {
    const territory = regions[place.region].territory ?? place.region;
    groups.set(territory, [...(groups.get(territory) ?? []), place]);
  }
  return groups;
}
