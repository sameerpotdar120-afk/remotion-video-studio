#!/usr/bin/env node
/* Alexander full: pull every on-screen event out of the chapter code (src/alexander/full/C*.tsx) so the SFX mix lands
 * on the same frames as the picture. Parses each chapter with the TypeScript compiler, evaluates the timing props
 * (at, t0, t1, hits, wipeFill's start) with the chapter's own word-time helpers (A = wt(13, …) etc.) and the file's
 * constant declarations, and writes VO-time events. Expressions that depend on the frame (v) are skipped.
 *
 *   node tools/alexander/cues.mjs            # -> public/alexander/cues.json  (read by tools/alexander/mix_full.py)
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const SW = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/alexander/scene_words.json'), 'utf8'));
const norm = (w) => w.replace(/[।,.?!'"‘’“”:;()\-–—]/g, '').toLowerCase();
const wt = (s, needle, n = 1, end = false) => {
  const q = norm(needle);
  let k = 0;
  for (const [a, b, w] of SW[String(s)].words) if (norm(w).includes(q) && ++k === n) return end ? b : a;
  throw new Error(`wt ${s} ${needle} ${n}`);
};
const W = 1920, H = 1080;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const BASE = { wt, we: (s, q, n = 1) => wt(s, q, n, true), S0: (n) => SW[String(n)].start, S1: (n) => SW[String(n)].end, W, H, clamp01, Math };

const COMPS = new Set(['Slam', 'Stamp', 'Count', 'Shot', 'Clip', 'MapCard', 'MiniCard', 'SourceCard', 'Tape', 'Versus', 'Medal', 'MedalImg',
  'Flash', 'Scrubber', 'PlacePin', 'Kick', 'KWords', 'Words', 'Phalanx', 'Atmos', 'MorphOver', 'RegionLabel']);

function evalIn(scope, src) {
  const names = Object.keys(scope);
  // eslint-disable-next-line no-new-func
  return Function(...names, `"use strict"; return (${src});`)(...names.map((k) => scope[k]));
}
const strip = (node, sf) => ts.transpileModule(`(${node.getText(sf)})`, { compilerOptions: { target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React } })
  .outputText.trim().replace(/;$/, '');

/** first arguments of every fr( … ) / clamp01((v - …) / …) in an expression, flagged when written as 1 - fr(…) */
function frArgs(s) {
  const res = [];
  const re = /(1 - )?(?:fr\(|clamp01\(\(v - )/g;
  let m;
  while ((m = re.exec(s))) {
    let i = m.index + m[0].length, d = 0, j = i;
    for (; j < s.length; j++) { const ch = s[j]; if (ch === '(') d++; else if (ch === ')') { if (d === 0) break; d--; } else if (ch === ',' && d === 0) break; }
    res.push([s.slice(i, j), !!m[1]]);
  }
  return res;
}

const out = [];
const files = fs.readdirSync(path.join(ROOT, 'src/alexander/full')).filter((f) => /^C\d\d\.tsx$/.test(f)).sort();
for (const f of files) {
  const p = path.join(ROOT, 'src/alexander/full', f);
  const sf = ts.createSourceFile(p, fs.readFileSync(p, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const scope = { ...BASE };
  const tryEval = (node) => { try { const x = evalIn(scope, strip(node, sf)); return x; } catch { return undefined; } };
  // pass 1: constant declarations, in source order, twice (later helpers may need earlier ones)
  const decls = [];
  const walkD = (n) => { if (ts.isVariableDeclaration(n) && n.initializer && ts.isIdentifier(n.name)) decls.push(n); ts.forEachChild(n, walkD); };
  walkD(sf);
  for (let pass = 0; pass < 2; pass++) for (const d of decls) {
    const k = d.name.text;
    if (k in scope && pass === 1) continue;
    const x = tryEval(d.initializer);
    if (x !== undefined && (typeof x !== 'number' || Number.isFinite(x))) scope[k] = x;
  }
  const line = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
  const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? Math.round(x * 1000) / 1000 : undefined);
  const walk = (n) => {
    if (ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n)) {
      const tag = n.tagName.getText(sf);
      if (COMPS.has(tag)) {
        const e = { ch: f.slice(0, 3), line: line(n), comp: tag };
        for (const a of n.attributes.properties) {
          if (!ts.isJsxAttribute(a) || !a.initializer) continue;
          const k = a.name.getText(sf);
          const init = a.initializer;
          if (ts.isStringLiteral(init)) { if (['enter', 'exit', 'kind', 'hi', 'en', 'src', 'fx', 'label'].includes(k)) e[k] = init.text; continue; }
          if (!ts.isJsxExpression(init) || !init.expression) continue;
          const x = init.expression;
          if (['at', 't0', 't1', 'out', 'from', 'T0', 'to'].includes(k)) { const y = num(tryEval(x)); if (y !== undefined) e[k] = y; }
          else if (k === 'hits') { const y = tryEval(x); if (Array.isArray(y)) e.hits = y.map(num).filter((z) => z !== undefined); }
          else if (k === 'words') {
            const y = tryEval(x);
            if (Array.isArray(y)) { e.words = y.map((w) => num(w[1])).filter((z) => z !== undefined); e.text = y.map((w) => w[0]).join(' '); }
            else { const m = [...x.getText(sf).matchAll(/\['([^']+)'/g)].map((q) => q[1]); if (m.length) e.text = m.join(' '); }
          }
          else if (['hi', 'en', 'label'].includes(k)) { const y = tryEval(x); if (typeof y === 'string') e[k] = y; }
          else if (k === 'layers' || (k === 'src' && tryEval(x) === undefined) || k === 'fill') e[k + 'Text'] = x.getText(sf).slice(0, 400);
          else if ((k === 'o' || k === 'pop') && e.at === undefined) {
            // fades written as fr(X) / fr(X, d) / clamp01((v - X) / d): X is an entrance, 1 - fr(X) an exit
            for (const [x0, isOut] of frArgs(x.getText(sf))) {
              let y;
              try { y = num(evalIn(scope, ts.transpileModule(`(${x0})`, {}).outputText.trim().replace(/;$/, ''))); } catch { y = undefined; }
              if (y === undefined) continue;
              (e[isOut ? 'outs' : 'ats'] ??= []).push(y);
            }
            if (e.ats?.length) e.at = Math.min(...e.ats);
          } else if (['enter', 'exit', 'kind', 'src'].includes(k)) { const y = tryEval(x); if (typeof y === 'string') e[k] = y; }
        }
        // what it says: a Heavy's parts / KWords' words / plain text inside the element
        const el = ts.isJsxOpeningElement(n) ? n.parent : null;
        if (el && !e.text) {
          const bits = [];
          const seek = (m) => {
            if (ts.isJsxAttribute(m) && ['parts', 'words'].includes(m.name.getText(sf)) && m.initializer && ts.isJsxExpression(m.initializer)) {
              const y = tryEval(m.initializer.expression);
              const flat = (z) => (typeof z === 'string' ? z : Array.isArray(z) ? (typeof z[0] === 'string' && typeof z[1] !== 'string' && z.length === 2 && typeof z[1] === 'number' ? z[0] : z.length === 2 && typeof z[0] === 'string' && typeof z[1] === 'string' && !z[1].includes(' ') && z[1].length < 10 ? z[0] : z.map(flat).join(m.name.getText(sf) === 'words' ? ' ' : '')) : '');
              if (Array.isArray(y)) bits.push(flat(y));
              else bits.push([...m.initializer.getText(sf).matchAll(/'([^']+)'/g)].map((q) => q[1]).filter((q) => !/^(gold|red|steel|saffron|white)$/.test(q)).join(''));
            } else if (ts.isJsxText(m) && m.getText(sf).trim()) bits.push(m.getText(sf).trim());
            ts.forEachChild(m, seek);
          };
          el.children.forEach(seek);
          const t = bits.join(' ').replace(/\s+/g, ' ').trim();
          if (t) e.text = t;
        }
        out.push(e);
      }
    }
    if (ts.isCallExpression(n) && n.expression.getText(sf) === 'wipeFill' && n.arguments.length >= 4) {
      const y = num(tryEval(n.arguments[3]));
      if (y !== undefined) out.push({ ch: f.slice(0, 3), line: line(n), comp: 'wipeFill', at: y, dur: num(tryEval(n.arguments[6])), region: n.arguments[0].getText(sf) });
    }
    ts.forEachChild(n, walk);
  };
  walk(sf);
  // camera keys: each key evaluated on its own, so one key that needs the frame doesn't lose the rest
  const kd = decls.find((d) => d.name.text === 'KEYS');
  if (kd && ts.isArrayLiteralExpression(kd.initializer)) {
    const ks = [];
    for (const el of kd.initializer.elements) {
      const y = tryEval(ts.isSpreadElement(el) ? el.expression : el);
      if (Array.isArray(y)) for (const k of (Array.isArray(y[0]) ? y : [y])) if (Array.isArray(k) && typeof k[0] === 'number' && Number.isFinite(k[0])) ks.push(k.map((z) => (typeof z === 'number' ? num(z) : z)));
    }
    if (ks.length) scope.KEYS = ks;
  }
  if (Array.isArray(scope.KEYS)) out.push({ ch: f.slice(0, 3), line: 0, comp: 'Cam', keys: scope.KEYS.filter((k) => Array.isArray(k)).map((k) => k.map((z) => (typeof z === 'number' ? num(z) : z))) });
  if (typeof scope.morphAt === 'number') out.push({ ch: f.slice(0, 3), line: 0, comp: 'Morph', at: num(scope.morphAt) });
}
const dst = path.join(ROOT, 'public/alexander/cues.json');
fs.writeFileSync(dst, JSON.stringify(out, null, 0).replace(/\},\{/g, '},\n{'));
const timed = out.filter((e) => e.at !== undefined || e.t0 !== undefined || e.hits);
console.log(`${out.length} events (${timed.length} timed) -> ${path.relative(ROOT, dst)}`);
