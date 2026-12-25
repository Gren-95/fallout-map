// Pre-war occupations scrawled onto the paper: Canada annexed by force, Mexico held for its oil.
// Sizes and positions are in map units, so the marks stay on the map like everything else printed there.
const MARKS = [
  {
    inside: [-106, 56], color: '#7d1f12', spacing: 8, lineWidth: 2, alpha: 0.32,
    title: { text: 'Canada', x: 480, y: 4, size: 40 },
    note: { text: 'Annexed by force, 2072', x: 480, y: 27, size: 15 },
    textAlpha: 0.85,
  },
  {
    inside: [-102, 23.6], color: '#2a1d13', spacing: 24, lineWidth: 0.7, alpha: 0.28,
    title: { text: 'Mexico', x: 402, y: 596, size: 19 },
    note: { text: 'Occupied for its oil, 2051', x: 402, y: 610, size: 9 },
    textAlpha: 0.85,
  },
];
const FONT = '"Permanent Marker"';

export async function createOccupationMarks(neighbours, area) {
  await document.fonts.load(`20px ${FONT}`);
  const marks = MARKS.map((mark) => ({
    ...mark,
    country: neighbours.find(({ feature }) => window.d3.geoContains(feature, mark.inside)),
    hatching: createHatching(area, mark.spacing),
  }));
  return (context) => marks.forEach((mark) => drawMark(context, mark));
}

function createHatching({ x, y, width, height }, spacing) {
  const path = new Path2D();
  for (let start = x - height; start < x + width; start += spacing) {
    path.moveTo(start, y + height);
    path.lineTo(start + height, y);
  }
  return path;
}

function drawMark(context, { country, hatching, color, lineWidth, alpha, title, note, textAlpha }) {
  context.save();
  context.save();
  context.clip(country.path);
  context.globalAlpha = alpha;
  context.strokeStyle = color;
  context.lineWidth = lineWidth;
  context.stroke(hatching);
  context.restore();
  context.globalAlpha = textAlpha;
  context.fillStyle = color;
  context.textAlign = 'center';
  for (const { text, x, y, size } of [title, note]) {
    context.font = `${size}px ${FONT}`;
    context.fillText(text, x, y);
  }
  context.restore();
}
