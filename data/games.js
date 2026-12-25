// `year` is the in-game year in which each game opens.
export const GAMES = [
  { id: 'fo76', code: '76', name: 'Fallout 76', year: 2102, color: '#5b4470', isSpinOff: false },
  { id: 'fo1', code: '1', name: 'Fallout', year: 2161, color: '#8f2a1c', isSpinOff: false },
  { id: 'tactics', code: 'T', name: 'Fallout Tactics', year: 2197, color: '#45494a', isSpinOff: true },
  { id: 'bos', code: 'B', name: 'Brotherhood of Steel', year: 2208, color: '#743148', isSpinOff: true },
  { id: 'fo2', code: '2', name: 'Fallout 2', year: 2241, color: '#9a4310', isSpinOff: false },
  { id: 'fo3', code: '3', name: 'Fallout 3', year: 2277, color: '#3d5a32', isSpinOff: false },
  { id: 'fnv', code: 'NV', name: 'Fallout: New Vegas', year: 2281, color: '#6f5210', isSpinOff: false },
  { id: 'fo4', code: '4', name: 'Fallout 4', year: 2287, color: '#2f4f6b', isSpinOff: false },
  { id: 'show', code: 'TV', name: 'Fallout (TV series)', year: 2296, color: '#2b5a4e', isSpinOff: false, isShow: true },
];

// `addOn` names the DLC or update a region came from. `territory` merges a region into another one
// for shading and listing, for updates that extend an existing in-game map.
export const REGIONS = {
  appalachia: { game: 'fo76', name: 'Appalachia' },
  skyline: { game: 'fo76', name: 'Appalachia', addOn: 'Skyline Valley', territory: 'appalachia' },
  burning: { game: 'fo76', name: 'Appalachia', addOn: 'Burning Springs', territory: 'appalachia' },
  pitt76: { game: 'fo76', name: 'The Pitt', addOn: 'Expeditions: The Pitt' },
  atlantic: { game: 'fo76', name: 'Atlantic City', addOn: 'Expeditions: Atlantic City' },
  socal: { game: 'fo1', name: 'Southern California' },
  midwest: { game: 'tactics', name: 'The Midwest' },
  texas: { game: 'bos', name: 'Texas' },
  norcal: { game: 'fo2', name: 'Northern California' },
  offshore: { game: 'fo2', name: 'Pacific Ocean' },
  capital: { game: 'fo3', name: 'Capital Wasteland' },
  pointLookout: { game: 'fo3', name: 'Point Lookout', addOn: 'Point Lookout' },
  pitt: { game: 'fo3', name: 'The Pitt', addOn: 'The Pitt' },
  anchorage: { game: 'fo3', name: 'Anchorage', addOn: 'Operation: Anchorage' },
  mojave: { game: 'fnv', name: 'Mojave Wasteland' },
  zion: { game: 'fnv', name: 'Zion Canyon', addOn: 'Honest Hearts' },
  bigMt: { game: 'fnv', name: 'Big MT', addOn: 'Old World Blues' },
  madre: { game: 'fnv', name: 'Sierra Madre', addOn: 'Dead Money' },
  divide: { game: 'fnv', name: 'The Divide', addOn: 'Lonesome Road' },
  commonwealth: { game: 'fo4', name: 'The Commonwealth' },
  farHarbor: { game: 'fo4', name: 'Far Harbor', addOn: 'Far Harbor' },
  showLa: { game: 'show', name: 'Los Angeles' },
  showMojave: { game: 'show', name: 'New Vegas (series)' },
  nukaWorld: { game: 'fo4', name: 'Nuka-World', addOn: 'Nuka-World' },
};
