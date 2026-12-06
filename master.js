// The finishing pass for the sound (Rellz, 2026-12-02: "better audio quality and more professional"). The same file in all three
// Clash games, sound only. Every soundtrack, a Short's and a long battle's, is mastered the same way before it is encoded:
//   1. a gentle high-pass under 28 Hz: rumble nobody hears on a phone, but it eats headroom
//   2. measured, then set to -14 LUFS integrated, the loudness YouTube plays at (louder is turned down, quieter just sounds weak),
//      with the peaks kept under -1.5 dBTP, so nothing clips once it is encoded and decoded again (the old mixes measured -12 to
//      -16 LUFS, some peaking over 0 dBFS). Two passes: the first measures, the second applies one steady gain, so the mix's own
//      balance and its loud and quiet moments (music, voice, effects: rules.music.levels) are kept exactly, and only the rare
//      peak above the ceiling (a blast) is caught by a fast limiter working at 4x the sample rate, so it catches the peaks
//      between samples too; all three channels land at the same loudness
//   3. encoded as AAC-LC at 384 kb/s, 48 kHz stereo: what YouTube asks for in its upload settings (its own copy is re-encoded
//      from it, so a better upload sounds better)
// If anything fails the original sound is used: mastering never stops a video from posting.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const AAC = ['-c:a', 'aac', '-b:a', '384k', '-ar', '48000', '-ac', '2'];

function measure(file, pre, o) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', `${pre}loudnorm=I=${o.I}:TP=${o.TP}:LRA=${o.LRA}:print_format=json`, '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const blocks = (r.stderr || '').match(/\{[^{}]*"input_i"[^{}]*\}/g);
  if (!blocks) return null;
  const j = JSON.parse(blocks[blocks.length - 1]);
  const n = k => Number(j[k]);
  if (![n('input_i'), n('input_tp'), n('input_lra'), n('input_thresh'), n('target_offset')].every(Number.isFinite)) return null;
  return { I: n('input_i'), TP: n('input_tp'), LRA: n('input_lra'), thresh: n('input_thresh'), offset: n('target_offset') };
}

// a WAV in, a mastered WAV out (48 kHz, 24-bit); returns the file to use and what it measured
function wav(inWav, outWav, opt = {}) {
  // (2026-12-06) the glue: a gentle bus compressor (1.8:1 above -16 dB, slow enough to keep the hits' punch) so the music, the
  // effects and the voice sit together like a finished track before the gain and the limiter (opt.glue false: none)
  const o = { I: opt.I ?? -14, TP: opt.TP ?? -1.5, LRA: opt.LRA ?? 11 }, glue = opt.glue === false ? '' : `acompressor=threshold=${opt.glueDb ?? -16}dB:ratio=${opt.glueRatio ?? 1.8}:attack=25:release=280:knee=4:makeup=1,`;
  const pre = (opt.hp === 0 ? '' : `highpass=f=${opt.hp ?? 28}:poles=2,`) + glue;
  try {
    const m = measure(inWav, pre, o);
    if (!m || m.I < -70) return { file: inWav, ok: false };   // (silence: nothing to master)
    const gain = Math.max(-12, Math.min(12, o.I - m.I)), lim = Math.pow(10, (o.TP - 0.4) / 20);
    const af = `${pre}volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=${lim.toFixed(4)}:attack=1.5:release=60:level=false:latency=true,aresample=48000`;
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', inWav, '-af', af, '-ar', '48000', '-c:a', 'pcm_s24le', outWav], { encoding: 'utf8' });
    if (r.status !== 0 || !fs.existsSync(outWav) || fs.statSync(outWav).size < 1000) return { file: inWav, ok: false, before: m };
    return { file: outWav, ok: true, before: m, gain };
  } catch (e) { return { file: inWav, ok: false, err: e.message }; }
}

// an MP4 whose sound is mastered in place (the picture is copied, never re-encoded): for the long battle, whose title card, battle
// and outro are joined first and then mastered as one
function mp4(file, opt = {}) {
  const dir = path.dirname(file), a = path.join(dir, '.master-in.wav'), b = path.join(dir, '.master-out.wav'), t = path.join(dir, `.master${path.extname(file)}`);
  try {
    const x = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vn', '-ac', '2', '-ar', '48000', '-c:a', 'pcm_s24le', a], { encoding: 'utf8' });
    if (x.status !== 0) return { ok: false };
    const w = wav(a, b, opt);
    if (!w.ok) return { ok: false, before: w.before };
    const y = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-i', b, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', ...AAC, '-shortest', '-movflags', '+faststart', t], { encoding: 'utf8' });
    if (y.status !== 0 || !fs.existsSync(t) || fs.statSync(t).size < 10000) return { ok: false, before: w.before };
    fs.renameSync(t, file);
    return { ok: true, before: w.before };
  } catch (e) { return { ok: false, err: e.message }; }
  finally { for (const f of [a, b, t]) try { fs.rmSync(f, { force: true }); } catch (e) { /* gone */ } }
}

module.exports = { wav, mp4, measure, AAC };
