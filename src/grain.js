// Persistent grain: one generated noise tile, jumped around by a steps() CSS animation (compositor-only).
// transition.js drives #grain's opacity and scale; the tile lives on its child.
const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), g = c.getContext('2d');
const img = g.createImageData(c.width, c.height), d = img.data;
for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = Math.random() * 256, d[i + 3] = 255;
g.putImageData(img, 0, 0);
c.toBlob(b => (document.querySelector('#grain i').style.backgroundImage = `url(${URL.createObjectURL(b)})`));
