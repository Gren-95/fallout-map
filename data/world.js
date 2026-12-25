// The second sheet. World notes are places the games only mention; London comes from a fan-made mod.
// Titles and groups use the same shape as GAMES and REGIONS, so both sheets share the map code.
export const WORLD_TITLES = [
  { id: 'note', code: 'i', name: 'Mentioned in the games', color: '#57432f', isNote: true },
  { id: 'london', code: 'L', name: 'Fallout: London (fan-made mod)', year: 2237, color: '#34466b', isSpinOff: true },
];

export const WORLD_GROUPS = {
  europe: { game: 'note', name: 'Europe', isMention: true },
  middleEast: { game: 'note', name: 'Middle East', isMention: true },
  asia: { game: 'note', name: 'Asia', isMention: true },
  london: { game: 'london', name: 'Fallout: London' },
};

// Which countries belonged to the Commonwealth is never listed, so that shading is a guess.
export const WORLD_POWERS = [
  { name: 'European Commonwealth (members are a guess)', color: '#8b9470', countries: ['France', 'Germany', 'Italy', 'Spain', 'Portugal', 'Belgium', 'Netherlands', 'Luxembourg', 'Austria', 'Denmark', 'Ireland', 'United Kingdom', 'Greece', 'Norway', 'Sweden', 'Finland'] },
  { name: 'Middle Eastern oil states', color: '#cf9c48', countries: ['Saudi Arabia', 'Iraq', 'Iran', 'Kuwait', 'Qatar', 'United Arab Emirates', 'Oman', 'Yemen', 'Jordan', 'Syria', 'Bahrain'] },
  { name: 'Soviet Union', color: '#94694a', countries: ['Russia', 'Ukraine', 'Belarus', 'Moldova', 'Estonia', 'Latvia', 'Lithuania', 'Georgia', 'Armenia', 'Azerbaijan', 'Kazakhstan', 'Uzbekistan', 'Turkmenistan', 'Kyrgyzstan', 'Tajikistan'] },
  { name: 'China', color: '#a8492e', countries: ['China'] },
];

// The river through London, simplified by hand from bridge to bridge: [longitude, latitude].
export const THAMES = [
  [-0.515, 51.433], [-0.342, 51.404], [-0.3085, 51.411], [-0.307, 51.457], [-0.287, 51.487], [-0.2695, 51.473],
  [-0.253, 51.473], [-0.2305, 51.488], [-0.2131, 51.4668], [-0.188, 51.4649], [-0.1726, 51.4811], [-0.1499, 51.4846],
  [-0.127, 51.4875], [-0.1232, 51.4944], [-0.1219, 51.5009], [-0.12, 51.5062], [-0.1169, 51.5086], [-0.1044, 51.5097],
  [-0.0942, 51.5091], [-0.0877, 51.5079], [-0.0754, 51.5055], [-0.058, 51.5035], [-0.045, 51.5065], [-0.036, 51.508],
  [-0.028, 51.504], [-0.027, 51.489], [-0.018, 51.485], [-0.0095, 51.4845], [-0.002, 51.489], [-0.001, 51.498],
  [0.001, 51.5065], [0.008, 51.505], [0.016, 51.497], [0.0367, 51.4967], [0.063, 51.495], [0.078, 51.503],
  [0.09, 51.511], [0.115, 51.514], [0.18, 51.487], [0.258, 51.465], [0.37, 51.446], [0.45, 51.47], [0.72, 51.5],
];

const FALLOUT = 'fallout';
const WIKIPEDIA = 'wikipedia';

