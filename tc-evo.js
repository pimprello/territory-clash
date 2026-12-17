// Territory Clash: EVOLUTION (Rellz, 2026-12-12: "add an evolution style mechanism to every video where there will be upgrades ...
// always make sure there are upgrades that can be bought by coins ... it can start off with one kingdom buys a disease, and then
// they put it in a specific town by sending rats, and then after a few generations and more money they end up sending nukes").
//
// Every kingdom earns coins all war long (a trickle for every hold it owns, a bounty for every hold it takes, a war chest when it
// loses one, a little more while it is behind) and spends them on the next GENERATION of its own weapon tree, four generations
// from a small first step to an ultimate weapon. The seed deals the trees out so rivals differ where they can:
//
//   PLAGUE   DISEASE (a sickness in a rival town: it stops growing, loses some troops) -> PLAGUE RATS (eight rats carry it in and
//            bite) -> BLACK DEATH (it spreads to the town's neighbours) -> NUKE (a missile from the capital; the town is wiped out
//            and the blast thins every rival hold around it)
//   FIRE     FIRE ARROWS -> CATAPULTS (boulders on two towns) -> WILDFIRE (a town and its neighbours burn and stop growing) -> DRAGON
//            (flies from the capital to the biggest rival town, burning every rival town under its path)
//   IRON     SWORDSMEN (its armies march faster) -> KNIGHTS (every soldier hits harder) -> CANNONS (bombard three towns) -> IRON
//            GIANTS (ten giants march on the biggest rival town next door, each worth several men)
//
// Bought the moment it can be afforded; an active weapon fires once when bought. Mixed into TCSim (tc-sim.js) when rules.evo.on;
// off = old seeds play exactly as before. No dice (deterministic choices); the battle clock only.
'use strict';

const TREES = {
  plague: { name: 'PLAGUE', col: '#9BD34A', gens: [
    { id: 'disease', name: 'DISEASE', icon: 'flask' }, { id: 'prats', name: 'PLAGUE RATS', icon: 'rat' },
    { id: 'blackdeath', name: 'BLACK DEATH', icon: 'skull' }, { id: 'nuke', name: 'NUKE', icon: 'nuke' }] },
  fire: { name: 'FIRE', col: '#FF8A2A', gens: [
    { id: 'arrows', name: 'FIRE ARROWS', icon: 'arrow' }, { id: 'catapult', name: 'CATAPULTS', icon: 'boulder' },
    { id: 'wildfire', name: 'WILDFIRE', icon: 'flame' }, { id: 'dragon', name: 'DRAGON', icon: 'dragon' }] },
  iron: { name: 'IRON', col: '#C9D3E2', gens: [
    { id: 'swords', name: 'SWORDSMEN', icon: 'sword' }, { id: 'knights', name: 'KNIGHTS', icon: 'helm' },
    { id: 'cannons', name: 'CANNONS', icon: 'cannon' }, { id: 'giants', name: 'IRON GIANTS', icon: 'giant' }] },
};
const ORDER = ['plague', 'fire', 'iron'];
const GEN_NAME = {}; for (const T of Object.values(TREES)) for (const g of T.gens) GEN_NAME[g.id] = g.name;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function segDist(p, a, b) { const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)); return Math.hypot(a.x + dx * u - p.x, a.y + dy * u - p.y); }

