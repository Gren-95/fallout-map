// Road-sign badges: a highway shield for the main series, a circle for spin-offs, a screen with aerials for the show,
// a torn note for places that are only mentioned.
const SHIELD = 'M-11,-11Q-5.5,-8 0,-12Q5.5,-8 11,-11Q15,-2 11,5Q7,11 0,14Q-7,11 -11,5Q-15,-2 -11,-11Z';
const SCREEN = 'M-13,-7Q0,-10 13,-7Q15,2 13,11Q0,14 -13,11Q-15,2 -13,-7ZM-1,-8L-7,-15L1,-8.6L8,-15Z';
const NOTE = 'M-11,-11L11,-12L12,6L5,13L-12,12Z';
const CIRCLE = 'M-12,1a12,12 0 1,0 24,0a12,12 0 1,0 -24,0Z';

// Chipped paint and one bullet hole, kept clear of the number.
const DAMAGE = '<path d="M-11,-10L-7,-8.6L-9.4,-6.4L-12.4,-6ZM12.6,1L9.8,2.6L10.6,5.4ZM-6,9.4L-3,10L-3.8,12.2Z" fill="#b9a883"/>'
  + '<circle cx="7.6" cy="-6.6" r="1.9" fill="#1c1410" stroke="#b9a883" stroke-width="0.9"/>';
const BONE = '#e9dcbc';

export function shieldMarkup(game, { isApproximate = false } = {}) {
  const outline = outlineOf(game);
  return `<path d="${outline}" fill="${BONE}" stroke="${BONE}" stroke-width="4.6"/>`
    + `<path d="${outline}" fill="${isApproximate ? BONE : game.color}" stroke="${game.color}" stroke-width="2.4"/>`
    + (isApproximate ? '' : DAMAGE)
    + `<text y="1.2" class="shield-code" fill="${isApproximate ? game.color : BONE}" data-length="${game.code.length}">${game.code}</text>`;
}

function outlineOf(game) {
  if (game.isShow) return SCREEN;
  if (game.isNote) return NOTE;
  return game.isSpinOff ? CIRCLE : SHIELD;
}

export function shieldIcon(game) {
  return `<svg class="shield-icon" viewBox="-17 -16 34 34" aria-hidden="true">${shieldMarkup(game)}</svg>`;
}
