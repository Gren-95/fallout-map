const VISITED_KEY = 'wasteland-road-atlas:visited';
const SETTINGS_KEY = 'wasteland-road-atlas:settings-2';

// Storage can be blocked or hold damaged data; the map still works without it.
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

// Returns false when the browser refuses to store the value.
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadVisited(isKnownId) {
  const saved = read(VISITED_KEY);
  return new Set(Array.isArray(saved) ? saved.filter((id) => typeof id === 'string' && isKnownId(id)) : []);
}

export const saveVisited = (visited) => write(VISITED_KEY, [...visited]);

export const loadSettings = (limits) => parseSettings(read(SETTINGS_KEY), limits);

// Hidden titles are stored, not shown ones, so anything added to the map later appears by itself.
export function saveSettings({ games, maxYear, view }, { gameIds, lastYear }) {
  const hidden = gameIds.filter((id) => !games.has(id));
  return write(SETTINGS_KEY, { hidden, maxYear: maxYear === lastYear ? null : maxYear, view });
}

// Keeps only the saved values that still make sense, and falls back to showing everything.
export function parseSettings(saved, { gameIds, firstYear, lastYear, sheet }) {
  const { hidden, maxYear, view } = saved && typeof saved === 'object' ? saved : {};
  const isYearValid = Number.isInteger(maxYear) && maxYear >= firstYear && maxYear <= lastYear;
  const isViewValid = Boolean(view) && [view.x, view.y, view.k].every(Number.isFinite) && view.k > 0
    && view.x >= sheet.x && view.x <= sheet.x + sheet.width && view.y >= sheet.y && view.y <= sheet.y + sheet.height;
  return {
    games: new Set(gameIds.filter((id) => !(Array.isArray(hidden) && hidden.includes(id)))),
    maxYear: isYearValid ? maxYear : lastYear,
    view: isViewValid ? { x: view.x, y: view.y, k: view.k } : null,
  };
}