module.exports = {
  EVO_TREES: TREES, EVO_NAME: GEN_NAME,
  evoInit(R) {
    const sh = (this.seed >>> 5) % 3;
    this.evoR = R;
    // (2026-12-12) the long war (opts.fight > 90) earns more slowly, so its nukes come late in the war, not in its first minute
    const slow = this.FIGHT > 90 ? (R.longSlow ?? 0.28) : 1;
    this.evo = {
      cost: R.costs || [18, 42, 76, 120], slow,
      k: this.K.map((K, k) => ({ tree: ORDER[(sh + k) % 3], gen: 0, coins: 0, earned: 0, speed: 1, punch: 1, bought: [] })),
      fx: [], pending: [],
    };
  },
  evoTick(dt) {
    const E = this.evo, R = this.evoR, live = this.K.map((_, k) => k).filter(k => this.out[k] == null);
    const land = this.K.map((_, k) => this.cellsOf(k).length), avg = live.reduce((a, k) => a + land[k], 0) / Math.max(1, live.length);
    E.k.forEach((S, k) => {
      if (this.out[k] != null) return;
      const behind = land[k] < avg ? (R.catchUp ?? 1.35) : 1;
      const g = ((R.base ?? 0.5) + (R.perHold ?? 0.32) * land[k]) * behind * E.slow * dt;
      S.coins += g; S.earned += g;
      // buy the next generation as soon as it can be paid for (from 3 s in, at least 1.5 s apart)
      if (S.gen < 4 && this.t > 3 && S.coins >= E.cost[S.gen] && this.t - (S.lastBuy ?? -9) > 1.5 && land[k] > 0) {
        S.coins -= E.cost[S.gen]; S.gen++; S.lastBuy = this.t;
        const g2 = TREES[S.tree].gens[S.gen - 1];
        S.bought.push({ id: g2.id, t: this.t });
        this.note('evo', { k, tree: S.tree, gen: S.gen, id: g2.id });
        this.evoUse(k, g2.id);
      }
    });
    for (const p of E.pending) if (!p.done && this.t >= p.at) { p.done = true; this.evoImpact(p); }
    for (const s of this.streams) if (s.punch == null && E.k[s.k].punch > 1) s.punch = E.k[s.k].punch;
  },
  evoCoins(k, n) { if (k >= 0 && this.evo && this.out[k] == null) { const S = this.evo.k[k]; S.coins += n * this.evo.slow; S.earned += n * this.evo.slow; S.lastCoin = this.t; } },
  evoSpeed(s) { return this.evo ? this.evo.k[s.k].speed : 1; },
  evoGrow(c, g) { return c.burnT > this.t || c.evoPlagueT > this.t ? 0 : g; },
  evoTargets(k) {
    const C = this.cells, own = this.cellsOf(k), seen = new Set(), list = [];
    for (const a of own) for (const j of a.nb) { const b = C[j]; if (b.owner < 0 || b.owner === k || this.blocked(k, b.owner) || seen.has(b.id)) continue; seen.add(b.id); list.push(b); }
    if (!list.length) { const cap = C[this.caps[k]], o = C.filter(b => b.owner >= 0 && b.owner !== k && !this.blocked(k, b.owner)).sort((a, b) => dist(a, cap) - dist(b, cap) || a.id - b.id); if (o.length) list.push(o[0]); }
    return list.sort((a, b) => b.n - a.n || a.id - b.id);
  },
  evoHome(k, toward) {
    const own = this.cellsOf(k); if (!own.length) return null;
    const cap = this.cells[this.caps[k]];
    return cap.owner === k ? cap : own.slice().sort((a, b) => dist(a, toward) - dist(b, toward) || a.id - b.id)[0];
  },
  evoHit(c, f, k) { if (c.owner >= 0 && c.owner !== k) { c.n = Math.max(0, c.n * f); c.evoHitT = this.t; } },
  evoUse(k, id) {
    const C = this.cells, E = this.evo, S = E.k[k], t = this.t, tg = this.evoTargets(k), top = tg[0];
    const fx = o => { E.fx.push(Object.assign({ k, id, t0: t }, o)); };
    switch (id) {
      case 'swords': S.speed = 1.15; fx({}); break;
      case 'knights': S.punch = 1.4; fx({}); break;
      case 'disease': if (!top) break; top.evoPlagueT = t + 6; this.evoHit(top, 0.85, k); fx({ cell: top.id, from: (this.evoHome(k, top) || top).id }); break;
      case 'prats': {
        if (!top) break; const from = this.cellsOf(k).filter(a => a.nb.includes(top.id)).sort((a, b) => b.n - a.n || a.id - b.id)[0] || this.evoHome(k, top); if (!from) break;
        from.n += 8; this.order(k, from, top, 8, 'rats'); const st = this.streams[this.streams.length - 1]; st.rats = true; st.plague = true; st.hero = 'bombrat'; st.allHero = true; st.evo = id;
        fx({ cell: top.id, from: from.id }); break;
      }
      case 'blackdeath': {
        if (!top) break; const hit = [top].concat(top.nb.map(j => C[j]).filter(b => b.owner === top.owner));
        for (const b of hit) { b.evoPlagueT = t + 6; this.evoHit(b, 0.7, k); }
        fx({ cell: top.id, cells: hit.map(b => b.id) }); break;
      }
      case 'arrows': if (!top) break; E.pending.push({ k, id, cell: top.id, from: (this.evoHome(k, top) || top).id, t0: t, at: t + 0.6, f: 0.7 }); fx({ cell: top.id, from: (this.evoHome(k, top) || top).id }); break;
      case 'catapult': case 'cannons': {
        const n = id === 'cannons' ? 3 : 2, list = tg.slice(0, n), home = list.length ? this.evoHome(k, list[0]) : null; if (!home) break;
        list.forEach((b, i) => E.pending.push({ k, id, cell: b.id, from: home.id, t0: t + i * 0.18, at: t + (id === 'cannons' ? 0.55 : 0.95) + i * 0.18, f: id === 'cannons' ? 0.7 : 0.65 }));
        fx({ cells: list.map(b => b.id), from: home.id }); break;
      }
      case 'wildfire': {
        if (!top) break; const hit = [top].concat(top.nb.map(j => C[j]).filter(b => b.owner === top.owner));
        for (const b of hit) { b.burnT = t + 4; this.evoHit(b, 0.6, k); }
        fx({ cell: top.id, cells: hit.map(b => b.id) }); break;
      }
      case 'nuke': case 'dragon': {
        const big = C.filter(b => b.owner >= 0 && b.owner !== k && !this.blocked(k, b.owner)).sort((a, b) => b.n - a.n || a.id - b.id)[0];
        const home = big && this.evoHome(k, big); if (!big || !home) break;
        E.pending.push({ k, id, cell: big.id, from: home.id, t0: t, at: t + (id === 'nuke' ? 1.8 : 1.6) });
        fx({ cell: big.id, from: home.id });
        this.note('evoWarn', { k, id, cell: big.id, k2: big.owner });
        break;
      }
      case 'giants': {
        const goal = top, home = goal && (this.cellsOf(k).filter(a => a.nb.includes(goal.id)).sort((a, b) => b.n - a.n || a.id - b.id)[0] || this.evoHome(k, goal)); if (!goal || !home) break;
        home.n += 10; this.order(k, home, goal, 10, 'attack'); const st = this.streams[this.streams.length - 1]; st.hero = 'golemling'; st.allHero = true; st.punch = 2.5; st.evo = id;
        fx({ cell: goal.id, from: home.id }); break;
      }
    }
  },
  evoImpact(p) {
    const C = this.cells, c = C[p.cell], k = p.k;
    if (p.id === 'nuke') {
      this.evoHit(c, 0, k);
      for (const b of C) if (b !== c && dist(b, c) < 190) this.evoHit(b, 0.45, k);
      for (const s of this.streams) if (s.k !== k) s.packets = s.packets.filter(d => { const a = C[s.from], b = C[s.to], f = Math.min(1, d / s.len); return Math.hypot(a.x + (b.x - a.x) * f - c.x, a.y + (b.y - a.y) * f - c.y) > 170; });
      this.note('evoHit', { k, id: 'nuke', cell: c.id, k2: c.owner });
    } else if (p.id === 'dragon') {
      const a = C[p.from], hit = C.filter(b => b.owner >= 0 && b.owner !== k && segDist(b, a, c) < 120);
      for (const b of hit) { this.evoHit(b, 0.45, k); b.burnT = this.t + 3; }
      p.cells = hit.map(b => b.id);
      this.note('evoHit', { k, id: 'dragon', cell: c.id, k2: c.owner });
    } else { this.evoHit(c, p.f || 0.7, k); this.note('evoLand', { k, id: p.id, cell: c.id }); }
  },
};
