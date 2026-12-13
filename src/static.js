// Tune-in static: canvas snow + Web Audio white noise, all generated.
const cv = document.getElementById('snow'), g = cv.getContext('2d'), img = g.createImageData(cv.width, cv.height);
const px = new Uint32Array(img.data.buffer);
let ac, end = 0;

export function burst(ms = 400) {
  ac ||= new AudioContext();
  ac.resume();
  const buf = ac.createBuffer(1, ac.sampleRate * ms / 1000, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.15;
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.connect(ac.destination);
  src.start();
  const running = performance.now() < end;
  end = performance.now() + ms;
  cv.hidden = false;
  if (!running) draw();
}

function draw() {
  for (let i = 0; i < px.length; i++) px[i] = 0xff000000 | (Math.random() * 256 | 0) * 0x10101;
  g.putImageData(img, 0, 0);
  performance.now() < end ? requestAnimationFrame(draw) : (cv.hidden = true);
}
