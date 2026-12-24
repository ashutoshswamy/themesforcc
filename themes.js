// bg: panel, surface: inputs/menus/code, on: text on accent
// scene, all pixel art on a coarse grid:
//   top, bottom: sky colors, drawn as flat bands
//   tile: SVG repeating every w x h. move shifts it by whole tiles, so loops are seamless; negative runs backwards. Without move it twinkles.
//   sun: color of a disc on the horizon.
//   strip: SVG horizon behind the text, in front of the sun, centered. floor: color of the fade at the chat floor, bottom by default.
// Text sits on top of sky, tile, sun and strip, so keep those faint.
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

const px = (n) => Math.round(n / 6) * 6;
// 480 px of 6 px columns. The sines in top(a) have whole periods, so it repeats without a seam.
const ridge = (H, fill, top) => Array.from({ length: 80 }, (_, i) => { const y = px(top((i / 80) * 2 * Math.PI)); return rect(i * 6, H - y, 6, y, fill); }).join('');

const CLOUD = ['....####......', '..########.##.', '.#############', '##############'];
const PUFF = ['..###...', '.######.', '########'];
const clouds = many([[30, 40, CLOUD], [300, 120, PUFF], [170, 210, CLOUD], [390, 290, CLOUD], [60, 340, PUFF]], (x, y, art) => sprite(art, x, y, 6, '#ffffff', .8));

const GULL = ['#.....#', '.#...#.', '..#.#..', '...#...'];
const gulls = many([[60, 50], [250, 130], [400, 60], [130, 260], [340, 340]], (x, y) => sprite(GULL, x, y, 3, '#5f7f8a', .5));
const beach = rect(0, 0, 480, 48, '#a8dbdd') + rect(0, 12, 480, 6, '#b9e4e3') + rect(0, 30, 480, 6, '#b9e4e3')
  + rect(0, 48, 480, 102, '#f3dfb4') + many([[0, 96], [150, 60], [270, 120], [432, 48]], (x, w) => rect(x, 48, w, 6, '#f6fcf8'))
  + sprite(['..####..', '.######.', '########'], 384, 18, 6, '#f7b7a6') + rect(405, 36, 6, 42, '#e3c896') + rect(372, 78, 54, 6, '#bfe3e6');

const lanterns = many([[40, 40, 6], [210, 110, 4], [300, 230, 6], [110, 270, 4], [30, 350, 4], [250, 370, 4]], (x, y, p) =>
  sprite(['.###.', '#####', '#####', '#####', '.###.'], x, y, p, '#e8743b', .5) + sprite(['#', '#', '#'], x + 2 * p, y + p, p, '#ffe09a', .6) + rect(x + 2 * p, y + 5 * p, p, p, '#ffe09a', .4));

const INVADER = ['..#.....#..', '...#...#...', '..#######..', '.##.###.##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...'];
const SQUID = ['...##...', '..####..', '.######.', '##.##.##', '########', '..#..#..', '.#.##.#.', '#.#..#.#'];
const invaders = many([[24, 30, INVADER, '#5dff8f'], [168, 30, SQUID, '#ff6ad5'], [96, 150, SQUID, '#5cd6ff'], [228, 150, INVADER, '#5dff8f'], [24, 270, INVADER, '#ff6ad5'], [168, 270, SQUID, '#5cd6ff']], (x, y, art, c) => sprite(art, x, y, 3, c, .38));
const bunkers = many([[24], [144], [264], [384]], (x) => sprite(['..########..', '.##########.', '############', '####....####', '###......###'], x, 0, 6, '#1c4f37')) + rect(0, 48, 480, 6, '#1c4f37');

