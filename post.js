// post.js: the finishing pass on every frame (Rellz, 2026-12-01: "add post processing to make it look better"). The same file
// in all three games. It builds the ffmpeg filter chain render.js encodes every frame through (Shorts and long-form battles),
// and the thumbnails and the long-form cards go through the same look, so everything matches:
//
//   1. bloom: the brightest light (explosions, spells, gold, fire, sparks) glows softly into its surroundings, in its own colour
//      (an eighth-size copy of the frame, cut to its highlights, blurred and screened back over it)
//   2. a filmic curve: deeper blacks, rolled-off highlights, a little more contrast in the middle
//   3. the channel's own grade: shadows and highlights tinted in the channel's colours (Army Clash cool sky blue, Tower Clash
//      violet, Territory Clash emerald with warm gold light); the middle tones are left alone, so team colours stay true
//   4. the colour grade the games already had (rules.video.grade: saturation, contrast, gamma), unchanged
//   5. a gentle vignette that pulls the eye to the middle of the battle
//   6. a fine moving grain on the brightness only, so smooth gradients never band
//   0. (2026-12-17, Rellz: "make all games more realistic add a shader mod to make it a more realistic game like 3d hd graphics
//      and smoother real life animations") the shader pass, before everything else (rules.post.shade):
//      - relief: every shape lit as if it had depth, from the one sun on the upper left (atmos.js): a height map from the frame's
//        brightness, softened, and its slope towards the sun laid back over the frame (lit upper-left edges, shaded lower-right
//        ones), so flat drawings read as raised, rounded things standing on the ground
//      - ambient occlusion: a pixel darker than what is round it is darkened a little more (the ground in the shade round troops,
//        towers and walls, the creases of things), and a brighter one lifted: depth, the way a 3D renderer's AO gives it
//      - motion blur: each frame is blended with the one before it, like a film camera's open shutter, so fast moves look smooth
//        and natural instead of stepping (60 fps keeps it crisp)
//      All three at a fraction of the frame's size where they can be, then laid over it; in ffmpeg, which runs beside the drawing
//      on its own cores (the drawing is the slow part), so the renders stay as fast
//
// Steps 1-3 work on the frame's own RGB (no colour conversion), then it goes to the BT.709 video colours as before, then 4-6.
// Per-channel curves stand in for a colour-balance filter (the same tint, a fraction of the time at 4K). Looks only: drawing
// never changes a battle. Dials: rules.post (on: false, or POST=0, gives exactly the old chain).
'use strict';
const path = require('path');

// the channel's grade: how far each colour channel is lifted (+) or lowered (-) in the shadows (at 25 % brightness) and in the
// highlights (at 75 %), out of 1
const LOOK = {
  'army-clash': { shadows: [-0.018, 0.0, 0.03], highs: [0.02, 0.008, -0.016] },
  'tower-clash': { shadows: [0.014, -0.014, 0.034], highs: [0.022, 0.004, -0.012] },
  'territory-clash': { shadows: [-0.012, 0.02, 0.006], highs: [0.026, 0.012, -0.02] },
};
const gameOf = root => {
  const b = path.basename(root || __dirname);
  return Object.keys(LOOK).find(g => b.includes(g)) || (() => { try { const n = require(path.join(root || __dirname, 'package.json')).name || ''; return Object.keys(LOOK).find(g => n.startsWith(g)); } catch (e) { return null; } })() || 'army-clash';
};
const f3 = x => { const s = (+x).toFixed(3).replace(/0+$/, '').replace(/\.$/, ''); return s === '-0' ? '0' : s; };
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// the dials, with their defaults (rules.post overrides any of them)
function dials(rules) {
  const P = Object.assign({ on: true, bloom: 0.32, threshold: 0.6, glow: 1, curve: 1, tint: 1, vignette: 0.3, grain: 3, sharpen: 0.32, halation: 1 }, (rules && rules.post) || {});
  P.shade = Object.assign({ on: true, relief: 0.5, ao: 0.45, motion: 0.5 }, P.shade || {});
  if (process.env.SHADE === '0') P.shade.on = false;
  if (process.env.POST === '0') P.on = false;
  return P;
}