// [group, name, latitude, longitude, description, site, article]
const ROWS = [
  ['europe', 'European Commonwealth', 50.85, 4.35, 'A union of European states that went to war over oil in 2052. It fell apart in 2060.', FALLOUT, 'European Commonwealth'],
  ['europe', 'European Civil War', 49.2, 15.5, 'Once the oil was gone, the former members fought each other for whatever was left.', FALLOUT, 'European Civil War'],
  ['europe', 'United Kingdom', 53.8, -1.8, 'Apparently hit in the Great War. The games say very little about what came after.', FALLOUT, 'United Kingdom'],
  ['europe', 'Ireland', 53.2, -8, 'Comes up in Fallout 4 through its whiskey and its links to the Boston mob.', FALLOUT, 'Ireland'],
  ['europe', 'France', 46.4, 1.8, 'One of the states left quarrelling after the Commonwealth broke up.', FALLOUT, 'France'],
  ['europe', 'Germany', 52.3, 11, 'German engineers designed several of the energy weapons found in America.', FALLOUT, 'Germany'],
  ['europe', 'Switzerland', 46.8, 8.2, 'Still a byword for staying neutral, centuries later.', FALLOUT, 'Switzerland'],
  ['europe', 'Madrid', 40.42, -3.7, 'Dean Domino, the singer from Dead Money, once got himself into trouble here.', FALLOUT, 'Spain'],
  ['europe', 'Naples', 40.85, 14.27, 'The founders of Atlantic City\'s Lombardi crime family came from a village nearby.', FALLOUT, 'Italy'],
  ['middleEast', 'Gulf oil fields', 28.5, 47.5, 'Europe attacked for their oil in 2052. By 2060 the wells were dry and both sides were ruined.', FALLOUT, 'Euro-Middle Eastern War'],
  ['middleEast', 'Tel Aviv', 32.08, 34.78, 'Destroyed by a terrorist nuclear bomb in December 2053. A limited nuclear exchange followed a month later.', FALLOUT, 'Tel Aviv'],
  ['asia', 'Soviet Union', 55.75, 37.62, 'Still a major power in the 2070s, but no longer America\'s main rival. China had taken that place.', FALLOUT, 'Soviet Union'],
  ['asia', 'Beijing', 39.9, 116.4, 'Capital of America\'s main enemy, whose army was driven out of Alaska shortly before the bombs fell.', FALLOUT, 'Beijing'],
  ['asia', 'Shanghai', 31.23, 121.47, 'Held out against the American invasion and was still contested in January 2077.', FALLOUT, 'Shanghai'],
  ['asia', 'Nanjing', 32.06, 118.8, 'A battle name tied to the Desert Ranger armor in New Vegas.', FALLOUT, 'Nanjing'],
  ['asia', 'Japan', 36.2, 138.2, 'A samurai abducted from here by aliens can be met aboard Mothership Zeta.', FALLOUT, 'Japan'],
  ['asia', 'Mambajao', 9.25, 124.72, 'Philippine island town where American soldiers were stationed on the day of the Great War.', FALLOUT, 'Mambajao'],

  ['london', 'Westminster', 51.4995, -0.1333, 'Seat of the Gentry, who rule what is left of the city.', WIKIPEDIA, 'Westminster'],
  ['london', 'Buckingham Palace', 51.5014, -0.1419, 'Royal residence, open to explore.', WIKIPEDIA, 'Buckingham Palace'],
  ['london', '10 Downing Street', 51.5034, -0.1276, 'The prime minister\'s old address.', WIKIPEDIA, '10 Downing Street'],
  ['london', 'Westminster Abbey', 51.4993, -0.1273, 'The coronation church, still recognizable.', WIKIPEDIA, 'Westminster Abbey'],
  ['london', 'London Eye', 51.5033, -0.1196, 'The great wheel on the South Bank.', WIKIPEDIA, 'London Eye'],
  ['london', 'Covent Garden', 51.5117, -0.124, 'Old market district that can become a settlement.', WIKIPEDIA, 'Covent Garden'],
  ['london', 'London Bridge', 51.5079, -0.0877, 'Settlement site beside the Thames.', WIKIPEDIA, 'London Bridge'],
  ['london', 'Isle of Dogs', 51.495, -0.017, 'Turf of the Syndicate, one of two rival gangs.', WIKIPEDIA, 'Isle of Dogs'],
  ['london', 'Camden', 51.539, -0.1426, 'Ruined borough in the north of the map.', WIKIPEDIA, 'Camden Town'],
  ['london', 'Islington', 51.5362, -0.1033, 'Ruined borough east of Camden.', WIKIPEDIA, 'Islington'],
  ['london', 'Greenwich', 51.4826, -0.0077, 'Riverside borough in the southeast.', WIKIPEDIA, 'Greenwich'],
  ['london', 'Bromley', 51.406, 0.0132, 'Outer borough toward the southern edge of the map.', WIKIPEDIA, 'Bromley'],
  ['london', 'Biggin Hill Airport', 51.3308, 0.0325, 'Old airfield in the far south that can become a settlement.', WIKIPEDIA, 'London Biggin Hill Airport'],
];

const toId = (group, name) => `${group === 'london' ? 'london' : 'world'}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const WORLD_PLACES = ROWS.map(([region, name, lat, lon, text, site, article]) => ({
  id: toId(region, name), region, name, lat, lon, text, site, article,
}));
