// bg: panel, surface: inputs/menus/code, on: text on accent
// scene, all pixel art on a coarse grid:
//   top, bottom: sky colors, drawn as flat bands
//   tile: SVG repeating every w x h. move shifts it by whole tiles in `step` px jumps, so loops are seamless. Without move it twinkles.
//   ground: SVG strip (240 px wide, repeating) at the chat floor. cap: same, on top of the prompt box.
//   collect: seconds until ground and cap have piled up to full height.
//   sun: color of a disc on the horizon.
// Text sits on top of sky, tile and sun, so keep those faint. Ground and cap cover text that scrolls under them.
const rect = (x, y, w, h, fill, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const sprite = (rows, x, y, px, fill, o) => rows.map((row, j) => [...row].map((c, i) => (c === '#' ? rect(x + i * px, y + j * px, px, px, fill, o) : '')).join('')).join('');
const many = (list, fn) => list.map((a) => fn(...a)).join('');

const FLAKE = ['.#.', '###', '.#.'];
const LEAF = ['...#...', '.#.#.#.', '.#####.', '#######', '.#####.', '...#...', '...#...'];
const LEAF_TURNED = ['....##.', '..####.', '.######', '.#####.', '.####..', '#..#...', '.......'];
const PETAL = ['.##.', '####', '###.', '.#..'];

const snow = many([[24, 30, 3], [138, 48, 3], [48, 204, 3], [222, 252, 3], [276, 186, 3], [168, 117, 3], [93, 156, 3]], (x, y, px) => rect(x, y, px, px, '#fff', .5))
  + many([[78, 108], [195, 171], [249, 78], [117, 261]], (x, y) => sprite(FLAKE, x, y, 3, '#fff', .42));
const leaves = many([[48, 60, LEAF, '#e2762b'], [189, 129, LEAF_TURNED, '#c9472b'], [306, 39, LEAF, '#dda032'], [99, 249, LEAF_TURNED, '#dda032'], [270, 300, LEAF, '#e2762b']], (x, y, art, c) => sprite(art, x, y, 3, c, .42));
const rain = many([[20, 20, .35], [70, 90, .25], [44, 170, .4], [88, 240, .3], [14, 300, .25], [60, 350, .35]], (x, y, o) => rect(x, y, 2, 20, '#a9d6e0', o));
const stars = many([[30, 39, .8], [96, 120, .6], [159, 30, .7], [279, 201, .6], [60, 219, .6], [141, 180, .8], [261, 21, .7], [111, 285, .6]], (x, y, o) => rect(x, y, 2, 2, '#fff', o))
  + many([[228, 90], [204, 264]], (x, y) => sprite(FLAKE, x, y, 2, '#fff', .5));
const petals = many([[39, 51], [171, 111], [279, 39], [90, 210], [240, 261]], (x, y) => sprite(PETAL, x, y, 3, '#e58fb0', .5));

// A 240 px strip of columns; the sines have whole periods, so it repeats without a seam. colors: surface, body, base.
const pile = (height, px, min, max, colors) => {
  let out = '';
  for (let x = 0; x < 240; x += px) {
    const t = (x / 240) * 2 * Math.PI;
    const wave = (Math.sin(t) + Math.sin(3 * t + 1) * .6 + Math.sin(8 * t + 2) * .4 + 2) / 4;
    const h = Math.round((min + (max - min) * wave) / px) * px;
    out += rect(x, height - h, px, h, colors[0]);
    if (h > px) out += rect(x, height - h + px, px, h - px, colors[1]);
    if (h > px * 4) out += rect(x, height - px * 2, px, px * 2, colors[2]);
  }
  return { svg: out, w: 240, h: height };
};
const scatter = (base, art, px, colors) => ({ ...base, svg: base.svg + Array.from({ length: 12 }, (_, i) => sprite(art, i * 20 + (i % 3) * 2, base.h - 21 - (i * 7 % 4) * 3, px, colors[i % colors.length])).join('') });

module.exports = {
  Snowfall: { kind: 'dark', bg: '#17212e', surface: '#223042', border: '#43566e', fg: '#e8f0f8', muted: '#a9bbcd', accent: '#8cc8f0', on: '#17212e', green: '#93d6a8', red: '#ff9a9a', yellow: '#f2d98b', blue: '#9ccbff',
    scene: { top: '#17212e', bottom: '#24374e', w: 300, h: 300, tile: snow, move: [0, 1], step: 3, seconds: 16, ground: pile(48, 6, 18, 48, ['#ffffff', '#dce8f3', '#b4c8dc']), cap: pile(12, 3, 3, 12, ['#ffffff', '#dce8f3', '#dce8f3']), collect: 120 } },
  Autumn: { kind: 'dark', bg: '#231812', surface: '#35251b', border: '#65493a', fg: '#f5e6d3', muted: '#cbb092', accent: '#f08a3c', on: '#231812', green: '#b5c26a', red: '#ff8f75', yellow: '#f0c05a', blue: '#9fc3cf',
    scene: { top: '#231812', bottom: '#3d2417', w: 360, h: 360, tile: leaves, move: [1, 1], step: 3, seconds: 26, ground: scatter(pile(42, 6, 6, 18, ['#8a4a22', '#6b3519', '#532814']), LEAF, 3, ['#c9602a', '#a83c26', '#c08a2c']), collect: 120 } },
  Monsoon: { kind: 'dark', bg: '#14211f', surface: '#1f312e', border: '#3f5c56', fg: '#e0ede8', muted: '#a0b8b0', accent: '#5cc8a8', on: '#14211f', green: '#8fd694', red: '#ff9c94', yellow: '#e5cf7a', blue: '#86c5e0',
    scene: { top: '#1d2c33', bottom: '#14211f', w: 100, h: 400, tile: rain, move: [0, 1], step: 10, seconds: 1.6 } },
  Dusk: { kind: 'dark', bg: '#211a33', surface: '#30264a', border: '#5a4a7d', fg: '#f3eafb', muted: '#c6b8dc', accent: '#ff9e7a', on: '#211a33', green: '#9ed8a5', red: '#ff9aa5', yellow: '#f5cf85', blue: '#a9bcff',
    scene: { top: '#1c1830', bottom: '#5a2f50', sun: '#6e3a55', ground: pile(42, 6, 12, 42, ['#2b1f3f', '#211a33', '#211a33']) } },
  Starlight: { kind: 'dark', bg: '#0d1020', surface: '#191e36', border: '#3d4570', fg: '#e6e9f8', muted: '#a3abcf', accent: '#a5b4ff', on: '#0d1020', green: '#8fdcae', red: '#ff97a6', yellow: '#f0d98c', blue: '#8fc7ff',
    scene: { top: '#0d1020', bottom: '#1b1f42', w: 300, h: 300, tile: stars, seconds: 6 } },
  Dawn: { kind: 'light', bg: '#fff6ef', surface: '#fbe8dc', border: '#dcb9a6', fg: '#4a3540', muted: '#6b5058', accent: '#b3434f', on: '#ffffff', green: '#3c6b2e', red: '#b3261e', yellow: '#7d5300', blue: '#2f5fa8',
    scene: { top: '#f6effa', bottom: '#ffd3b8', sun: '#ffc39c', ground: pile(42, 6, 12, 42, ['#e2a18f', '#d18f84', '#d18f84']) } },
  Blossom: { kind: 'light', bg: '#fdf4f7', surface: '#f7e4eb', border: '#d9b3c2', fg: '#47303b', muted: '#6b4d5a', accent: '#b0336b', on: '#ffffff', green: '#3b6b35', red: '#b3261e', yellow: '#7a5400', blue: '#2f5fa8',
    scene: { top: '#fdf4f7', bottom: '#f9dce7', w: 320, h: 320, tile: petals, move: [1, 1], step: 4, seconds: 24, ground: scatter(pile(36, 6, 6, 18, ['#f2b3ca', '#e99ab8', '#dc86a8']), PETAL, 3, ['#f7c6d8', '#e58fb0']), collect: 120 } },
};
