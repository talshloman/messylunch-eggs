// The pictures of the album: the same drawings as on the street, standing still.
import { createCast } from './cast.js';
import { createFlyers } from './flyers.js';
import { createPen, createSprites } from './pen.js';

const LOOK = 24; // which of the walkers' clothes
const STILL = { matches: true };

// known: false leaves only a shadow of who it is.
export function portrait(canvas, { id, air, rare }, known) {
  const size = 132; // world units across the picture
  const c = canvas.getContext('2d');
  const scale = canvas.width / size;
  const pen = createPen(c);
  const sprites = createSprites(c);
  sprites.scale(scale);
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.save();
  c.scale(scale, scale);
  if (air) {
    c.translate(size / 2 + (id === 'dragon' ? 6 : 0), size / 2);
    const k = { bird: 1.5, gull: 1.4, drone: 1.3, plane: 1.05, dragon: 0.95 }[id];
    c.scale(k, k);
    createFlyers(c, pen, STILL, sprites).draw([{ id: 0, type: id, x: 0, y: 0, dir: 1, state: 'fly', timer: 0, film: 1, age: 0 }], 0, 0);
  } else {
    const type = rare ? 'walker' : id === 'guard' ? 'police' : id;
    const k = { granny: 0.88, boss: 0.8, courier: 1, dog: 1.35, jumper: 1 }[id] ?? 1.08;
    c.translate(size / 2 - (id === 'courier' ? -4 : 5), size - 13);
    c.scale(k, k);
    const p = { id: 1, type, rare: rare ? id : '', x: 0, dir: 1, speed: 0, state: 'stand', timer: 0, hits: 0, umbrella: id === 'granny', splats: 0, look: LOOK, walked: 0, up: 0, hop: 0, posing: true };
    createCast(c, pen, STILL, sprites).person(p, { world: id === 'guard' ? 'beach' : 'street' }, 0, 0.5, null);
  }
  c.restore();
  if (known) return;
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = '#a9a3bb';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.restore();
}
