// Genera carruseles (1080x1350) y reels (1080x1920) con fotos propias de la web.
// Uso: node docs/marketing/build-piezas.cjs   (necesita ffmpeg en el PATH)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const sharp = require('sharp');

const root = path.resolve(__dirname, '../..');
const out = path.join(__dirname, 'piezas');
const tmp = path.join(out, '_tmp');
fs.mkdirSync(tmp, { recursive: true });

const G = 'public/images/destinations/galapagos/galapagos-';
const P = {
  lionSit: `${G}sea-lion-resting-under-bench.jpg`,
  lionUp: `${G}sea-lion-puppy-dock.jpg`,
  lionNap: `${G}sea-lion-resting-on-pier.jpg`,
  buoy: `${G}sea-lion-on-pink-buoy.jpg`,
  tortoise: `${G}giant-tortoise-grazing-santa-cruz.jpg`,
  tortoiseNear: `${G}giant-tortoise-walking-trail.jpg`,
  iguana: `${G}land-iguana-portrait.jpg`,
  marine: 'public/images/tours/9-16/galapagos-iguana-9-16.jpg',
  pelican: `${G}brown-pelican-takeoff-action-shot.jpg`,
  pelicanStand: `${G}pelican-portrait-harbor.jpg`,
  cotopaxi: 'public/images/tours/16-9/cotopaxi-volcano-16-9.jpg',
  andes: 'public/images/tours/9-16/cotopaxi-9-16.jpg',
  quilotoa: 'public/images/tours/16-9/laguna-quilotoa-16-9.jpg',
  falls: 'public/images/tours/9-16/pailon-diablo-9-16.jpg',
  parrot: 'public/images/tours/9-16/amazon-loro-9-16.jpg',
  church: 'public/images/gallery/quito-la-compania-church-aisle-view.jpg',
  quito: 'public/images/destinations/ecuador-continental/blogquito1.jpg',
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Texto sobre un degradado que solo cubre la franja inferior (la foto queda limpia). */
function textLayer(w, h, { title, sub, tag }) {
  const size = w * 0.078;
  const subSize = w * 0.042;
  // En 9:16 la interfaz de la red tapa el borde inferior: el texto sube.
  const bottom = h > 1500 ? 420 : 120;
  const lines = title.split('|');
  const subs = sub ? sub.split('|') : [];
  let y = h - bottom - subs.length * subSize * 1.35 - (lines.length - 1) * size * 1.12 - (subs.length ? 20 : 0);
  const top = Math.max(0, y - size * 2.4);
  let body = '';
  if (tag) body += `<text x="70" y="${y - size * 1.15}" font-size="${subSize * 0.8}" fill="#fcd34d" font-family="Arial" font-weight="bold" letter-spacing="4">${esc(tag)}</text>`;
  for (const l of lines) {
    body += `<text x="70" y="${y}" font-size="${size}" fill="#fff" font-family="Georgia" font-weight="bold">${esc(l)}</text>`;
    y += size * 1.12;
  }
  y += subs.length ? 20 - size * 0.3 : 0;
  for (const l of subs) {
    body += `<text x="70" y="${y}" font-size="${subSize}" fill="#fff" font-family="Arial">${esc(l)}</text>`;
    y += subSize * 1.35;
  }
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="0.35" stop-color="#000" stop-opacity="0.62"/><stop offset="1" stop-color="#000" stop-opacity="0.82"/></linearGradient></defs>
<rect x="0" y="${top}" width="${w}" height="${h - top}" fill="url(#g)"/>${body}
<text x="70" y="90" font-size="30" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke" font-family="Arial" font-weight="bold" letter-spacing="3">VERMILION ROUTES</text></svg>`);
}

const photo = (key, w, h) => sharp(path.join(root, P[key])).rotate().resize(w, h, { fit: 'cover', position: 'attention' });

const carousels = {
  '1-antes-de-galapagos': [
    ['lionSit', { tag: 'SAVE THIS', title: '5 things to know|before Galápagos', sub: 'Swipe →' }],
    ['quito', { tag: '1', title: 'Ecuador uses|the US dollar', sub: 'No exchange math.' }],
    ['pelican', { tag: '2', title: 'About 2 hours|by plane', sub: 'From Quito or Guayaquil.' }],
    ['tortoiseNear', { tag: '3', title: 'Keep 2 metres|(6 ft) away', sub: 'The wildlife may not do the same.' }],
    ['iguana', { tag: '4', title: 'Visitor sites|need a guide', sub: 'A certified naturalist goes with you.' }],
    ['buoy', { tag: '5', title: 'Two seasons', sub: 'Warm: Dec to May. Cool: June to Nov.|Which would you pick? Comment below.' }],
  ],
  '2-cual-eres-tu': [
    ['lionSit', { tag: 'BE HONEST', title: 'Which Galápagos|traveller are you?', sub: 'Swipe, then comment your number →' }],
    ['lionSit', { tag: '1', title: 'The sea lion', sub: 'Naps first. Plans later.' }],
    ['tortoise', { tag: '2', title: 'The giant tortoise', sub: 'Slow mornings, long lunches.' }],
    ['pelican', { tag: '3', title: 'The pelican', sub: 'First one in the water.' }],
    ['iguana', { tag: '4', title: 'The iguana', sub: 'Just here to sit in the sun.' }],
    ['lionUp', { title: 'So, which one?', sub: 'Comment 1, 2, 3 or 4|and tag who you would travel with.' }],
  ],
  '3-un-viaje-cuatro-mundos': [
    ['cotopaxi', { tag: 'ECUADOR + GALÁPAGOS', title: 'One trip.|Four worlds.', sub: '11 days from US$2,290 per person →' }],
    ['church', { tag: 'QUITO', title: 'Gold-covered|colonial churches' }],
    ['andes', { tag: 'THE ANDES', title: 'Snow peaks,|then waterfalls' }],
    ['parrot', { tag: 'THE AMAZON', title: 'Wake up to|the rainforest' }],
    ['tortoiseNear', { tag: 'GALÁPAGOS', title: 'Meet the giants' }],
    ['lionUp', { title: 'Which world|would you start in?', sub: 'Comment it. Questions welcome,|we answer every one.' }],
  ],
};

const reels = {
  'reel-1-six-feet': [
    ['lionUp', { title: 'Nobody told him|about the 6-foot rule' }],
    ['lionSit', { title: 'You keep|the distance' }],
    ['lionSit', { title: 'He does not|have to' }],
    ['buoy', { title: 'Would you move|or wait?', sub: 'Tell us in the comments.' }],
  ],
  'reel-2-which-first': [
    ['tortoise', { tag: 'PICK ONE', title: 'What would you|see first?' }],
    ['tortoiseNear', { tag: 'A', title: 'Giant tortoises' }],
    ['falls', { tag: 'B', title: 'Jungle waterfalls' }],
    ['andes', { tag: 'C', title: 'Andean snow peaks' }],
    ['church', { tag: 'D', title: 'Old Quito' }],
    ['lionSit', { title: 'A, B, C or D?', sub: 'Comment your letter.' }],
  ],
  'reel-3-8-days': [
    ['pelican', { tag: 'GALÁPAGOS', title: '8 days from|US$2,200', sub: 'Per person.' }],
    ['tortoise', { title: 'Giant tortoises' }],
    ['iguana', { title: 'Land iguanas' }],
    ['lionUp', { title: 'Sea lions', sub: 'Very close neighbours.' }],
    ['pelicanStand', { title: 'When would|you go?', sub: 'Send us your month.|Ask what is included.' }],
  ],
};

async function main() {
  for (const [name, slides] of Object.entries(carousels)) {
    const dir = path.join(out, name);
    fs.mkdirSync(dir, { recursive: true });
    for (const [i, [key, text]] of slides.entries()) {
      await photo(key, 1080, 1350).composite([{ input: textLayer(1080, 1350, text) }])
        .jpeg({ quality: 90 }).toFile(path.join(dir, `${i + 1}.jpg`));
    }
    console.log('carrusel', name);
  }

  const seconds = 2.6;
  const frames = Math.round(seconds * 30);
  for (const [name, scenes] of Object.entries(reels)) {
    const clips = [];
    for (const [i, [key, text]] of scenes.entries()) {
      const bg = path.join(tmp, `${name}-${i}.jpg`);
      const fg = path.join(tmp, `${name}-${i}.png`);
      const clip = path.join(tmp, `${name}-${i}.mp4`);
      await photo(key, 2160, 3840).jpeg({ quality: 92 }).toFile(bg);
      await sharp(textLayer(1080, 1920, text)).png().toFile(fg);
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', bg, '-loop', '1', '-i', fg, '-filter_complex',
        `[0:v]zoompan=z='1+0.0009*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1080x1920:fps=30[z];[z][1:v]overlay=0:0:shortest=1,format=yuv420p`,
        '-frames:v', String(frames), '-c:v', 'libx264', '-crf', '20', clip]);
      clips.push(clip);
    }
    const list = path.join(tmp, `${name}.txt`);
    fs.writeFileSync(list, clips.map((c) => `file '${c.replace(/\\/g, '/')}'`).join('\n'));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', path.join(out, `${name}.mp4`)]);
    console.log('reel', name);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