const BAT = ['#...#.#...#', '##..###..##', '###########', '.#########.', '..#.###.#..', '.....#.....'];
const bats = many([[40, 50, 3], [230, 110, 4], [350, 30, 3], [120, 210, 4], [300, 290, 3], [30, 330, 3]], (x, y, p) => sprite(BAT, x, y, p, '#8a5fb0', .45));
const graves = ridge(180, '#1a1024', (a) => 105 + 9 * Math.sin(a) + 6 * Math.sin(3 * a))
  // Haunted house, gravestones, pumpkins
  + sprite(['....#......', '...###.....', '..#####....', '...###..#..', '...###.###.', '.#########.', '##########.', '.#########.', '.#########.'], 54, 18, 6, '#1a1024') + rect(78, 42, 6, 6, '#7a3f12') + rect(66, 54, 6, 6, '#7a3f12') + rect(96, 54, 6, 6, '#7a3f12')
  + many([[180, 60], [288, 54], [420, 54]], (x, y) => sprite(['.##.', '####', '####', '####'], x, y, 6, '#1a1024'))
  + many([[222, 66], [354, 66], [18, 60]], (x, y) => rect(x + 9, y - 6, 6, 6, '#3f5a2a') + sprite(['.######.', '##.##.##', '########', '#.#..#.#', '.######.'], x, y, 3, '#7a3f12'));

const burst = (x, y, c) => many([[0, -5], [0, -3], [0, 3], [0, 5], [-5, 0], [-3, 0], [3, 0], [5, 0], [-4, -4], [-2, -2], [2, 2], [4, 4], [4, -4], [2, -2], [-2, 2], [-4, 4], [0, 0]], (i, j) => rect(x + i * 6, y + j * 6, 3, 3, c, .7));
const fireworks = burst(70, 70, '#ffc94d') + burst(260, 130, '#ff6f91') + burst(110, 270, '#5fd6c4') + burst(300, 330, '#ffc94d')
  + many([[180, 40], [330, 50], [30, 180], [190, 220], [230, 290], [40, 350]], (x, y) => rect(x, y, 3, 3, '#ffe6a8', .6));
// Domes, then a wall with a row of oil lamps
const diyas = many([[30, 0], [186, 24], [342, 0]], (x, y) => sprite(['......#......', '......#......', '.....###.....', '...#######...', '..#########..', '.###########.', '.###########.', '..#########..', '.###########.'], x, y, 6, '#3a1838') + rect(x + 6, y + 54, 66, 126, '#3a1838'))
  + rect(0, 78, 480, 102, '#241030') + many([[0], [60], [120], [180], [240], [300], [360], [420]], (x) => sprite(['..#..', '.###.', '.###.', '..#..'], x + 21, 51, 3, '#83500f') + sprite(['#######', '.#####.', '..###..'], x + 18, 63, 3, '#6b2f24') + rect(x + 12, 72, 36, 6, '#241030'));

const fireflies = many([[40, 60], [150, 30], [250, 110], [90, 170], [200, 220], [30, 270], [270, 290], [130, 320]], (x, y) => rect(x - 3, y - 3, 9, 9, '#e8f06a', .16) + rect(x, y, 3, 3, '#f6f59a', .85));
const pine = (x, y, n, c) => Array.from({ length: n }, (_, i) => { const w = 6 + 12 * (i % 3 + Math.floor(i / 3)); return rect(x - w / 2, y + i * 6, w, 6, c); }).join('') + rect(x - 3, y, 6, 200 - y, c);
const pines = many([[45, 6, 15], [135, 30, 12], [213, 0, 15], [303, 36, 12], [381, 12, 15], [453, 30, 12]], (x, y, n) => pine(x, y, n, '#1b3527'))
  + ridge(200, '#0f1c16', (a) => 96 + 6 * Math.sin(2 * a)) + many([[93, 48, 12], [177, 60, 9], [261, 48, 12], [345, 60, 9], [417, 54, 12], [15, 60, 9]], (x, y, n) => pine(x, y, n, '#0f1c16'));

// Curtains hang from the top. The tile is taller than most panels, so they show once.
const curtain = (y, tall, c, f) => Array.from({ length: 40 }, (_, i) => {
  const a = (i / 40) * 2 * Math.PI, top = px(y + 30 * Math.sin(a + f) + 12 * Math.sin(3 * a)), h = px(tall * (1 + .35 * Math.sin(2 * a + f)) / 4);
  return [.1, .18, .25, .14].map((o, k) => rect(i * 12, top + k * h, 12, h, c, o)).join('');
}).join('');
const aurora = curtain(60, 190, '#35c492', 0) + curtain(190, 200, '#7a5fd0', 2)
  + many([[50, 30], [200, 20], [420, 45], [130, 330], [330, 420], [40, 480], [440, 540], [220, 600], [100, 700], [380, 760], [180, 880], [60, 1000], [420, 980]], (x, y) => rect(x, y, 2, 2, '#ffffff', .7));
