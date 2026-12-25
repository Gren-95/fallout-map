// Drifting dust and embers rising from the burnt paper edges. Everything shifts with the map when it moves.
const DUST_COUNT = 42;
const EMBER_LIMIT = 26;
const EMBER_CHANCE = 0.35;
const FRAME_MS = 33;
const REST_MS = 130; // Hidden while the map moves: a full-screen layer is too costly then.
const WIND = 0.55;
const DUST_COLOR = '#f0d9a4';
const EMBER_COLORS = ['#ffb14a', '#f07a26', '#c9431a'];

const between = (low, high) => low + Math.random() * (high - low);
const wrap = (value, limit) => ((value % limit) + limit) % limit;

export function createDust({ canvas, sheet }) {
  const context = canvas.getContext('2d');
  let view = null;
  let movedAt = 0;
  let dust = [];
  let embers = [];
  let lastFrame = 0;

  function resize() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    dust = Array.from({ length: DUST_COUNT }, () => ({
      x: between(0, canvas.width), y: between(0, canvas.height),
      size: between(1, 2.6), speed: between(0.4, 1.5), phase: between(0, 6.3), alpha: between(0.12, 0.42),
    }));
  }

  function moveTo(next) {
    if (view) {
      const scale = next.k / view.k;
      for (const speck of [...dust, ...embers]) {
        speck.x = next.x + (speck.x - view.x) * scale;
        speck.y = next.y + (speck.y - view.y) * scale;
      }
    }
    view = next;
    movedAt = performance.now();
    canvas.style.visibility = 'hidden';
  }

  function addEmber() {
    if (!view || embers.length >= EMBER_LIMIT || Math.random() > EMBER_CHANCE) return;
    const edge = Math.random() < 0.5 ? sheet.y + 10 : sheet.y + sheet.height - 10;
    const y = view.y + edge * view.k;
    const x = between(0, canvas.width);
    const left = view.x + sheet.x * view.k;
    const isOnEdge = y > 0 && y < canvas.height && x > left && x < left + sheet.width * view.k;
    if (!isOnEdge) return;
    embers.push({
      x, y, life: 1, fade: between(0.008, 0.02), rise: between(0.4, 1.3), phase: between(0, 6.3),
      size: between(1.2, 2.8), color: EMBER_COLORS[Math.floor(between(0, EMBER_COLORS.length))],
    });
  }

  function draw(time) {
    canvas.style.visibility = 'visible';
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = DUST_COLOR;
    for (const speck of dust) {
      speck.x = wrap(speck.x + speck.speed * WIND, canvas.width);
      speck.y = wrap(speck.y + Math.sin(time / 1400 + speck.phase) * 0.25, canvas.height);
      context.globalAlpha = speck.alpha;
      context.fillRect(speck.x, speck.y, speck.size * 1.6, speck.size);
    }
    addEmber();
    embers = embers.filter((ember) => ember.life > 0);
    for (const ember of embers) {
      ember.life -= ember.fade;
      ember.y -= ember.rise;
      ember.x += WIND + Math.sin(time / 300 + ember.phase) * 0.5;
      context.globalAlpha = Math.max(0, ember.life) * between(0.65, 1);
      context.fillStyle = ember.color;
      context.fillRect(ember.x, ember.y, ember.size, ember.size);
    }
    context.globalAlpha = 1;
  }

  function tick(time) {
    requestAnimationFrame(tick);
    if (!canvas.width) return; // This sheet is not the open one.
    if (time - lastFrame < FRAME_MS || performance.now() - movedAt < REST_MS) return;
    lastFrame = time;
    draw(time);
  }

  new ResizeObserver(resize).observe(canvas);
  resize();
  requestAnimationFrame(tick); // Browsers pause this by themselves while the tab is hidden.
  return { moveTo };
}
