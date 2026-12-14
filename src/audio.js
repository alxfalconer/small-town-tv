// Transition sound: the video plays through a low-pass + gain (fades out, returns muffled), and a warm brown-noise room tone swells under the cut.
let ac, lp, vol, tone, toneLp, noise, buf;

// Call from a user gesture.
export function unlock(v) {
  if (!ac) {
    ac = new AudioContext();
    lp = new BiquadFilterNode(ac, { type: 'lowpass', frequency: 20000 });
    vol = new GainNode(ac);
    tone = new GainNode(ac, { gain: 0 });
    toneLp = new BiquadFilterNode(ac, { type: 'lowpass', frequency: 450 });
    ac.createMediaElementSource(v).connect(lp).connect(vol).connect(ac.destination);
    toneLp.connect(tone).connect(ac.destination);
    buf = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0, x = 0; i < d.length; i++) d[i] = 3.5 * (x = (x + .02 * (Math.random() * 2 - 1)) / 1.02);
    v.play().catch(() => {}); // first gesture: lets later programmatic play() through (iOS)
  }
  ac.resume();
}

const ramp = (p, to, s, t = ac.currentTime) => (p.cancelScheduledValues(t), p.setValueAtTime(p.value, t), p.linearRampToValueAtTime(to, t + s));

export function swell(ms) {
  if (!ac) return;
  if (!noise) (noise = new AudioBufferSourceNode(ac, { buffer: buf, loop: true })).connect(toneLp), noise.start();
  ramp(vol.gain, 0, ms / 1000);
  ramp(tone.gain, .25, ms / 1000);
}

export function settle(ms) {
  if (!ac) return;
  const s = ms / 1000, t = ac.currentTime, f = lp.frequency;
  f.cancelScheduledValues(t);
  f.setValueAtTime(700, t);
  f.exponentialRampToValueAtTime(20000, t + s);
  ramp(vol.gain, 1, s);
  ramp(tone.gain, 0, s);
  noise?.stop(t + s);
  noise = null;
}
