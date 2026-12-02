import * as f from 'node:fs';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input', O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const RX = /\s*(?:(\d+\.?\d*)|("[^"]*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at = s => [s.charCodeAt(0) - 64, +s.slice(1)], fl = Math.floor;
function P(s) {
const t = []; let m, i = 0; RX.lastIndex = 0;
while (RX.lastIndex < s.length && (m = RX.exec(s))) t.push(m);
const o = v => t[i]?.[5] == v;
const B = (n, x) => () => { let a = n(); while (t[i]?.[5] && x.includes(t[i][5])) a = ['b', t[i++][5], a, n()]; return a; };
const r = () => {
const T = t[i++];
if (T[1]) return ['l', +T[1]];
if (T[2]) return ['l', T[2].slice(1, -1)];
if (T[3]) { const p = T[3].replaceAll('$', '').split(':'), g = at(p[0]), h = at(p[1] || p[0]); return ['g', { c1: Math.min(g[0], h[0]), r1: Math.min(g[1], h[1]), c2: Math.max(g[0], h[0]), r2: Math.max(g[1], h[1]) }, p.length < 2]; }
if (T[4]) { const w = T[4].toUpperCase(); if (!o('(')) return w == 'TRUE' ? ['l', !0] : ['l', !1]; const a = []; for (i++; !o(')'); o(',') && i++) a.push(c()); i++; return ['f', w, a]; }
const e = c(); i++; return e;
};
const u = () => o('-') ? ['n', t[i++][5], u()] : r();
const p = () => { let a = u(); for (; o('%'); i++) a = ['p', a]; return a; };
const c = B(B(B(B(B(p, ['^']), ['*', '/']), ['+', '-']), ['&']), ['=', '<>', '<', '>', '<=', '>=']);
return c();
}
const V = { e: '#VALUE!' }, J = { e: '#DIV/0!' }, K = { e: '#REF!' }, Q = { e: '#NAME?' }, A = { e: '#N/A' }, U = { e: '#NUM!' }, H = { e: '#CIRC!' };
const E = v => typeof v?.e == 'string';
const F = x => Number.isFinite(x) ? x : U;
const NTX = /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function wb(t) {
const M = [], L = [], S = [];
for (const l of t.split('\n')) {
if (!l) continue;
const q = l.indexOf('\t'), s = l.slice(q + 1), w = l.slice(0, q), [c, r] = at(w), x = { c, r };
if (s[0] == '=') { x.a = P(s.slice(1)); L.push(w); }
else x.v = s[0] == "'" ? s.slice(1) : s == 'TRUE' ? !0 : s == 'FALSE' ? !1 : /^-?\d+(\.\d+)?$/.test(s) ? +s : s;
M[r * 32 + c] = x;
}
const vl = (c, r) => {
const x = M[r * 32 + c];
if (!x) return null;
if (!x.a) return x.v;
if (x.v !== undefined) return x.v;
if (S.includes(x)) throw H;
S.push(x);
try { x.v = ev(x.a) ?? 0; } catch (e) { x.v = e; }
S.pop();
return x.v;
};
const cv = (v, k) => {
if (v == null) return k ? k - 1 ? !1 : '' : 0;
if (E(v)) return v;
if (typeof v == 'number') return k ? k - 1 ? v != 0 : '' + Number(v.toPrecision(15)) : v;
if (typeof v == 'boolean') return k ? k - 1 ? v : v ? 'TRUE' : 'FALSE' : v ? 1 : 0;
if (k == 1) return v;
if (k == 2) { const u = v.toUpperCase(); return u == 'TRUE' ? !0 : u == 'FALSE' ? !1 : V; }
const m = NTX.exec(v);
return m ? m[2] ? Number(m[1]) / 100 : Number(m[1]) : V;
};
const rk = v => typeof v == 'number' ? 0 : typeof v == 'string' ? 1 : 2;
const ord = (a, b) => {
const z = (v, w) => v == null ? typeof w == 'number' ? 0 : typeof w == 'string' ? '' : !1 : v;
a = z(a, b); b = z(b, a);
const x = rk(a), y = rk(b);
if (x != y) return x < y ? -1 : 1;
if (x == 1) { a = a.toLowerCase(); b = b.toLowerCase(); }
return a < b ? -1 : a > b ? 1 : 0;
};
const rc = n => n[0] == 'g' ? n[1] : null;
const al = q => { const o = []; for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) o.push(vl(c, r)); return o; };
const ns = a => {
const o = [];
for (const n of a) {
const q = rc(n);
if (q) { for (const v of al(q)) { if (E(v)) return v; if (typeof v == 'number') o.push(v); } }
else o.push(cv(ev(n), 0));
}
return o;
};
const lk = (v, l, t) => {
let f = -1;
for (let k = 0; k < l.length; k++) {
const x = l[k];
if (x == null || E(x) || rk(x) != rk(v)) continue;
const o = ord(x, v);
if (t == 0) { if (o == 0) return k; }
else if (t == 1 ? o <= 0 : o >= 0) f = k;
else break;
}
return f;
};
const wh = v => E(v) ? v : Math.trunc(v), wn = a => wh(cv(ev(a), 0));
const sd = (a, l) => {
const t = cv(ev(a[0]), 1);
if (E(t)) return t;
const n = a.length == 2 ? wn(a[1]) : 1;
return l ? t.slice(0, n) : t.slice(-n);
};
const pt = (a, k) => {
const n = cv(ev(a[0]), 0);
if (E(n)) return n;
const t = new Date((n - 25569) * 864e5);
return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()][k];
};
const sm = x => x.reduce((s, y) => s + y, 0);
const ex = (a, h) => { const x = ns(a); if (E(x)) return x; let m = x.length ? x[0] : 0; for (const y of x) if (h ? y > m : y < m) m = y; return m; };
const FN = {
SUM: a => { const x = ns(a); return E(x) ? x : F(sm(x)); },
AVERAGE: a => { const x = ns(a); if (E(x)) return x; return x.length ? F(sm(x) / x.length) : J; },
MIN: a => ex(a, 0),
MAX: a => ex(a, 1),
COUNT: a => {
let n = 0;
for (const x of a) {
const q = rc(x);
for (const v of q ? al(q) : [ev(x)]) if (typeof v == 'number') n++;
else if (!q && (typeof v == 'boolean' || (typeof v == 'string' && NTX.test(v)))) n++;
}
return n;
},
IF: a => { const c = cv(ev(a[0]), 2); if (E(c)) return c; return c ? ev(a[1]) : ev(a[2]); },
VLOOKUP: a => {
const v = ev(a[0]);
const q = rc(a[1]);
const col = wn(a[2]);
const ap = a.length == 4 ? cv(ev(a[3]), 2) : !0;
if (col > q.c2 - q.c1 + 1) return K;
const k = lk(v, al({ c1: q.c1, r1: q.r1, c2: q.c1, r2: q.r2 }), ap ? 1 : 0);
if (k < 0) return A;
return vl(q.c1 + col - 1, q.r1 + k);
},
INDEX: a => {
const q = rc(a[0]);
let r = wn(a[1]);
if (E(r)) return r;
let c = 1;
if (a.length == 3) c = wn(a[2]);
if (r < 1) return V;
if (r > q.r2 - q.r1 + 1) return K;
return vl(q.c1 + c - 1, q.r1 + r - 1);
},
MATCH: a => {
const v = ev(a[0]);
const q = rc(a[1]);
let t = 1;
if (a.length == 3) t = wn(a[2]);
const k = lk(v, al(q), Math.sign(t));
return k < 0 ? A : k + 1;
},
CONCAT: a => { let s = ''; for (const x of a) { const q = rc(x); for (const v of q ? al(q) : [ev(x)]) { const t = cv(v, 1); if (E(t)) return t; s += t; } } return s; },
LEFT: a => sd(a, !0),
RIGHT: a => sd(a, !1),
LEN: a => { const t = cv(ev(a[0]), 1); return E(t) ? t : t.length; },
DATE: a => {
const p = a.map(wn);
const [y, m, d] = p;
if (y < 1900 || y > 9999) return U;
const mo = y * 12 + (m - 1), yy = fl(mo / 12);
const t = new Date(0);
t.setUTCFullYear(yy, mo - yy * 12, 1);
const s = Math.floor(t / 864e5) + 25569 + (d - 1);
if (s < 61 || s > 2958465) return U;
return s;
},
YEAR: a => pt(a, 0),
MONTH: a => pt(a, 1),
DAY: a => pt(a, 2),
};
function bn(o, a, b) {
let i;
if (o == '&') { const s = cv(a, 1); if (E(s)) return s; const t = cv(b, 1); return E(t) ? t : s + t; }
if ((i = ['=', '<>', '<', '>', '<=', '>='].indexOf(o)) >= 0) { if (E(a)) return a; if (E(b)) return b; const q = ord(a, b); return [q == 0, q != 0, q < 0, q > 0, q <= 0, q >= 0][i]; }
const x = cv(a, 0);
if (E(x)) return x;
const y = cv(b, 0);
if (E(y)) return y;
const z = { '+': x + y, '-': x - y, '*': x * y }[o];
if (z !== undefined) return F(z);
if (o == '/') return y == 0 ? J : F(x / y);
if (x == 0 && y == 0) return U;
const p = Math.pow(x, y);
return Number.isNaN(p) ? U : F(p);
}
function ev(n) {
const k = n[0]; let v, x;
return k == 'l' ? n[1] : k == 'g' ? n[2] ? vl(n[1].c1, n[1].r1) : V : k == 'n' ? (v = ev(n[2]), x = cv(v, 0), E(x) ? x : x == 0 ? 0 : -x) : k == 'p' ? (x = cv(ev(n[1]), 0), E(x) ? x : x / 100) : k == 'f' ? Object.hasOwn(FN, n[1]) ? FN[n[1]](n[2]) : Q : bn(n[1], ev(n[2]), ev(n[3]));
}
const fm = v => E(v) ? v.e : typeof v == 'boolean' ? (v ? 'TRUE' : 'FALSE') : typeof v == 'string' ? JSON.stringify(v) : v == null ? '0' : String(v || 0);
return L.map(r => r + '\t' + fm(vl(...at(r))) + '\n').join('');
}
for (const id of f.readdirSync(I)) {
const o = O + '/' + id;
f.mkdirSync(o, { recursive: true });
f.writeFileSync(o + '/values.txt', wb(f.readFileSync(I + '/' + id + '/workbook.txt', 'utf8')));
}
