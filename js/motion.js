const WORD_DELAY_MS = 26;

// Opens the map crease by crease: first the columns, then the rows.
export function unfoldMap(element) {
  element.animate([
    { clipPath: 'inset(34% 40% 34% 40%)', filter: 'brightness(0.5)', easing: 'cubic-bezier(.5,0,.2,1)' },
    { clipPath: 'inset(34% 20% 34% 20%)', offset: 0.3, easing: 'cubic-bezier(.5,0,.2,1)' },
    { clipPath: 'inset(34% 0 34% 0)', filter: 'brightness(0.8)', offset: 0.6, easing: 'cubic-bezier(.5,0,.2,1)' },
    { clipPath: 'inset(0)', filter: 'brightness(1)' },
  ], { duration: 1150 });
}

// Pulls the lower sheet out from under the other one and lays it on top.
export function raiseSheet(element) {
  element.animate([
    { transform: 'translate(62px, -36px) rotate(-4deg)', filter: 'brightness(0.6)', easing: 'cubic-bezier(.4,0,.3,1)' },
    { transform: 'translate(13%, -5%) rotate(-6deg) scale(1.03)', filter: 'brightness(0.9)', offset: 0.45, easing: 'cubic-bezier(.4,0,.2,1)' },
    { transform: 'none', filter: 'brightness(1)' },
  ], { duration: 720 });
}

// Slaps the card onto the map, then types its description word by word.
export function placeCard(card) {
  card.animate([
    { transform: 'translateY(-26px) rotate(5deg) scale(1.12)', opacity: 0 },
    { transform: 'translateY(3px) rotate(-1.4deg) scale(0.985)', opacity: 1, offset: 0.6 },
    { transform: 'none', opacity: 1 },
  ], { duration: 340, easing: 'cubic-bezier(.3,.7,.3,1)' });
  const text = card.querySelector('.detail-text');
  if (!text) return;
  const words = text.textContent.split(' ').map((word) => {
    const span = document.createElement('span');
    span.textContent = `${word} `;
    return span;
  });
  text.replaceChildren(...words);
  words.forEach((span, index) => span.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 40, delay: 180 + index * WORD_DELAY_MS, fill: 'backwards', easing: 'steps(1, end)',
  }));
}
