import { createBaseMap, isOnSheetBehind, SHEET } from './baseMap.js';
import { createDust } from './dust.js';
import { clusterPoints, pickVisibleLabels, spreadApart } from './logic.js';
import { createMinorMarkers } from './minorMarkers.js';
import { shieldMarkup } from './shield.js';

const { d3 } = window;

const CLUSTER_RADIUS = 38;
const BADGE_GAP = 30;
const CITY_LABEL_LIMIT = 40;
const FLY_MS = 900;

const MIN_TERRITORY_SIZE = 0.6; // Keeps single-place areas from zooming in to the limit.
const VIEW_SAVE_MS = 400;
const STAMP_MS = 900;
const STAMP_WAVE_MS = 550;

export async function createMap({ geography, svgNode, canvasNode, dustNode, locations, regions, gamesById, getPadding, onSelect, onOpenBehind, onOpenGroup, minorMaps, onSelectMinor, onViewChange, visited }) {
  const { project, maxZoom } = geography;
  const positions = new Map(locations.map((place) => [place.id, project(place.lon, place.lat)]));
  const stateByPlace = new Map(locations.map((place) => [place.id, geography.stateOf(place)]));

  const svg = d3.select(svgNode);
  const cityLayer = svg.append('g').attr('class', 'cities').attr('aria-hidden', 'true');
  const minorLayer = svg.append('g');
  const markerLayer = svg.append('g');

  const baseMap = await createBaseMap({ canvas: canvasNode, ...geography.baseMap });
  const dust = createDust({ canvas: dustNode, sheet: SHEET });

  let visible = locations;
  let selectedId = null;
  let transform = d3.zoomIdentity;
  let frame = 0;
  let viewTimer = 0;
  let stampUntil = 0; // Badges added before this time get stamped on; those from zooming do not.

  const minorMarkers = createMinorMarkers({
    layer: minorLayer, maps: minorMaps, project, regions, gamesById, maxZoom, visited,
    onSelect: onSelectMinor, onLoad: () => draw(),
  });

  const zoom = d3.zoom().scaleExtent([0.2, maxZoom]).on('zoom', (event) => {
    transform = event.transform;
    if (!frame) frame = requestAnimationFrame(draw);
    if (!svgNode.clientWidth) return; // A hidden sheet has no size, so its middle cannot be worked out.
    const view = currentView();
    clearTimeout(viewTimer);
    viewTimer = setTimeout(() => onViewChange(view), VIEW_SAVE_MS);
  });
  svg.call(zoom).on('dblclick.zoom', null);
  const isBehind = (event) => event.target === svgNode && isOnSheetBehind(transform.invert(d3.pointer(event, svgNode)));
  svg.on('click', (event) => { if (isBehind(event)) onOpenBehind(); })
    .on('pointermove', (event) => svg.classed('is-over-behind', isBehind(event)));

  function draw() {
    frame = 0;
    baseMap.moveTo(transform);
    dust.moveTo(transform);
    const occupied = drawMarkers();
    const size = { width: svgNode.clientWidth, height: svgNode.clientHeight };
    drawCities([...occupied, ...minorMarkers.draw(transform, size, occupied, pickVisibleLabels)]);
  }

  function isOnScreen([x, y], margin = 60) {
    return x > -margin && y > -margin && x < svgNode.clientWidth + margin && y < svgNode.clientHeight + margin;
  }

  function drawMarkers() {
    const points = visible.map((place) => {
      const [x, y] = transform.apply(positions.get(place.id));
      return { x, y, place };
    });
    const selected = points.filter((point) => point.place.id === selectedId);
    const others = points.filter((point) => point.place.id !== selectedId);
    // Grouping within each game keeps neighbouring games from sharing a badge.
    const grouped = d3.groups(others, (point) => regions[point.place.region].game)
      .flatMap(([, points]) => clusterPoints(points, CLUSTER_RADIUS))
      .concat(selected.map((point) => ({ x: point.x, y: point.y, points: [point], isFixed: true })))
      .filter((cluster) => isOnScreen([cluster.x, cluster.y]));
    const clusters = spreadApart(grouped, BADGE_GAP)
      .map(describeCluster);

    const badges = clusters.map(badgeBox);
    const priority = [...clusters].sort((a, b) => b.isSelected - a.isSelected || b.points.length - a.points.length);
    const labels = priority.map((c) => labelBox(c.x, c.y + 20, c.label, 7));
    const shown = pickVisibleLabels(labels, badges);
    priority.forEach((cluster, index) => { cluster.hasLabel = shown[index]; });

    markerLayer.selectAll('.marker').data(clusters, (cluster) => cluster.key)
      .join((enter) => {
        const marker = enter.append('g').attr('class', 'marker').attr('tabindex', 0).attr('role', 'button')
          .on('click', (_event, cluster) => activate(cluster))
          .on('keydown', (event, cluster) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            activate(cluster);
          });
        if (performance.now() < stampUntil) {
          marker.classed('is-stamped', true)
            .style('--delay', ({ x }) => `${Math.round((x / svgNode.clientWidth) * STAMP_WAVE_MS)}ms`);
        }
        marker.append('circle').attr('class', 'pulse').attr('r', 20);
        marker.append('circle').attr('class', 'pulse is-late').attr('r', 20);
        marker.append('circle').attr('class', 'focus-ring').attr('r', 24);
        marker.append('g').attr('class', 'badges').html(badgeMarkup);
        marker.append('path').attr('class', 'visited-tick').attr('d', 'M3,4L8,10L18,-7');
        marker.append('text').attr('class', 'marker-label').attr('y', 31);
        return marker;
      })
      .attr('transform', (cluster) => `translate(${cluster.x},${cluster.y})`)
      .attr('aria-label', (cluster) => cluster.accessibleLabel)
      .classed('is-selected', (cluster) => cluster.isSelected)
      .classed('is-visited', (cluster) => cluster.places.length === 1 && visited.has(cluster.places[0].id))
      .select('.marker-label').text((cluster) => (cluster.hasLabel ? cluster.label : ''));

    return badges.concat(labels.filter((_label, index) => shown[index]));
  }

  function describeCluster(cluster) {
    const places = cluster.points.map((point) => point.place);
    const isSingle = places.length === 1;
    const game = gamesById.get(regions[places[0].region].game);
    const regionNames = [...new Set(places.map((place) => regions[place.region].name))];
    const groupLabel = mostCommon(places.map((place) => regions[place.region].name));
    return {
      ...cluster,
      places,
      game,
      isSelected: isSingle && places[0].id === selectedId,
      key: places.map((place) => place.id).join('|'),
      label: isSingle ? places[0].name : groupLabel,
      accessibleLabel: isSingle ? `${places[0].name}, ${game.name}` : `${places.length} places in ${regionNames.join(', ')}, ${game.name}. Zoom in`,
    };
  }

  function badgeMarkup({ game, places }) {
    const isApproximate = places.length === 1 && places[0].isApproximate;
    return shieldMarkup(game, { isApproximate }) + countMarkup(places.length);
  }

  function drawCities(occupied) {
    const nearby = geography.cities
      .filter((city) => transform.k > 1.6 + city.rank * 0.8)
      .map((city) => ({ ...city, screen: transform.apply(city.position) }))
      .filter((city) => isOnScreen(city.screen, 0))
      .slice(0, CITY_LABEL_LIMIT);
    const boxes = nearby.map((city) => labelBox(city.screen[0], city.screen[1] - 14, city.name, 6.4));
    const shown = pickVisibleLabels(boxes, occupied);
    cityLayer.selectAll('text').data(nearby.filter((_city, index) => shown[index]), (city) => city.name + city.position)
      .join('text').text((city) => city.name)
      .attr('x', (city) => city.screen[0]).attr('y', (city) => city.screen[1] - 3);
  }

  function activate(cluster) {
    if (cluster.places.length === 1) {
      onSelect(cluster.places[0].id);
      return;
    }
    const target = boundsOf(cluster.places);
    const canSeparate = Math.max(target.width, target.height) * maxZoom > CLUSTER_RADIUS * 2;
    if (canSeparate && transform.k < maxZoom * 0.95) flyToBounds(target);
    else onOpenGroup(cluster.places);
  }

  function boundsOf(places) {
    const points = places.map((place) => positions.get(place.id));
    const [x0, x1] = d3.extent(points, (p) => p[0]);
    const [y0, y1] = d3.extent(points, (p) => p[1]);
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, width: x1 - x0, height: y1 - y0 };
  }

  function flyToBounds({ x, y, width, height }, { margin = 60, animate = true } = {}) {
    const pad = getPadding();
    const roomX = Math.max(80, svgNode.clientWidth - pad.left - pad.right - margin * 2);
    const roomY = Math.max(80, svgNode.clientHeight - pad.top - pad.bottom - margin * 2);
    const k = Math.min(maxZoom, roomX / Math.max(width, 0.01), roomY / Math.max(height, 0.01));
    flyTo(x, y, k, animate);
  }

  // The middle of the area not covered by the panel or a card.
  function openMiddle() {
    const pad = getPadding();
    return [
      pad.left + (svgNode.clientWidth - pad.left - pad.right) / 2,
      pad.top + (svgNode.clientHeight - pad.top - pad.bottom) / 2,
    ];
  }

  // Stored as a map position, so it also fits a window of another size.
  function currentView() {
    const [x, y] = transform.invert(openMiddle());
    return { x, y, k: transform.k };
  }

  function flyTo(x, y, k, animate = true) {
    const [middleX, middleY] = openMiddle();
    const next = d3.zoomIdentity.translate(middleX, middleY).scale(k).translate(-x, -y);
    (animate ? svg.transition().duration(FLY_MS) : svg.interrupt()).call(zoom.transform, next);
  }

  new ResizeObserver(draw).observe(svgNode);

  function territories() {
    return d3.groups(visible.filter((place) => !regions[place.region].isMention), (place) => regions[place.region].territory ?? place.region).map(([region, places]) => {
      const { width, height } = boundsOf(places);
      return {
        points: places.map((place) => positions.get(place.id)),
        padding: Math.max(geography.minPadding, Math.hypot(width, height) * 0.08),
        color: gamesById.get(regions[region].game).color,
      };
    });
  }

  function reachedStates() {
    return new Set(visible.map((place) => stateByPlace.get(place.id)).filter(Boolean));
  }

  return {
    // Redraws for a new filter result and returns the names of the states it touches.
    setVisible(places, minorFilter) {
      visible = places;
      stampUntil = performance.now() + STAMP_MS;
      minorMarkers.setFilter(minorFilter);
      const reached = reachedStates();
      baseMap.update(territories(), reached);
      draw();
      return reached;
    },
    select(id, { animate = true } = {}) {
      selectedId = id;
      if (id) {
        const [x, y] = positions.get(id);
        const nearest = d3.min(locations, (place) => {
          const [px, py] = positions.get(place.id);
          return Math.hypot(px - x, py - y) || Infinity;
        });
        const separatingZoom = (CLUSTER_RADIUS * 1.6) / nearest;
        flyTo(x, y, Math.max(transform.k, Math.min(maxZoom, Math.max(geography.selectZoom, separatingZoom))), animate);
      }
      draw();
    },
    selectMinor(id) {
      minorMarkers.select(id);
      draw();
    },
    showMinor({ id, file, lat, lon }) {
      minorMarkers.select(id);
      const [x, y] = project(lon, lat);
      flyTo(x, y, Math.min(maxZoom, Math.max(transform.k, minorMarkers.zoomFor(file))));
    },
    // Flies to the area one in-game map covers, main and minor places included.
    showTerritory(territory) {
      const isInTerritory = (region) => (regions[region].territory ?? region) === territory;
      const points = locations.filter((place) => isInTerritory(place.region)).map((place) => positions.get(place.id));
      for (const map of minorMaps.filter((entry) => isInTerritory(entry.region))) {
        points.push(project(map.west, map.north), project(map.east, map.north),
          project(map.west, map.south), project(map.east, map.south));
      }
      const [x0, x1] = d3.extent(points, (point) => point[0]);
      const [y0, y1] = d3.extent(points, (point) => point[1]);
      flyToBounds({
        x: (x0 + x1) / 2, y: (y0 + y1) / 2,
        width: Math.max(x1 - x0, MIN_TERRITORY_SIZE), height: Math.max(y1 - y0, MIN_TERRITORY_SIZE),
      }, { margin: 40 });
    },
    redraw: draw,
    showHome({ animate = true } = {}) {
      flyToBounds(geography.home, { margin: 12, animate });
    },
    setView({ x, y, k }) {
      flyTo(x, y, Math.min(k, maxZoom), false);
    },
    zoomBy(factor) {
      svg.transition().duration(250).call(zoom.scaleBy, factor);
    },
  };
}

function badgeBox({ x, y }) {
  return { x: x - 15, y: y - 16, width: 30, height: 32 };
}

function countMarkup(count) {
  if (count === 1) return '';
  return `<g transform="translate(13,-13)"><circle r="10" class="count-disc"/><text class="count" y="1">${count}</text></g>`;
}

function labelBox(x, y, text, characterWidth) {
  const width = text.length * characterWidth + 8;
  return { x: x - width / 2, y, width, height: 16 };
}

function mostCommon(values) {
  const count = (value) => values.filter((other) => other === value).length;
  return values.reduce((best, value) => (count(value) > count(best) ? value : best));
}
