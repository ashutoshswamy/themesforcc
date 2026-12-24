// bg: panel, surface: inputs/menus/code, on: text on accent
// scene, all pixel art on a coarse grid:
//   top, bottom: sky colors, drawn as flat bands
//   tile: SVG repeating every w x h. move shifts it by whole tiles, so loops are seamless. Without move it twinkles.
//   sun: color of a disc on the horizon.
//   skyline: SVG strip behind the text, in front of the sun, centered. floor: color of the fade at the chat floor, bottom by default.
// Text sits on top of sky, tile, sun and skyline, so keep those faint.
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

// 480 px strip of [x, width, height] buildings, lowest in the middle where the sun is. Windows are 6 px, some lit.
const FAR = [[0, 48, 150], [60, 36, 192], [108, 48, 138], [168, 36, 114], [276, 42, 108], [324, 36, 168], [372, 48, 144], [432, 36, 204]];
const NEAR = [[0, 36, 96], [36, 48, 132], [84, 36, 162], [120, 54, 108], [174, 42, 84], [216, 48, 66], [264, 42, 90], [306, 48, 138], [354, 36, 102], [390, 54, 156], [444, 36, 120]];
const CITY = 222;
const skyline = (far, near, lit) => many(FAR, (x, w, h) => rect(x, CITY - h, w, h, far))
  + rect(78, 12, 6, 18, far) + rect(450, 0, 6, 18, far)
  + many(NEAR, (x, w, h) => rect(x, CITY - h, w, h, near)
    + Array.from({ length: Math.floor((h - 12) / 12) * Math.floor((w - 6) / 12) }, (_, i) => {
      const cols = Math.floor((w - 6) / 12), c = i % cols, row = (i - c) / cols;
      return (x + c * 5 + row * 7 + c * row) % 5 < 2 ? rect(x + 6 + c * 12, CITY - h + 12 + row * 12, 6, 6, lit) : '';
    }).join(''));

module.exports = {
  Snowfall: { kind: 'dark', bg: '#17212e', surface: '#223042', border: '#43566e', fg: '#e8f0f8', muted: '#a9bbcd', accent: '#8cc8f0', on: '#17212e', green: '#93d6a8', red: '#ff9a9a', yellow: '#f2d98b', blue: '#9ccbff',
    scene: { top: '#17212e', bottom: '#24374e', w: 300, h: 300, tile: snow, move: [0, 1], seconds: 16 } },
  Autumn: { kind: 'dark', bg: '#231812', surface: '#35251b', border: '#65493a', fg: '#f5e6d3', muted: '#cbb092', accent: '#f08a3c', on: '#231812', green: '#b5c26a', red: '#ff8f75', yellow: '#f0c05a', blue: '#9fc3cf',
    scene: { top: '#231812', bottom: '#3d2417', w: 360, h: 360, tile: leaves, move: [1, 1], seconds: 26 } },
  Monsoon: { kind: 'dark', bg: '#14211f', surface: '#1f312e', border: '#3f5c56', fg: '#e0ede8', muted: '#a0b8b0', accent: '#5cc8a8', on: '#14211f', green: '#8fd694', red: '#ff9c94', yellow: '#e5cf7a', blue: '#86c5e0',
    scene: { top: '#1d2c33', bottom: '#14211f', w: 100, h: 400, tile: rain, move: [0, 1], seconds: 1.6 } },
  Dusk: { kind: 'dark', bg: '#211a33', surface: '#30264a', border: '#5a4a7d', fg: '#f3eafb', muted: '#c6b8dc', accent: '#ff9e7a', on: '#211a33', green: '#9ed8a5', red: '#ff9aa5', yellow: '#f5cf85', blue: '#a9bcff',
    scene: { top: '#1c1830', bottom: '#5a2f50', sun: '#6e3a55', floor: '#211a33', skyline: { w: 480, h: CITY, svg: skyline('#38244a', '#211a33', '#64443f') } } },
  Starlight: { kind: 'dark', bg: '#0d1020', surface: '#191e36', border: '#3d4570', fg: '#e6e9f8', muted: '#a3abcf', accent: '#a5b4ff', on: '#0d1020', green: '#8fdcae', red: '#ff97a6', yellow: '#f0d98c', blue: '#8fc7ff',
    scene: { top: '#0d1020', bottom: '#1b1f42', w: 300, h: 300, tile: stars, seconds: 6 } },
  Dawn: { kind: 'light', bg: '#fff6ef', surface: '#fbe8dc', border: '#dcb9a6', fg: '#4a3540', muted: '#6b5058', accent: '#b3434f', on: '#ffffff', green: '#3c6b2e', red: '#b3261e', yellow: '#7d5300', blue: '#2f5fa8',
    scene: { top: '#f6effa', bottom: '#ffd3b8', sun: '#ffc39c', floor: '#f3c8be', skyline: { w: 480, h: CITY, svg: skyline('#f8cfc6', '#f3c8be', '#fff1d6') } } },
  Blossom: { kind: 'light', bg: '#fdf4f7', surface: '#f7e4eb', border: '#d9b3c2', fg: '#47303b', muted: '#6b4d5a', accent: '#b0336b', on: '#ffffff', green: '#3b6b35', red: '#b3261e', yellow: '#7a5400', blue: '#2f5fa8',
    scene: { top: '#fdf4f7', bottom: '#f9dce7', w: 320, h: 320, tile: petals, move: [1, 1], seconds: 24 } },
};
