// Draws the paper map (land, roads, stains, creases, burnt edges) on one canvas.
// While the view moves, the finished picture is only shifted and scaled, which is cheap.
// It is redrawn sharply once the movement pauses or leaves the prepared area.
import { createOccupationMarks } from './occupation.js';

const { d3 } = window;

export const SHEET = { x: -130, y: -75, width: 1235, height: 760 };
// The other map lies under the open one, turned a little so its edges stick out.
const SHEET_BEHIND = { angle: (-4 * Math.PI) / 180, shiftX: 62, shiftY: -36, shade: '#17100b2e' };
// Its name, written on the part that sticks out: measured from the middle and the top edge of that sheet.
const BEHIND_LABEL = { x: 330, y: 40, font: "21px 'Permanent Marker'", color: '#e9dcbc' };
const BLEED = 3;
const FOLDS = { columns: 5, rows: 3 };
const MARGIN = 0.3; // Extra area prepared around the window, as a share of its size.
const SETTLE_MS = 140;
const MIN_REDRAW_GAP_MS = 250;
const MAX_SCALE_DRIFT = 2.4;
const MAX_PIXEL_RATIO = 1.5;
const GRIME_TILE = 900;
const DASH_MAX_ZOOM = 24; // Dashes over long lines get costly far in, and add nothing there.
const COLORS = {
  water: '#66786b', neighbours: '#7d7054', land: '#a3916b', reached: '#cf9c48', urban: '#5e3d1f',
  river: '#586a5c', border: '#46331f', road: '#7c3114', ink: '#2a1d13', foldDark: '#2a1d1355', foldLight: '#ffe9b530',
};

const SHEET_CENTER = [SHEET.x + SHEET.width / 2, SHEET.y + SHEET.height / 2];

function isOnSheet(x, y) {
  return x >= SHEET.x && x <= SHEET.x + SHEET.width && y >= SHEET.y && y <= SHEET.y + SHEET.height;
}

// Whether a point in map units is on the part of the lower sheet that sticks out.
export function isOnSheetBehind([x, y]) {
  const dx = x - SHEET_CENTER[0] - SHEET_BEHIND.shiftX;
  const dy = y - SHEET_CENTER[1] - SHEET_BEHIND.shiftY;
  const cos = Math.cos(-SHEET_BEHIND.angle);
  const sin = Math.sin(-SHEET_BEHIND.angle);
  return !isOnSheet(x, y) && isOnSheet(SHEET_CENTER[0] + dx * cos - dy * sin, SHEET_CENTER[1] + dx * sin + dy * cos);
}

function loadImage(url) {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image);
}

function toShapes(features, path) {
  return features.map((feature) => ({ path: new Path2D(path(feature) ?? ''), bounds: path.bounds(feature), feature }));
}