// the RGB part (steps 1-3), for frames of w x h; '' when there's nothing to do
// the shader pass (step 0), for frames of w x h in gbrp; '' when it is off. o.motion false: no motion blur (a still)
// One small grey map carries both the relief (the slope of a softened brightness map towards the sun on the upper left) and the
// ambient occlusion (a softened brightness against a much softer one: what is darker than its surroundings goes darker still,
// the ground hugging every troop, wall and tower), both around grey; the map is made at a quarter of the size, enlarged once and
// laid over the frame with one overlay, so at 4K it costs one full-size blend.
function shadePart(P, w, h, o = {}) {
  const D = P.shade || {}; if (!D.on) return '';
  const S = Math.max(w, h) / 1920, ev = n => Math.max(2, Math.round(n / 2) * 2);
  const rel = cl(D.relief ?? 0, 0, 1), ao = cl(D.ao ?? 0, 0, 1), qw = ev(w / 4), qh = ev(h / 4);
  let chain = '';
  if (rel > 0 || ao > 0) {
    const k = f3(1 + 3 * rel), maps = [];
    let g = `split=2[s0][sm];[sm]scale=${qw}:${qh}:flags=area,format=gray,gblur=sigma=${f3(0.9 * S)}`;
    g += rel > 0 && ao > 0 ? ',split=3[hr][ha][hb]' : rel > 0 ? '[hr]' : ',split=2[ha][hb]';
    if (rel > 0) maps.push(`;[hr]convolution='-1 -1 0 -1 0 1 0 1 1:0 0 0 0 1 0 0 0 0:0 0 0 0 1 0 0 0 0:0 0 0 0 1 0 0 0 0':${k}:1:1:1:128:0:0:0[mr]`);
    if (ao > 0) maps.push(`;[hb]gblur=sigma=${f3(7 * S)}[hbb];[ha][hbb]blend=all_mode=grainextract,lut=c0='clip(128+min(0\\,val-128)*${f3(1 + 4 * ao)},0,255)'[ma]`);
    g += maps.join('');
    const m = rel > 0 && ao > 0 ? ';[mr][ma]blend=all_mode=grainmerge[mm]' : rel > 0 ? ';[mr]null[mm]' : ';[ma]null[mm]';
    // (Territory Clash, 2026-12-17, Rellz: "everything should have the 3d effect except the land, it looks too bevelled and embossed")
    // o.mask: each frame arrives with h/8 extra rows under it, whose first w/8 columns are a grey mask (white = shade, black = the
    // bare land); the relief and AO map is faded to neutral where the mask is black, then the extra rows are cropped off. Without
    // o.mask nothing changes (the other games' frames are as before).
    g += m + (o.mask ? `;[mm][mk]blend=all_expr='128+(A-128)*B/255'[mmk];[mmk]` : ';[mm]') + `scale=${w}:${h}:flags=bicubic,format=gbrp[mf];[s0][mf]blend=all_mode=softlight`;
    chain = g;
  }
  if (o.mask) chain = `split=2[full][mk0];[mk0]crop=${w / 8}:${h / 8}:0:${h},format=gray,scale=${qw}:${qh}:flags=bicubic[mk];[full]crop=${w}:${h}:0:0` + (chain ? ',' + chain : '');
  if ((D.motion ?? 0) > 0 && o.motion !== false) { const m = cl(D.motion, 0, 1); chain += (chain ? ',' : '') + `tmix=frames=2:weights='${f3(m)} 1'`; }   // (tmix's first weight is the older frame: checked)
  return chain;
}

