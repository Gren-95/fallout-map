// Minor map markers, stored per game map in data/markers/ and fetched only when zoomed in.
// Rows are [name, latitude, longitude, wiki article]: 0 means the article has the same name, null means none.
// Positions come from in-game maps fitted onto the real map, so all of them are estimates.
export const MARKER_MAPS = [
  { file: 'capital', region: 'capital', count: 152, south: 38.7743, north: 39.6291, west: -77.457, east: -76.9835 },
  { file: 'commonwealth', region: 'commonwealth', count: 235, south: 42.1913, north: 42.5304, west: -71.4309, east: -70.8531 },
  { file: 'mojave', region: 'mojave', count: 169, south: 35.3385, north: 36.483, west: -115.6614, east: -114.5664 },
  { file: 'appalachia', region: 'appalachia', count: 369, south: 37.4414, north: 39.8395, west: -82.3273, east: -78.0953 },
  { file: 'far-harbor', region: 'farHarbor', count: 39, south: 44.2157, north: 44.4327, west: -68.4534, east: -68.156 },
  { file: 'nuka-world', region: 'nukaWorld', count: 42, south: 42.2097, north: 42.2865, west: -72.0499, east: -71.9552 },
  { file: 'sierra-madre', region: 'madre', count: 7, south: 36.2944, north: 36.3003, west: -112.6085, east: -112.5937 },
  { file: 'zion', region: 'zion', count: 51, south: 37.2392, north: 37.3546, west: -113.0679, east: -112.9636 },
  { file: 'big-mt', region: 'bigMt', count: 35, south: 36.5142, north: 36.5847, west: -116.2468, east: -116.1543 },
  { file: 'divide', region: 'divide', count: 23, south: 36.3137, north: 36.3923, west: -117.0464, east: -116.8355 },
  { file: 'pitt', region: 'pitt', count: 6, south: 40.4209, north: 40.4553, west: -80.0066, east: -79.975 },
  { file: 'point-lookout', region: 'pointLookout', count: 30, south: 38.0324, north: 38.0854, west: -76.3718, east: -76.2985 },
  { file: 'adams', region: 'capital', count: 4, south: 38.8036, north: 38.8144, west: -76.8742, east: -76.8616 },
  { file: 'anchorage', region: 'anchorage', count: 11, south: 61.1985, north: 61.2112, west: -149.9181, east: -149.8385 },
];
