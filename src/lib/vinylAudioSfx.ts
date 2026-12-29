let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

/**
 * Synthesizes a crisp, tactile analog vinyl snap + needle-drop sound effect
 * using Web Audio API (no external sound files required).
 */
export function playVinylSnapSfx(volume: number, isMuted: boolean) {
  if (isMuted || volume <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  // Keep SFX tasteful and audible even at 20% default music volume
  masterGain.gain.setValueAtTime(Math.min(0.65, Math.max(0.22, volume * 0.95)), now);
  masterGain.connect(ctx.destination);

  // 1. Soft vinyl-on-rubber-platter seat thud (at ~0.09s as disc lands)
  const thudTime = now + 0.09;
  const thudOsc = ctx.createOscillator();
  const thudGain = ctx.createGain();
  thudOsc.type = "sine";
  thudOsc.frequency.setValueAtTime(135, thudTime);
  thudOsc.frequency.exponentialRampToValueAtTime(42, thudTime + 0.13);
  thudGain.gain.setValueAtTime(0.001, thudTime);
  thudGain.gain.linearRampToValueAtTime(0.65, thudTime + 0.012);
  thudGain.gain.exponentialRampToValueAtTime(0.001, thudTime + 0.16);
  thudOsc.connect(thudGain);
  thudGain.connect(masterGain);
  thudOsc.start(thudTime);
  thudOsc.stop(thudTime + 0.17);

  // 2. Crisp center-spindle snap click (at ~0.13s)
  const clickTime = now + 0.13;
  const clickLen = Math.floor(ctx.sampleRate * 0.03);
  const clickBuf = ctx.createBuffer(1, clickLen, ctx.sampleRate);
  const clickData = clickBuf.getChannelData(0);
  for (let i = 0; i < clickLen; i++) {
    const env = Math.exp(-i / (clickLen * 0.18));
    clickData[i] = (Math.random() * 2 - 1) * env;
  }
  const clickSrc = ctx.createBufferSource();
  clickSrc.buffer = clickBuf;
  const clickFilter = ctx.createBiquadFilter();
  clickFilter.type = "bandpass";
  clickFilter.frequency.setValueAtTime(1650, clickTime);
  clickFilter.Q.setValueAtTime(2.4, clickTime);
  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(0.5, clickTime);
  clickSrc.connect(clickFilter);
  clickFilter.connect(clickGain);
  clickGain.connect(masterGain);
  clickSrc.start(clickTime);

  // 3. Delicate needle-drop vinyl crackle (at ~0.34s as stylus touches grooves)
  const crackleTime = now + 0.34;
  const crackleLen = Math.floor(ctx.sampleRate * 0.24);
  const crackleBuf = ctx.createBuffer(1, crackleLen, ctx.sampleRate);
  const crackleData = crackleBuf.getChannelData(0);
  for (let i = 0; i < crackleLen; i++) {
    const t = i / crackleLen;
    const fade = Math.sin(Math.PI * t);
    const pop = Math.random() > 0.996 ? (Math.random() * 2 - 1) * 0.9 : 0;
    crackleData[i] = ((Math.random() * 2 - 1) * 0.09 + pop) * fade;
  }
  const crackleSrc = ctx.createBufferSource();
  crackleSrc.buffer = crackleBuf;
  const crackleFilter = ctx.createBiquadFilter();
  crackleFilter.type = "bandpass";
  crackleFilter.frequency.setValueAtTime(2600, crackleTime);
  crackleFilter.Q.setValueAtTime(1.1, crackleTime);
  const crackleGain = ctx.createGain();
  crackleGain.gain.setValueAtTime(0.32, crackleTime);
  crackleSrc.connect(crackleFilter);
  crackleFilter.connect(crackleGain);
  crackleGain.connect(masterGain);
  crackleSrc.start(crackleTime);
}

/**
 * Synthesizes an authentic Spider-Man pneumatic web-shooter "THWIP!" SFX:
 * mechanical valve pop -> pressurized air-jet hiss -> crisp silk whip-crack -> web splat.
 */
export function playWebThwipSfx(volume: number, isMuted: boolean) {
  if (isMuted || volume <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(Math.min(0.7, Math.max(0.26, volume * 1.0)), now);
  masterGain.connect(ctx.destination);

  // 1. Mechanical wrist-trigger valve pop ("TH-") at 0ms
  const valveOsc = ctx.createOscillator();
  const valveGain = ctx.createGain();
  valveOsc.type = "sine";
  valveOsc.frequency.setValueAtTime(240, now);
  valveOsc.frequency.exponentialRampToValueAtTime(70, now + 0.028);
  valveGain.gain.setValueAtTime(0.001, now);
  valveGain.gain.linearRampToValueAtTime(0.42, now + 0.004);
  valveGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
  valveOsc.connect(valveGain);
  valveGain.connect(masterGain);
  valveOsc.start(now);
  valveOsc.stop(now + 0.035);

  // 2. High-pressure pneumatic web-fluid jet ("-HWW-") from 6ms to 150ms
  const jetStart = now + 0.006;
  const jetDur = 0.155;
  const jetLen = Math.floor(ctx.sampleRate * jetDur);
  const jetBuf = ctx.createBuffer(1, jetLen, ctx.sampleRate);
  const jetData = jetBuf.getChannelData(0);
  for (let i = 0; i < jetLen; i++) {
    const t = i / jetLen;
    // Fast attack, tight pressurized burst, sharp tail cutoff
    const env = Math.min(1, t / 0.12) * Math.pow(1 - t, 1.45);
    jetData[i] = (Math.random() * 2 - 1) * env;
  }

  // Resonant body of the jet
  const jetSrc = ctx.createBufferSource();
  jetSrc.buffer = jetBuf;
  const jetBand = ctx.createBiquadFilter();
  jetBand.type = "bandpass";
  jetBand.frequency.setValueAtTime(1600, jetStart);
  jetBand.frequency.exponentialRampToValueAtTime(4600, jetStart + 0.055);
  jetBand.frequency.exponentialRampToValueAtTime(1850, jetStart + jetDur);
  jetBand.Q.setValueAtTime(2.6, jetStart);
  const jetGain = ctx.createGain();
  jetGain.gain.setValueAtTime(0.85, jetStart);
  jetSrc.connect(jetBand);
  jetBand.connect(jetGain);
  jetGain.connect(masterGain);
  jetSrc.start(jetStart);

  // Crisp high-frequency air spray hiss layer
  const hissSrc = ctx.createBufferSource();
  hissSrc.buffer = jetBuf;
  const hissHigh = ctx.createBiquadFilter();
  hissHigh.type = "highpass";
  hissHigh.frequency.setValueAtTime(3800, jetStart);
  const hissGain = ctx.createGain();
  hissGain.gain.setValueAtTime(0.45, jetStart);
  hissSrc.connect(hissHigh);
  hissHigh.connect(hissGain);
  hissGain.connect(masterGain);
  hissSrc.start(jetStart);

  // 3. Signature tight silk whip-crack ("-IP!") around 75ms-145ms
  const whipStart = now + 0.078;
  const whipLen = Math.floor(ctx.sampleRate * 0.065);
  const whipBuf = ctx.createBuffer(1, whipLen, ctx.sampleRate);
  const whipData = whipBuf.getChannelData(0);
  for (let i = 0; i < whipLen; i++) {
    const t = i / whipLen;
    const env = Math.pow(1 - t, 2.8);
    whipData[i] = (Math.random() * 2 - 1) * env;
  }
  const whipSrc = ctx.createBufferSource();
  whipSrc.buffer = whipBuf;
  const whipBand = ctx.createBiquadFilter();
  whipBand.type = "bandpass";
  whipBand.frequency.setValueAtTime(3400, whipStart);
  whipBand.frequency.exponentialRampToValueAtTime(980, whipStart + 0.055);
  whipBand.Q.setValueAtTime(3.2, whipStart);
  const whipGain = ctx.createGain();
  whipGain.gain.setValueAtTime(0.95, whipStart);
  whipSrc.connect(whipBand);
  whipBand.connect(whipGain);
  whipGain.connect(masterGain);
  whipSrc.start(whipStart);

  // 4. Web bloom / splat latch as the circular web catches & expands into the window (~185ms)
  const splatTime = now + 0.185;
  const splatOsc = ctx.createOscillator();
  const splatGain = ctx.createGain();
  splatOsc.type = "sine";
  splatOsc.frequency.setValueAtTime(165, splatTime);
  splatOsc.frequency.exponentialRampToValueAtTime(52, splatTime + 0.085);
  splatGain.gain.setValueAtTime(0.001, splatTime);
  splatGain.gain.linearRampToValueAtTime(0.32, splatTime + 0.008);
  splatGain.gain.exponentialRampToValueAtTime(0.001, splatTime + 0.095);
  splatOsc.connect(splatGain);
  splatGain.connect(masterGain);
  splatOsc.start(splatTime);
  splatOsc.stop(splatTime + 0.1);
}