export async function createBaseMap({ canvas, layers, behind, insets = [], isOccupied = false, landColors = new Map(), riverWidth = 0 }) {
  const [grime, scorch] = await Promise.all([loadImage('textures/grime.webp'), loadImage('textures/scorch.webp')]);
  const context = canvas.getContext('2d');
  const grimePattern = context.createPattern(grime, 'repeat');
  const shapes = Object.fromEntries(Object.entries(layers)
    .map(([name, { features, path }]) => [name, toShapes(features, path)]));

  const drawOccupation = isOccupied ? await createOccupationMarks(shapes.neighbours, SHEET) : () => {};

  let sheetBehind = null; // Not waited for: the open map matters more.
  let territories = [];
  let reached = new Set();
  let current = d3.zoomIdentity;
  let drawn = null;
  let drawnAt = 0;
  let settleTimer = 0;
  let size = { width: 0, height: 0 };

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas.parentElement;
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    size = { width, height, marginX: Math.round(width * MARGIN), marginY: Math.round(height * MARGIN), ratio };
    const fullWidth = width + size.marginX * 2;
    const fullHeight = height + size.marginY * 2;
    canvas.width = Math.round(fullWidth * ratio);
    canvas.height = Math.round(fullHeight * ratio);
    Object.assign(canvas.style, {
      width: `${fullWidth}px`, height: `${fullHeight}px`, left: `${-size.marginX}px`, top: `${-size.marginY}px`,
      transformOrigin: `${size.marginX}px ${size.marginY}px`,
    });
    redraw();
  }

  function moveTo(transform) {
    current = transform;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(redraw, SETTLE_MS);
    if (!drawn) return;
    const scale = current.k / drawn.k;
    const left = current.x - scale * drawn.x;
    const top = current.y - scale * drawn.y;
    canvas.style.transform = `translate(${left}px, ${top}px) scale(${scale})`;
    if (hasDrifted(scale, left, top) && performance.now() - drawnAt > MIN_REDRAW_GAP_MS) redraw();
  }

  function hasDrifted(scale, left, top) {
    if (scale > MAX_SCALE_DRIFT) return true;
    const { width, height, marginX, marginY } = size;
    return left - marginX * scale > 0 || top - marginY * scale > 0
      || left + (width + marginX) * scale < width || top + (height + marginY) * scale < height;
  }

  function redraw() {
    clearTimeout(settleTimer);
    if (!size.width) return;
    const { k, x, y } = current;
    const { ratio, marginX, marginY } = size;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.setTransform(ratio * k, 0, 0, ratio * k, ratio * (x + marginX), ratio * (y + marginY));
    drawSheetBehind();
    context.save();
    context.beginPath();
    context.rect(SHEET.x, SHEET.y, SHEET.width, SHEET.height);
    context.clip();
    drawGeography(k);
    drawFolds(k);
    drawGrime();
    context.restore();
    // Slightly larger than the sheet, so no straight paper edge shows past the burnt one.
    context.drawImage(scorch, SHEET.x - BLEED, SHEET.y - BLEED, SHEET.width + BLEED * 2, SHEET.height + BLEED * 2);
    drawn = current;
    drawnAt = performance.now();
    canvas.style.transform = 'none';
  }

  function drawSheetBehind() {
    if (!sheetBehind) return;
    context.save();
    context.translate(SHEET_CENTER[0] + SHEET_BEHIND.shiftX, SHEET_CENTER[1] + SHEET_BEHIND.shiftY);
    context.rotate(SHEET_BEHIND.angle);
    context.drawImage(sheetBehind, -SHEET.width / 2, -SHEET.height / 2, SHEET.width, SHEET.height);
    context.fillStyle = SHEET_BEHIND.shade;
    context.fillRect(-SHEET.width / 2, -SHEET.height / 2, SHEET.width, SHEET.height);
    context.font = BEHIND_LABEL.font;
    context.textAlign = 'center';
    context.fillStyle = BEHIND_LABEL.color;
    context.fillText(behind.name, BEHIND_LABEL.x, BEHIND_LABEL.y - SHEET.height / 2);
    context.restore();
  }

  function visibleShapes(list = []) {
    const { k, x, y } = current;
    const left = (-size.marginX - x) / k;
    const top = (-size.marginY - y) / k;
    const right = (size.width + size.marginX - x) / k;
    const bottom = (size.height + size.marginY - y) / k;
    return list.filter(({ bounds: [[x0, y0], [x1, y1]] }) => x1 >= left && x0 <= right && y1 >= top && y0 <= bottom);
  }

  function fill(list, color, alpha = 1) {
    context.globalAlpha = alpha;
    for (const shape of visibleShapes(list)) {
      context.fillStyle = typeof color === 'function' ? color(shape) : color;
      context.fill(shape.path);
    }
    context.globalAlpha = 1;
  }

  function stroke(list, color, width, alpha = 1, dash = []) {
    const { k } = current;
    context.globalAlpha = alpha;
    context.strokeStyle = color;
    context.lineWidth = width / k;
    context.setLineDash(k < DASH_MAX_ZOOM ? dash.map((length) => length / k) : []);
    for (const shape of visibleShapes(list)) context.stroke(shape.path);
    context.setLineDash([]);
    context.globalAlpha = 1;
  }

  function landColor({ feature }) {
    const { name } = feature.properties;
    return reached.has(name) ? COLORS.reached : landColors.get(name) ?? COLORS.land;
  }

  function drawGeography(k) {
    context.fillStyle = COLORS.water;
    context.fillRect(SHEET.x, SHEET.y, SHEET.width, SHEET.height);
    fill(shapes.neighbours, COLORS.neighbours);
    drawOccupation(context);
    for (const [x, y, width, height] of insets) {
      context.fillStyle = COLORS.water;
      context.fillRect(x, y, width, height);
      context.strokeStyle = COLORS.ink;
      context.lineWidth = 1.5 / k;
      context.strokeRect(x, y, width, height);
    }
    fill(shapes.states, landColor);
    fill(shapes.urban, COLORS.urban, 0.4);
    context.globalCompositeOperation = 'multiply';
    fill(territories, ({ color }) => color, 0.36);
    context.globalCompositeOperation = 'source-over';
    stroke(shapes.rivers, COLORS.river, Math.max(1.3, riverWidth * k));
    fill(shapes.lakes, COLORS.water);
    stroke(shapes.borders, COLORS.border, 1.2, 0.8, [7, 3, 1.5, 3]);
    stroke(shapes.roads, COLORS.road, 1.2, 0.6);
  }

  function drawFolds(k) {
    const line = (color, offset) => {
      context.strokeStyle = color;
      context.lineWidth = 2 / k;
      context.beginPath();
      for (let i = 1; i < FOLDS.columns; i += 1) {
        const x = SHEET.x + (SHEET.width * i) / FOLDS.columns + offset / k;
        context.moveTo(x, SHEET.y);
        context.lineTo(x, SHEET.y + SHEET.height);
      }
      for (let i = 1; i < FOLDS.rows; i += 1) {
        const y = SHEET.y + (SHEET.height * i) / FOLDS.rows + offset / k;
        context.moveTo(SHEET.x, y);
        context.lineTo(SHEET.x + SHEET.width, y);
      }
      context.stroke();
    };
    line(COLORS.foldDark, 0);
    line(COLORS.foldLight, 2);
  }

  // Two sizes of the same stains fade into each other, so they stay fixed to the map at every zoom level.
  function drawGrime() {
    const { k, x, y } = current;
    const level = Math.log2(k) - Math.floor(Math.log2(k));
    const nearScale = 2 ** level;
    context.fillStyle = grimePattern;
    for (const [scale, alpha] of [[nearScale, 1 - level], [nearScale / 2, level]]) {
      const tile = GRIME_TILE * scale;
      // The pattern is placed in map units, so undo the map scale and keep the offset small for precision.
      const matrix = new DOMMatrix().translate(-x / k, -y / k).scale(1 / k).translate(x % tile, y % tile).scale(scale);
      grimePattern.setTransform(matrix);
      context.globalAlpha = alpha;
      context.fillRect(SHEET.x, SHEET.y, SHEET.width, SHEET.height);
    }
    context.globalAlpha = 1;
  }

  new ResizeObserver(resize).observe(canvas.parentElement);
  resize();
  Promise.all([loadImage(behind.image), document.fonts.load(BEHIND_LABEL.font)]).then(([image]) => {
    sheetBehind = image;
    redraw();
  });

  return {
    moveTo,
    // Territories are { points, padding, color } in map units.
    update(nextTerritories, reachedStates) {
      reached = reachedStates;
      territories = nextTerritories.map(({ points, padding, color }) => {
        const outline = padOutline(points, padding);
        const [x0, x1] = d3.extent(outline, (point) => point[0]);
        const [y0, y1] = d3.extent(outline, (point) => point[1]);
        return { path: new Path2D(`M${outline.join('L')}Z`), bounds: [[x0, y0], [x1, y1]], color };
      });
      redraw();
    },
  };
}

// A rounded outline around all points: the hull of a small circle placed on each one.
function padOutline(points, padding) {
  const steps = d3.range(24).map((step) => (step * Math.PI) / 12);
  return d3.polygonHull(points.flatMap(([x, y]) => (
    steps.map((angle) => [x + Math.cos(angle) * padding, y + Math.sin(angle) * padding]))));
}
