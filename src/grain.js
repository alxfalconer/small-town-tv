// Persistent grain: one generated noise tile, jumped around by a steps() CSS animation (compositor-only).
const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), g = c.getContext('2d');
const img = g.createImageData(c.width, c.height), d = img.data;
for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = Math.random() * 256, d[i + 3] = 255;
g.putImageData(img, 0, 0);
document.getElementById('grain').style.backgroundImage = `url(${c.toDataURL()})`;