const peaks = many([[90, 0, 32], [240, 48, 24], [390, 18, 29]], (x, y, n) => Array.from({ length: n }, (_, i) => rect(x - 3 - i * 6, y + i * 6, 6 + i * 12, 6, i < 6 ? '#3a506b' : '#0f1f38')).join(''))
  + ridge(200, '#0f1a30', (a) => 102 + 6 * Math.sin(2 * a));

module.exports = {
  Snowfall: { kind: 'dark', bg: '#17212e', surface: '#223042', border: '#43566e', fg: '#e8f0f8', muted: '#a9bbcd', accent: '#8cc8f0', on: '#17212e', green: '#93d6a8', red: '#ff9a9a', yellow: '#f2d98b', blue: '#9ccbff',
    scene: { top: '#17212e', bottom: '#24374e', w: 300, h: 300, tile: snow, move: [0, 1], seconds: 16 } },
  Autumn: { kind: 'dark', bg: '#231812', surface: '#35251b', border: '#65493a', fg: '#f5e6d3', muted: '#cbb092', accent: '#f08a3c', on: '#231812', green: '#b5c26a', red: '#ff8f75', yellow: '#f0c05a', blue: '#9fc3cf',
    scene: { top: '#231812', bottom: '#3d2417', w: 360, h: 360, tile: leaves, move: [1, 1], seconds: 26 } },
  Monsoon: { kind: 'dark', bg: '#14211f', surface: '#1f312e', border: '#3f5c56', fg: '#e0ede8', muted: '#a0b8b0', accent: '#5cc8a8', on: '#14211f', green: '#8fd694', red: '#ff9c94', yellow: '#e5cf7a', blue: '#86c5e0',
    scene: { top: '#1d2c33', bottom: '#14211f', w: 100, h: 400, tile: rain, move: [0, 1], seconds: 1.6 } },
  Dusk: { kind: 'dark', bg: '#211a33', surface: '#30264a', border: '#5a4a7d', fg: '#f3eafb', muted: '#c6b8dc', accent: '#ff9e7a', on: '#211a33', green: '#9ed8a5', red: '#ff9aa5', yellow: '#f5cf85', blue: '#a9bcff',
    scene: { top: '#1c1830', bottom: '#5a2f50', sun: '#6e3a55', floor: '#211a33', strip: { w: 480, h: CITY, svg: skyline('#38244a', '#211a33', '#64443f') } } },
  Starlight: { kind: 'dark', bg: '#0d1020', surface: '#191e36', border: '#3d4570', fg: '#e6e9f8', muted: '#a3abcf', accent: '#a5b4ff', on: '#0d1020', green: '#8fdcae', red: '#ff97a6', yellow: '#f0d98c', blue: '#8fc7ff',
    scene: { top: '#0d1020', bottom: '#1b1f42', w: 300, h: 300, tile: stars, seconds: 6 } },
  Lanterns: { kind: 'dark', bg: '#171433', surface: '#252050', border: '#4c4580', fg: '#f4ecfb', muted: '#bdb1da', accent: '#ffb454', on: '#171433', green: '#9ed8a5', red: '#ff9aa5', yellow: '#f5cf85', blue: '#a9bcff',
    scene: { top: '#141331', bottom: '#3a2350', w: 360, h: 420, tile: lanterns, move: [0, -1], seconds: 36, floor: '#171433', strip: { w: 480, h: CITY, svg: skyline('#2a2350', '#171433', '#524239') } } },
  Fireflies: { kind: 'dark', bg: '#0f1c16', surface: '#1b2e24', border: '#3d5c48', fg: '#e9f2e0', muted: '#a9bda6', accent: '#dfe06a', on: '#0f1c16', green: '#9bd88a', red: '#ff9c94', yellow: '#ecd976', blue: '#8fc9dc',
    scene: { top: '#0d1a1c', bottom: '#25452f', w: 300, h: 360, tile: fireflies, seconds: 5, floor: '#0f1c16', strip: { w: 480, h: 200, svg: pines } } },
  Aurora: { kind: 'dark', bg: '#0f1a30', surface: '#1a2946', border: '#3b5278', fg: '#e8f3fa', muted: '#b4c6da', accent: '#6fe0b8', on: '#0f1a30', green: '#8fdcae', red: '#ff9aa5', yellow: '#f0d98c', blue: '#9cc4ff',
    scene: { top: '#0a1226', bottom: '#17324c', w: 480, h: 1200, tile: aurora, seconds: 10, floor: '#0f1a30', strip: { w: 480, h: 200, svg: peaks } } },
  Arcade: { kind: 'dark', bg: '#0b0b14', surface: '#191a2b', border: '#3c3f66', fg: '#e8fbe9', muted: '#a3b8b0', accent: '#5dff8f', on: '#0b0b14', green: '#5dff8f', red: '#ff7a9c', yellow: '#ffe05c', blue: '#5cd6ff',
    scene: { top: '#08080f', bottom: '#14122e', w: 288, h: 360, tile: invaders, move: [0, 1], seconds: 30, floor: '#0b0b14', strip: { w: 480, h: 150, svg: bunkers } } },
  Halloween: { kind: 'dark', bg: '#1a1024', surface: '#2b1c3a', border: '#5a3d70', fg: '#f7ecf5', muted: '#d6c3d8', accent: '#ff8c2e', on: '#1a1024', green: '#a8d67a', red: '#ff8f8f', yellow: '#f5c85a', blue: '#b3b5ff',
    scene: { top: '#150d20', bottom: '#4a2414', sun: '#6b4a2c', w: 420, h: 380, tile: bats, move: [1, 0], seconds: 40, floor: '#1a1024', strip: { w: 480, h: 180, svg: graves } } },
  Diwali: { kind: 'dark', bg: '#241030', surface: '#381b46', border: '#6b3d74', fg: '#fdf0e4', muted: '#e6ceda', accent: '#ffc04d', on: '#241030', green: '#a3dc9a', red: '#ff9aa5', yellow: '#ffd36e', blue: '#b5bcff',
    scene: { top: '#1b0d2c', bottom: '#5a1f3f', w: 380, h: 400, tile: fireworks, seconds: 4, floor: '#241030', strip: { w: 480, h: 180, svg: diyas } } },
  Dawn: { kind: 'light', bg: '#fff6ef', surface: '#fbe8dc', border: '#dcb9a6', fg: '#4a3540', muted: '#6b5058', accent: '#b3434f', on: '#ffffff', green: '#3c6b2e', red: '#b3261e', yellow: '#7d5300', blue: '#2f5fa8',
    scene: { top: '#f6effa', bottom: '#ffd3b8', sun: '#ffc39c', floor: '#f3c8be', strip: { w: 480, h: CITY, svg: skyline('#f8cfc6', '#f3c8be', '#fff1d6') } } },
  Blossom: { kind: 'light', bg: '#fdf4f7', surface: '#f7e4eb', border: '#d9b3c2', fg: '#47303b', muted: '#6b4d5a', accent: '#b0336b', on: '#ffffff', green: '#3b6b35', red: '#b3261e', yellow: '#7a5400', blue: '#2f5fa8',
    scene: { top: '#fdf4f7', bottom: '#f9dce7', w: 320, h: 320, tile: petals, move: [1, 1], seconds: 24 } },
  Clouds: { kind: 'light', bg: '#f3f9fd', surface: '#e1eff8', border: '#a9c6da', fg: '#22384a', muted: '#46606f', accent: '#1f6fa8', on: '#ffffff', green: '#2f6b35', red: '#b3261e', yellow: '#755200', blue: '#1f5fa8',
    scene: { top: '#c6e2f7', bottom: '#eaf5fc', w: 480, h: 400, tile: clouds, move: [1, 0], seconds: 60 } },
  Beach: { kind: 'light', bg: '#fdf7ea', surface: '#f7ebd2', border: '#d8c08f', fg: '#3b3226', muted: '#5d4f3a', accent: '#0f6f78', on: '#ffffff', green: '#3c6b2e', red: '#b3261e', yellow: '#755200', blue: '#1f5fa8',
    scene: { top: '#cfecf3', bottom: '#fdecd2', sun: '#ffd28a', w: 480, h: 420, tile: gulls, move: [1, 0], seconds: 50, floor: '#f3dfb4', strip: { w: 480, h: 150, svg: beach } } },
};