function rgbPart(P, w, h, look) {
  const parts = [], S = Math.max(w, h) / 1920;
  if (P.bloom > 0) {
    const qw = Math.max(16, Math.round(w / 16) * 2), qh = Math.max(16, Math.round(h / 16) * 2), th = cl(P.threshold, 0.2, 0.95);
    const sig = Math.max(1, 2.8 * (P.glow ?? 1) * S);
    // (2026-12-06) halation: the glow is warmer than the light it comes from (red spreads most, blue least), like film
    const hal = cl(P.halation ?? 0), hc = (top, mid) => `'0/0 ${f3(th)}/0 ${f3((th + 1) / 2)}/${f3(mid)} 1/${f3(top)}'`;
    const curvesB = hal > 0 ? `curves=r=${hc(1, 0.42 + 0.05 * hal)}:g=${hc(1 - 0.06 * hal, 0.42 - 0.02 * hal)}:b=${hc(1 - 0.16 * hal, 0.42 - 0.08 * hal)}` : `curves=all='0/0 ${f3(th)}/0 ${f3((th + 1) / 2)}/0.42 1/1'`;
    parts.push(`split=2[pa][pb];[pb]scale=${qw}:${qh}:flags=area,${curvesB},gblur=sigma=${f3(sig)}:steps=2,scale=${w}:${h}:flags=fast_bilinear[pg];[pa][pg]blend=all_mode=screen:all_opacity=${f3(cl(P.bloom))}`);
  }
  const k = P.curve ?? 1, t = P.tint ?? 1;
  if (k > 0 || t > 0) {
    // the filmic master curve, and one curve per channel for the grade (shadow and highlight points), in one pass
    const m = `0/0 0.06/${f3(0.06 - 0.018 * k)} 0.25/${f3(0.25 - 0.018 * k)} 0.5/0.5 0.75/${f3(0.75 + 0.02 * k)} 0.94/${f3(0.94 + 0.014 * k)} 1/1`;
    const ch = i => `0/0 0.25/${f3(cl(0.25 + look.shadows[i] * t))} 0.5/0.5 0.75/${f3(cl(0.75 + look.highs[i] * t))} 1/1`;
    parts.push(`curves=master='${m}':r='${ch(0)}':g='${ch(1)}':b='${ch(2)}'`);
  }
  return parts.join(',');
}

// the whole -vf chain for raw RGB frames of w x h: the RGB steps, the conversion to BT.709 video colours (TV range, yuv420p),
// the existing grade (gradeVF, starting with a comma, or ''), then the vignette and the grain. With post off this is exactly the
// chain the games used before. o.grain: false for stills; o.game: a channel's look by name
function vf(rules, w, h, gradeVF = '', o = {}) {
  const base = 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' + (gradeVF || '');
  const P = dials(rules);
  if (!P.on) return base;
  const look = LOOK[o.game || gameOf(o.root)] || LOOK['army-clash'];
  const sh = shadePart(P, w, h, { motion: o.grain !== false && o.motion !== false, mask: !!o.mask }), rgb0 = rgbPart(P, w, h, look), rgb = [sh, rgb0].filter(Boolean).join(','), yuv = [];
  // the vignette (0 = none; 1 = a natural lens falloff at PI/5), on the brightness
  // (2026-12-06) a light unsharp mask on the brightness, so fine detail survives YouTube's compression (rules.post.sharpen, 0 = none)
  if (P.sharpen > 0) { const k = 5; yuv.push(`unsharp=lx=${k}:ly=${k}:la=${f3(cl(P.sharpen, 0, 1.5))}:cx=3:cy=3:ca=0`); }
  if (P.vignette > 0) yuv.push(`vignette=angle=${f3(cl(P.vignette) * Math.PI / 5)}:eval=init`);
  if (P.grain > 0 && o.grain !== false) yuv.push(`noise=c0s=${Math.round(P.grain)}:c0f=t`);
  return (rgb ? `format=gbrp,${rgb},` : '') + base + (yuv.length ? ',' + yuv.join(',') : '');
}

// the same look for one picture (a thumbnail or a card), in place. Returns true when it worked; a failure leaves the picture as
// it was. o.grade: the grade to add (as a -vf piece starting with a comma), '' for none
function still(rules, file, o = {}) {
  const P = dials(rules);
  if (!P.on) return false;
  try {
    const { spawnSync } = require('child_process'), fs = require('fs');
    const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file], { encoding: 'utf8' });
    const [w, h] = String(probe.stdout || '').trim().split(',').map(Number);
    if (!w || !h) return false;
    const chain = vf(rules, w, h, o.grade || '', Object.assign({ grain: false }, o)) + ',scale=in_color_matrix=bt709:in_range=tv,format=rgb24';
    const ext = path.extname(file), tmp = file.slice(0, -ext.length) + '.post' + ext;
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf', chain, ...(/\.jpe?g$/i.test(ext) ? ['-q:v', '2'] : []), '-frames:v', '1', tmp]);
    if (r.status !== 0 || !fs.existsSync(tmp)) { try { fs.rmSync(tmp, { force: true }); } catch (e) {} return false; }
    fs.renameSync(tmp, file);
    return true;
  } catch (e) { return false; }
}

module.exports = { vf, still, dials, LOOK, gameOf, shadePart };
