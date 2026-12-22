// Painel do administrador do UniHealth.
// Página estática: fala direto com o Supabase usando a chave pública (a mesma do app).
// Quem garante a segurança é o banco: só contas em app_admins, com verificação em duas etapas
// (aal2), leem os dados do painel (funções admin_*) e gravam no catálogo (is_catalog_admin).
'use strict';

const SUPABASE_URL = 'https://hdscvrkwrqewswkdbyjh.supabase.co';
const SUPABASE_KEY = 'sb_publishable_0wr3NWqLTdw-lPA1n9FIlw_wOVLeqxK';
const PHOTO_BASE = `${SUPABASE_URL}/storage/v1/object/public/exercise-images`;

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true },
});

const GROUPS = ['Peito', 'Costas', 'Ombros', 'Bíceps', 'Tríceps', 'Antebraço', 'Pernas', 'Glúteos', 'Panturrilha', 'Core', 'Condicionamento', 'Cardio', 'Mobilidade'];
const UNITS = { reps: 'Repetições', seg: 'Segundos', m: 'Metros' };
const MUSCLES = [
  ['peito', 'Peito'], ['ombros', 'Ombros'], ['biceps', 'Bíceps'], ['triceps', 'Tríceps'], ['antebracos', 'Antebraços'],
  ['abdomen', 'Abdômen'], ['pescoco', 'Pescoço'], ['trapezio', 'Trapézio'], ['dorsais', 'Dorsais'], ['costas', 'Meio das costas'],
  ['lombar', 'Lombar'], ['gluteos', 'Glúteos'], ['quadriceps', 'Quadríceps'], ['adutores', 'Adutores'], ['abdutores', 'Abdutores'],
  ['posteriores', 'Posteriores de coxa'], ['panturrilhas', 'Panturrilhas'],
];

// ---------- utilidades ----------

const $app = document.getElementById('app');

/** Cria um elemento. Texto sempre entra como texto (nunca como HTML). */
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = true;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid !== null && kid !== undefined && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}
/** Mesmo que h(), para SVG. */
function s(tag, attrs = {}, ...kids) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v !== undefined && v !== null && v !== false) el.setAttribute(k, v);
  for (const kid of kids.flat(Infinity)) if (kid !== null && kid !== undefined && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}

const ICONS = {
  home: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  users: 'M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM21 19v-1a4 4 0 0 0-3-3.9M16 3.1a3.5 3.5 0 0 1 0 6.8',
  ai: 'M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8zM19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2-2.2-.8 2.2-.8z',
  message: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
  bug: 'M8 9h8v6a4 4 0 0 1-8 0zM9 9V7a3 3 0 0 1 6 0v2M4 13h4M16 13h4M5 8l3 2M19 8l-3 2M5 19l3-2M19 19l-3-2',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
  food: 'M12 7c-1.5-2-5-2.2-6.4.6C4 11 6.5 19 9 20c1.2.5 2-.3 3-.3s1.8.8 3 .3c2.5-1 5-9 3.4-12.4C17 4.8 13.5 5 12 7zM12 7c0-2 1-3.5 3-4',
  dumbbell: 'M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12',
  missing: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4M9 9l4 4M13 9l-4 4',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  logout: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10',
  refresh: 'M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4',
  plus: 'M12 5v14M5 12h14',
  bell: 'M18 16v-5a6 6 0 1 0-12 0v5l-2 2h16zM10 21h4',
  chart: 'M4 19h16M7 15l4-4 3 3 5-6',
  pie: 'M12 3v9h9A9 9 0 1 1 12 3zM15 3.5A9 9 0 0 1 20.5 9H15z',
  arrow: 'M9 6l6 6-6 6',
  check: 'M5 12l4 4 10-10',
  image: 'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4',
  sliders: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  key: 'M14.5 9.5a4.5 4.5 0 1 1-2.2-3.9M12 12l8-8M17 7l2.5 2.5',
  history: 'M4 12a8 8 0 1 0 2.5-5.8L4 8M4 4v4h4M12 8v4l3 2',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
};
const icon = (name, size = 20) =>
  s('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, s('path', { d: ICONS[name] }));

/** Anel do dia do UniHealth, em preto. */
const logoMark = (size = 30) =>
  s(
    'svg',
    { width: size, height: size, viewBox: '0 0 40 40', 'aria-hidden': 'true' },
    [0, 1, 2, 3].map((i) => {
      const a0 = (i * 90 + 8 - 90) * (Math.PI / 180);
      const a1 = (i * 90 + 82 - 90) * (Math.PI / 180);
      const r = 15;
      const p = (a) => `${20 + r * Math.cos(a)} ${20 + r * Math.sin(a)}`;
      return s('path', { d: `M${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}`, stroke: i === 0 ? '#151515' : i === 1 ? '#555' : i === 2 ? '#8b8b89' : '#c2c2c0', 'stroke-width': '6', fill: 'none', 'stroke-linecap': 'round' });
    }),
  );

const nf = new Intl.NumberFormat('pt-BR');
const num = (n) => nf.format(Number(n ?? 0));
const brl = (n) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(n ?? 0));
const usd = (n) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'USD', maximumFractionDigits: Number(n) < 1 ? 4 : 2 }).format(Number(n ?? 0));
const when = (iso) => (iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '');
const dayLabel = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
const weekLetter = (d) => 'DSTQQSS'[new Date(`${d}T12:00:00`).getDay()];
const norm = (x) => String(x ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const matches = (terms, ...texts) => {
  const hay = texts.map(norm).join(' | ');
  return terms.every((t) => hay.includes(t));
};
const msgBox = () => h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' });
function say(box, text, kind = 'error') {
  box.className = `msg ${kind}`;
  box.textContent = text;
}
function errText(error) {
  if (!error) return 'Algo deu errado.';
  if (error.code === '23505') return 'Já existe um item com esse nome.';
  if (error.code === '23514') return 'Algum valor está fora do permitido (confira os números e os textos).';
  if (error.code === '42501' || /row-level security|permission|sem acesso/i.test(error.message ?? '')) return 'Sem permissão. Entre de novo com a verificação em duas etapas.';
  return error.message || 'Algo deu errado.';
}
function toast(text, bad = false) {
  const t = h('div', { class: `toast${bad ? ' bad' : ''}`, role: 'status' }, text);
  document.body.append(t);
  setTimeout(() => t.remove(), 2600);
}
async function rpc(name, args) {
  const { data, error } = await sb.rpc(name, args);
  if (error) throw error;
  return data;
}
async function loadAll(table, cols, order) {
  const out = [];
  for (let from = 0; from < 50000; from += 1000) {
    const { data, error } = await sb.from(table).select(cols).order(order).range(from, from + 999);
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) break;
  }
  return out;
}
const searchBox = (placeholder) => {
  const input = h('input', { type: 'search', placeholder, 'aria-label': placeholder });
  return { input, el: h('div', { class: 'search' }, icon('search', 18), input) };
};
const seg = (options, current, onPick, label) =>
  h(
    'div',
    { class: 'seg', role: 'group', 'aria-label': label },
    options.map(([value, text]) => h('button', { type: 'button', 'aria-pressed': String(value === current), onclick: () => onPick(value) }, text)),
  );
const empty = (title, text) => h('div', { class: 'empty' }, h('strong', {}, title), text ? h('p', {}, text) : null);

// ---------- gráficos ----------

/** Linha suave (Catmull-Rom → Bézier), sem passar do topo nem da base. */
function smooth(points, top, base) {
  if (points.length < 2) return '';
  const clamp = (y) => Math.min(base, Math.max(top, y));
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, clamp(p1[1] + (p2[1] - p0[1]) / 6)];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, clamp(p2[1] - (p3[1] - p1[1]) / 6)];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}

function lineChart({ days, series, label, height = 190, xLabel = weekLetter, width = 330, every }) {
  const W = width;
  const H = height;
  const top = 34;
  const base = H - 34;
  const left = 8;
  const right = W - 8;
  const n = days.length;
  const max = Math.max(1, ...series.flatMap((x) => x.values));
  const X = (i) => left + (n === 1 ? 0 : (i * (right - left)) / (n - 1));
  const Y = (v) => top + (1 - v / max) * (base - top);
  const svg = s('svg', { class: 'chart', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': label });
  svg.append(s('rect', { x: left - 4, y: top - 8, width: right - left + 8, height: base - top + 8, rx: 10, fill: 'none', stroke: '#ebebea' }));
  [...series].reverse().forEach((sr) => {
    const pts = sr.values.map((v, i) => [X(i), Y(v)]);
    if (sr.fill) svg.append(s('path', { d: `${smooth(pts, top, base)} L${X(n - 1)},${base} L${X(0)},${base} Z`, fill: sr.fill }));
    svg.append(s('path', { d: smooth(pts, top, base), fill: 'none', stroke: sr.color, 'stroke-width': sr.width ?? 2.4, 'stroke-linecap': 'round' }));
  });
  // destaque no maior valor da série principal
  const main = series[0].values;
  const mi = main.indexOf(Math.max(...main));
  if (main[mi] > 0) {
    const x = X(mi);
    const y = Y(main[mi]);
    const text = String(num(main[mi]));
    const w = 16 + text.length * 7;
    svg.append(
      s('line', { x1: x, x2: x, y1: y, y2: base, stroke: '#151515', 'stroke-dasharray': '3 3', 'stroke-width': 1 }),
      s('circle', { cx: x, cy: y, r: 4.5, fill: '#fff', stroke: '#151515', 'stroke-width': 2 }),
      s('g', { class: 'tip' }, s('rect', { x: x - w / 2, y: y - 30, width: w, height: 20, rx: 6, fill: '#151515' }), s('text', { x, y: y - 16, 'text-anchor': 'middle' }, text)),
    );
  }
  const step = every ?? (n > 16 ? Math.ceil(n / 10) : 1);
  days.forEach((d, i) => {
    if (i % step && i !== n - 1) return;
    const last = i === n - 1;
    const g = s('g', { class: last ? 'hl' : '' });
    if (last) {
      const w = Math.max(22, 10 + String(xLabel(d)).length * 6.5);
      g.append(s('rect', { x: X(i) - w / 2, y: H - 24, width: w, height: 22, rx: 11, fill: '#151515' }));
    }
    g.append(s('text', { x: X(i), y: H - 9, 'text-anchor': 'middle' }, xLabel(d)));
    svg.append(g);
  });
  return svg;
}

function barChart({ days, stacks, label, height = 260 }) {
  const W = 1000;
  const H = height;
  const top = 12;
  const base = H - 26;
  const n = days.length;
  const totals = days.map((_, i) => stacks.reduce((a, st) => a + st.values[i], 0));
  const max = Math.max(1, ...totals);
  const slot = (W - 16) / n;
  const bw = Math.max(4, Math.min(26, slot * 0.6));
  const svg = s('svg', { class: 'chart', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': label });
  for (let g = 0; g <= 2; g++) {
    const y = top + ((base - top) * g) / 2;
    svg.append(s('line', { x1: 8, x2: W - 8, y1: y, y2: y, stroke: '#ebebea' }));
  }
  days.forEach((d, i) => {
    let y = base;
    const x = 8 + slot * i + (slot - bw) / 2;
    stacks.forEach((st) => {
      const v = st.values[i];
      if (!v) return;
      const hgt = ((base - top) * v) / max;
      y -= hgt;
      svg.append(s('rect', { x, y, width: bw, height: Math.max(1, hgt - 1), rx: Math.min(4, bw / 2, hgt / 2), fill: st.color }, s('title', {}, `${dayLabel(d)} · ${st.name}: ${num(v)}`)));
    });
    const step = Math.ceil(n / 10);
    if (i % step === 0 && n - 1 - i >= step / 2) svg.append(s('text', { x: x + bw / 2, y: H - 6, 'text-anchor': 'middle' }, dayLabel(d)));
  });
  svg.append(s('text', { x: 10, y: top + 10 }, num(max)));
  return svg;
}

function ring(segments, center, sub, size = 150) {
  const r = 58;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((a, x) => a + x.value, 0);
  const svg = s('svg', { width: size, height: size, viewBox: '0 0 150 150', role: 'img', 'aria-label': `${center} ${sub ?? ''}` });
  svg.append(s('circle', { cx: 75, cy: 75, r: 68, fill: 'none', stroke: '#ebebea', 'stroke-width': 1 }));
  svg.append(s('circle', { cx: 75, cy: 75, r, fill: 'none', stroke: '#f0f0ee', 'stroke-width': 10 }));
  svg.append(s('circle', { cx: 75, cy: 75, r: 46, fill: 'none', stroke: '#ebebea', 'stroke-width': 1 }));
  let offset = 0;
  const gap = segments.filter((x) => x.value > 0).length > 1 ? 4 : 0;
  for (const sg of segments) {
    if (!sg.value || !total) continue;
    const len = (sg.value / total) * c;
    svg.append(
      s('circle', {
        cx: 75, cy: 75, r, fill: 'none', stroke: sg.color, 'stroke-width': 10, 'stroke-linecap': 'round',
        'stroke-dasharray': `${Math.max(0.1, len - gap)} ${c}`, 'stroke-dashoffset': -offset, transform: 'rotate(-90 75 75)',
      }),
    );
    offset += len;
  }
  svg.append(s('text', { x: 75, y: sub ? 76 : 82, 'text-anchor': 'middle', style: 'font:700 24px var(--display);fill:#151515' }, center));
  if (sub) svg.append(s('text', { x: 75, y: 94, 'text-anchor': 'middle', style: 'font:600 10px var(--body);fill:#8b8b89' }, sub));
  return svg;
}

function miniRing(frac, color = '#fff', track = '#4a4a4a') {
  const r = 13;
  const c = 2 * Math.PI * r;
  return s(
    'svg',
    { class: 'mini-ring', viewBox: '0 0 34 34', 'aria-hidden': 'true' },
    s('circle', { cx: 17, cy: 17, r, fill: 'none', stroke: track, 'stroke-width': 3 }),
    s('circle', { cx: 17, cy: 17, r, fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-dasharray': `${Math.max(0, Math.min(1, frac)) * c} ${c}`, transform: 'rotate(-90 17 17)' }),
  );
}

function hbars(entries, total) {
  const rows = entries.filter(([, v]) => v > 0);
  if (!rows.length) return h('p', { class: 'muted small' }, 'Sem dados no período.');
  const max = total ?? Math.max(...rows.map(([, v]) => v));
  return h(
    'div',
    { class: 'hbars' },
    rows.map(([name, v]) => h('div', { class: 'hbar' }, h('span', { class: 'name', title: name }, name), h('div', { class: 'track' }, h('div', { class: 'fill', style: `width:${(v / max) * 100}%` })), h('b', {}, num(v)))),
  );
}

// ---------- entrada: login → duas etapas → permissão → painel ----------

let routing = 0;
/** Conta que já está na tela. Voltar para a aba não pode redesenhar nada (ver onAuthStateChange). */
let shownFor = null;
const me = { email: '', name: '', avatar: '', role: null, perms: {} };
const isAdmin = () => me.role === 'admin';
/** O que aparece na tela. Quem garante de verdade é o banco (panel_can). */
const can = (area, edit = false) => isAdmin() || (edit ? me.perms[area] === 'editar' : !!me.perms[area]);

async function route() {
  const my = ++routing;
  const { data } = await sb.auth.getSession();
  if (my !== routing) return;
  const session = data.session;
  shownFor = session?.user.id ?? null;
  if (!session) return viewLogin();
  const meta = session.user.user_metadata ?? {};
  me.email = session.user.email ?? '';
  me.name = String(meta.full_name || meta.name || me.email.split('@')[0] || '').split(' ')[0];
  me.avatar = typeof meta.avatar_url === 'string' && meta.avatar_url.startsWith('https://') ? meta.avatar_url : '';
  const { data: aal, error: aalError } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
  if (my !== routing) return;
  if (aalError) return viewError(errText(aalError));
  if (aal.currentLevel !== 'aal2') {
    const { data: f, error } = await sb.auth.mfa.listFactors();
    if (my !== routing) return;
    if (error) return viewError(errText(error));
    const verified = (f.totp ?? []).filter((x) => x.status === 'verified');
    return verified.length ? viewChallenge(verified[0]) : viewEnroll(f.all ?? [], session.user.id, my);
  }
  const { data: who, error } = await sb.rpc('panel_me');
  if (my !== routing) return;
  if (error) return viewError(errText(error));
  if (!who) return viewDenied();
  me.role = who.role;
  me.perms = who.perms ?? {};
  if (who.name) me.name = who.name.split(' ')[0];
  if (who.must_change) return viewNewPassword();
  if (!allowedViews().length) return viewDenied();
  return renderShell();
}

sb.auth.onAuthStateChange((event, session) => {
  // O Supabase repete SIGNED_IN toda vez que a pessoa volta para a aba. Redesenhar ali trocava o QR code
  // enquanto ela estava no app autenticador, e perdia o que estava sendo editado no painel.
  if (event === 'SIGNED_IN' && session && session.user.id === shownFor) return;
  // Chamar o Supabase dentro deste aviso pode travar: agenda para logo depois.
  if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'MFA_CHALLENGE_VERIFIED') setTimeout(route, 0);
});
async function signOut() {
  dropPendingMfa();
  await sb.auth.signOut();
  Object.assign(cache, { overview: null, foods: null, exercises: null });
  Object.assign(me, { role: null, perms: {} });
  route();
}

const authCard = (...kids) => {
  $app.className = '';
  $app.replaceChildren(h('div', { class: 'auth' }, h('div', { class: 'card' }, h('div', { class: 'logo' }, logoMark(28), 'UniHealth'), ...kids)));
};

function viewError(text) {
  authCard(h('h1', {}, 'Não deu para abrir o painel'), h('p', { class: 'muted' }, text), h('button', { class: 'btn dark full', onclick: route }, 'Tentar de novo'));
}

function viewLogin() {
  const box = msgBox();
  const email = h('input', { type: 'email', autocomplete: 'username', required: true });
  const pass = h('input', { type: 'password', autocomplete: 'current-password', required: true });
  const form = h(
    'form',
    {
      style: 'display:grid;gap:12px',
      onsubmit: async (e) => {
        e.preventDefault();
        say(box, 'Entrando…', 'ok');
        const { error } = await sb.auth.signInWithPassword({ email: email.value.trim(), password: pass.value });
        if (error) say(box, error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : errText(error));
      },
    },
    h('label', {}, 'E-mail', email),
    h('label', {}, 'Senha', pass),
    h('button', { class: 'btn dark full', type: 'submit' }, 'Entrar'),
  );
  const google = h(
    'button',
    {
      class: 'btn full',
      type: 'button',
      onclick: async () => {
        const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${location.origin}/admin/` } });
        if (error) say(box, errText(error));
      },
    },
    'Entrar com Google',
  );
  authCard(h('h1', {}, 'Entrar no painel'), h('p', { class: 'muted small' }, 'Só para quem cuida do UniHealth.'), google, h('div', { class: 'or' }, 'ou'), form, box);
}

function codeForm(onCode, label = 'Confirmar') {
  const box = msgBox();
  const code = h('input', { inputmode: 'numeric', autocomplete: 'one-time-code', pattern: '[0-9]{6}', maxlength: '6', required: true, placeholder: '000000', style: 'text-align:center;font-size:22px;letter-spacing:.3em' });
  const btn = h('button', { class: 'btn dark full', type: 'submit' }, label);
  const form = h(
    'form',
    {
      style: 'display:grid;gap:12px',
      onsubmit: async (e) => {
        e.preventDefault();
        btn.disabled = true;
        const error = await onCode(code.value.trim());
        btn.disabled = false;
        if (error) {
          say(box, /invalid|expired/i.test(error.message ?? '') ? 'Código errado ou vencido. Use o código que está na tela do app agora.' : errText(error));
          code.select();
        }
      },
    },
    h('label', {}, 'Código de 6 dígitos do app autenticador', code),
    btn,
    box,
  );
  setTimeout(() => code.focus(), 0);
  return form;
}

function viewChallenge(factor) {
  authCard(
    h('h1', {}, 'Verificação em duas etapas'),
    h('p', { class: 'muted small' }, 'Abra o app autenticador e digite o código do UniHealth.'),
    codeForm(async (code) => (await sb.auth.mfa.challengeAndVerify({ factorId: factor.id, code })).error),
    h('button', { class: 'btn ghost', onclick: signOut }, 'Entrar com outra conta'),
  );
}

// O celular pode recarregar a aba enquanto a pessoa está no app autenticador. O cadastro começado fica
// guardado só nesta aba, por pouco tempo, para o QR code continuar o mesmo.
const MFA_KEY = 'painel-mfa-pendente';
const MFA_TTL = 15 * 60 * 1000;
function dropPendingMfa() {
  try {
    sessionStorage.removeItem(MFA_KEY);
  } catch {}
}
function pendingMfa(userId, factors) {
  try {
    const p = JSON.parse(sessionStorage.getItem(MFA_KEY) ?? 'null');
    if (p && p.user === userId && Date.now() - p.at < MFA_TTL && factors.some((f) => f.id === p.id && f.status === 'unverified')) return p;
  } catch {}
  dropPendingMfa();
  return null;
}

async function viewEnroll(allFactors, userId, my) {
  let p = pendingMfa(userId, allFactors);
  if (!p) {
    // Cadastro que ficou pela metade atrapalha um novo: remove os não confirmados.
    for (const f of allFactors.filter((x) => x.status === 'unverified')) await sb.auth.mfa.unenroll({ factorId: f.id });
    if (my !== routing) return;
    const { data, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: `Painel ${new Date().toISOString().slice(0, 16)}` });
    if (my !== routing) return;
    if (error) return viewError(errText(error));
    p = { user: userId, at: Date.now(), id: data.id, qr: data.totp.qr_code, secret: data.totp.secret, uri: data.totp.uri };
    try {
      sessionStorage.setItem(MFA_KEY, JSON.stringify(p));
    } catch {}
  }
  const onPhone = matchMedia('(pointer: coarse)').matches;
  authCard(
    h('h1', {}, 'Ative a verificação em duas etapas'),
    h('p', { class: 'muted small' }, onPhone ? 'Está no celular? Toque em Abrir no app autenticador ou copie a chave. Depois volte aqui e digite o código.' : 'Escaneie o QR code com um app autenticador e digite o código que aparecer.'),
    onPhone && String(p.uri).startsWith('otpauth://') ? h('a', { class: 'btn full', style: 'text-decoration:none', href: p.uri }, 'Abrir no app autenticador') : null,
    h('img', { class: 'qr', src: p.qr, alt: 'QR code para o app autenticador' }),
    h('p', { class: 'small muted center' }, 'Sem câmera? Digite esta chave no app: ', h('code', {}, p.secret)),
    h('button', { class: 'btn full', type: 'button', onclick: () => copyText(p.secret, 'Chave copiada') }, 'Copiar chave'),
    h('p', { class: 'small muted' }, 'Já tentou antes? Apague do app autenticador os cadastros antigos do painel e use só o novo.'),
    codeForm(async (code) => {
      const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: p.id, code });
      if (!error) dropPendingMfa();
      return error;
    }, 'Ativar e entrar'),
    h('button', { class: 'btn ghost', type: 'button', onclick: () => { dropPendingMfa(); route(); } }, 'Gerar outro QR code'),
  );
}

function viewNewPassword() {
  const box = msgBox();
  const a = h('input', { type: 'password', autocomplete: 'new-password', minlength: '10', maxlength: '72', required: true });
  const b = h('input', { type: 'password', autocomplete: 'new-password', minlength: '10', maxlength: '72', required: true });
  const btn = h('button', { class: 'btn dark full', type: 'submit' }, 'Salvar e entrar');
  authCard(
    h('h1', {}, 'Crie a sua senha'),
    h('p', { class: 'muted small' }, 'A senha que você recebeu é provisória. Escolha uma só sua, com 10 caracteres ou mais.'),
    h(
      'form',
      {
        style: 'display:grid;gap:12px',
        onsubmit: async (e) => {
          e.preventDefault();
          if (a.value !== b.value) return say(box, 'As duas senhas estão diferentes.');
          btn.disabled = true;
          const { error } = await sb.auth.updateUser({ password: a.value });
          if (error) {
            btn.disabled = false;
            return say(box, error.code === 'same_password' ? 'Use uma senha diferente da provisória.' : error.code === 'weak_password' ? 'Essa senha é fraca ou já vazou em outro site. Use outra.' : errText(error));
          }
          try {
            await rpc('panel_password_done');
            route();
          } catch (err) {
            btn.disabled = false;
            say(box, errText(err));
          }
        },
      },
      h('label', {}, 'Nova senha', a),
      h('label', {}, 'Repita a senha', b),
      btn,
      box,
    ),
    h('button', { class: 'btn ghost', onclick: signOut }, 'Sair'),
  );
}

function viewDenied() {
  authCard(
    h('h1', {}, 'Conta sem acesso'),
    h('p', { class: 'muted' }, 'Esta conta entrou, mas não tem acesso ao painel. Fale com quem administra o UniHealth.'),
    h('button', { class: 'btn dark full', onclick: signOut }, 'Entrar com outra conta'),
  );
}

// ---------- estrutura do painel ----------

const cache = { overview: null, foods: null, exercises: null };
const VIEWS = {
  inicio: { label: 'Visão geral', icon: 'home', title: () => `Olá, ${me.name || 'admin'}!`, sub: () => 'Como o UniHealth está hoje', render: viewOverview },
  pessoas: { admin: true, label: 'Pessoas e planos', icon: 'users', sub: () => 'Procurar contas, cortesias, limites e configurações', render: viewPeople },
  equipe: { admin: true, label: 'Equipe', icon: 'key', sub: () => 'Quem ajuda no painel e o que cada um pode fazer', render: viewTeam },
  parceiros: { label: 'Parceiros', icon: 'link', sub: () => 'Nutricionistas, personais e academias que indicam o app', render: viewPartners },
  uso: { perm: 'inicio', label: 'Uso do app', icon: 'chart', sub: () => 'Cadastro, primeiros registros, retorno e o que leva a assinar', render: viewUsage },
  ia: { label: 'Uso de IA', icon: 'ai', sub: () => 'Chamadas e custo por dia', render: viewAI },
  feedback: { label: 'Feedback', icon: 'message', badge: (o) => o?.pending.feedback, sub: () => 'O que as pessoas mandaram pelo app', render: viewFeedback },
  erros: { label: 'Erros', icon: 'bug', badge: (o) => o?.pending.errors_7d, sub: () => 'Erros enviados pelo app, agrupados pela mensagem', render: viewErrors },
  denuncias: { label: 'Denúncias', icon: 'flag', badge: (o) => o?.pending.reports, sub: () => 'Parte social e resumos do treinador', render: viewReports },
  site: { label: 'Site', icon: 'globe', sub: () => 'Visitas e cliques em unihealthapp.com.br', render: viewSite },
  alimentos: { label: 'Alimentos', icon: 'food', group: 'Catálogo', sub: () => 'Banco de alimentos do app (TACO + painel)', render: viewFoods },
  exercicios: { label: 'Exercícios', icon: 'dumbbell', group: 'Catálogo', sub: () => 'Biblioteca, músculos e fotos', render: viewExercises },
  faltando: { label: 'Não encontrados', icon: 'missing', group: 'Catálogo', badge: (o) => o?.pending.misses, sub: () => 'Alimentos procurados que não existem no banco', render: viewMisses },
  historico: { admin: true, label: 'Histórico', icon: 'history', group: 'Catálogo', sub: () => 'Quem mudou o quê em alimentos e exercícios', render: viewHistory },
};
const allowedView = (id) => (VIEWS[id].admin ? isAdmin() : can(VIEWS[id].perm ?? id));
const allowedViews = () => ['inicio', 'alimentos', 'exercicios', ...Object.keys(VIEWS)].filter(allowedView);
const currentView = () => {
  const id = location.hash.replace(/^#\/?/, '');
  return VIEWS[id] && allowedView(id) ? id : allowedViews()[0];
};
const go = (id) => {
  if (!allowedView(id)) return toast('Você não tem acesso a essa parte.', true);
  if (id === 'parceiros') partnerOpen = null;
  if (id === 'pessoas') userOpen = null;
  if (id === 'equipe') teamOpen = null;
  if (id === 'historico') histUser = null;
  if (currentView() === id) renderShell();
  else location.hash = `/${id}`;
};
window.addEventListener('hashchange', () => {
  if (document.querySelector('.frame')) renderShell();
});

let pendingAfterRender = null;
async function renderShell() {
  const id = currentView();
  const v = VIEWS[id];
  if (!cache.overview && can('inicio')) {
    try {
      cache.overview = await rpc('admin_overview');
    } catch (e) {
      return viewError(errText(e));
    }
  }
  const o = cache.overview ?? { pending: {} };
  const navItem = (key) => {
    const it = VIEWS[key];
    const b = it.badge?.(o);
    return h('button', { class: 'nav', 'aria-current': key === id ? 'page' : null, onclick: () => go(key) }, icon(it.icon), it.label, b ? h('span', { class: 'badge', 'aria-label': `${b} pendentes` }, b > 99 ? '99+' : b) : null);
  };
  const keys = Object.keys(VIEWS).filter(allowedView);
  const side = h(
    'nav',
    { class: 'side', 'aria-label': 'Seções' },
    h('div', { class: 'logo' }, logoMark(30), 'UniHealth'),
    keys.filter((k) => !VIEWS[k].group).map(navItem),
    keys.some((k) => VIEWS[k].group) ? h('div', { class: 'label' }, 'Catálogo') : null,
    keys.filter((k) => VIEWS[k].group).map(navItem),
    h('div', { class: 'foot' }, h('div', { class: 'account' }, me.email), h('button', { class: 'nav', onclick: signOut }, icon('logout'), 'Sair')),
  );
  const pendingTotal = (o.pending.feedback || 0) + (o.pending.reports || 0) + (o.pending.errors_7d || 0);
  const firstPending = o.pending.feedback ? 'feedback' : o.pending.reports ? 'denuncias' : o.pending.errors_7d ? 'erros' : o.pending.misses ? 'faltando' : 'inicio';
  const top = h(
    'header',
    { class: 'top' },
    h('div', { class: 'title' }, h('h1', {}, v.title?.() ?? v.label), h('span', { class: 'sub' }, v.sub())),
    can('alimentos', true) ? h('button', { class: 'btn dark', onclick: () => openNewFood() }, icon('plus', 18), h('span', {}, 'Novo alimento')) : null,
    h('button', {
      class: 'round', title: 'Atualizar dados', 'aria-label': 'Atualizar dados',
      onclick: () => {
        Object.assign(cache, { overview: null, foods: null, exercises: null });
        renderShell().then(() => toast('Dados atualizados'));
      },
    }, icon('refresh')),
    isAdmin() ? h('button', { class: 'round', title: 'Pendências', 'aria-label': `Pendências: ${pendingTotal}`, onclick: () => go(firstPending) }, icon('bell'), pendingTotal ? h('span', { class: 'dot' }) : null) : null,
    h('div', { class: 'avatar', title: me.email }, me.avatar ? h('img', { src: me.avatar, alt: '', referrerpolicy: 'no-referrer' }) : (me.name || '?').charAt(0).toUpperCase()),
  );
  const body = h('div', { class: 'grid' }, h('div', { class: 'skeleton' }));
  $app.className = '';
  $app.replaceChildren(h('div', { class: `frame${isAdmin() ? '' : ' member'}` }, side, h('main', { class: 'main' }, top, body)));
  document.title = `${v.label} · Painel UniHealth`;
  try {
    await v.render(body, o);
    const after = pendingAfterRender;
    pendingAfterRender = null;
    after?.();
  } catch (e) {
    console.error(e);
    body.replaceChildren(h('div', { class: 'card' }, h('p', { class: 'msg error' }, errText(e))));
  }
}

// ---------- visão geral ----------

async function viewOverview(body, o) {
  const series = o.series ?? [];
  const days = series.map((x) => x.d);
  const delta = o.active_prev_7d ? Math.round(((o.active_7d - o.active_prev_7d) / o.active_prev_7d) * 100) : null;
  const ios = o.platforms.ios ?? 0;
  const android = o.platforms.android ?? 0;
  const pend = [
    ['feedback', 'Feedback sem resposta', o.pending.feedback],
    ['erros', 'Erros nos últimos 7 dias', o.pending.errors_7d],
    ['denuncias', 'Denúncias abertas', o.pending.reports],
    ['faltando', 'Alimentos não encontrados (30 dias)', o.pending.misses],
  ];
  const clear = pend.filter((p) => !p[2]).length;
  const withPhoto = o.catalog.exercises ? (o.catalog.exercises - o.catalog.no_photo) / o.catalog.exercises : 0;
  const partnersRow = h('div', { class: 'grid g4' }, h('div', { class: 'skeleton', style: 'min-height:120px' }));
  const partnersNote = h('span', { class: 'muted small' });

  body.replaceChildren(
    h(
      'div',
      { class: 'grid g3' },
      // pessoas
      h(
        'section',
        { class: 'card dark-card' },
        h('div', { class: 'card-head' }, h('h2', {}, 'Pessoas no app'), h('button', { class: 'round', style: 'width:36px;height:36px;background:#2f2f2f;color:#fff;box-shadow:none', 'aria-label': 'Ver pessoas e planos', onclick: () => go('pessoas') }, icon('arrow', 18))),
        h(
          'div',
          { class: 'big' },
          h('div', {}, h('span', { class: 'n' }, num(o.users_total)), h('span', { class: 'l' }, 'contas criadas no total')),
          h('span', { class: 'sep' }),
          h('div', {}, h('span', { class: 'n' }, num(o.active_7d)), h('span', { class: 'l' }, 'usaram nos últimos 7 dias')),
        ),
        h('div', { class: 'bar-line' }),
        h(
          'div',
          { class: 'tiles' },
          h('div', { class: 'tile' }, icon('calendar', 18), h('span', { class: 'n' }, num(o.active_today)), h('span', { class: 'l' }, 'Hoje')),
          h('div', { class: 'tile' }, icon('chart', 18), h('span', { class: 'n' }, num(o.active_30d)), h('span', { class: 'l' }, '30 dias')),
          h('div', { class: 'tile' }, icon('plus', 18), h('span', { class: 'n' }, num(o.users_new_7d)), h('span', { class: 'l' }, 'Novas (7 dias)')),
        ),
      ),
      // atividade
      h(
        'section',
        { class: 'card glass' },
        h('div', { class: 'card-head' }, h('h2', {}, 'Atividade'), delta === null ? null : h('span', { class: `delta${delta <= 0 ? ' flat' : ''}`, title: 'Pessoas ativas nos últimos 7 dias, comparado aos 7 dias anteriores' }, `${delta > 0 ? '+' : ''}${delta}% na semana`), h('span', { class: 'icon' }, icon('pie'))),
        h('div', { class: 'legend' }, h('span', { style: '--c:#151515' }, 'Pessoas ativas'), h('span', { style: '--c:#a9a9a7' }, 'Contas novas')),
        lineChart({
          days,
          label: `Pessoas ativas por dia nos últimos 14 dias. Hoje: ${o.active_today}.`,
          series: [
            { values: series.map((x) => x.active), color: '#151515', width: 2.6, fill: 'rgba(21,21,21,.05)' },
            { values: series.map((x) => x.new), color: '#a9a9a7', width: 2 },
          ],
        }),
        h('p', { class: 'muted small', style: 'margin-top:6px' }, 'Conta só quem tem conta (quem usa sem conta não aparece).'),
      ),
      // plataformas
      h(
        'section',
        { class: 'card' },
        h('div', { class: 'card-head' }, h('h2', {}, 'Aparelhos'), h('span', { class: 'icon' }, icon('chart'))),
        h('p', { class: 'small', style: 'margin:-8px 0 14px' }, h('b', {}, `${num(Object.values(o.versions).reduce((a, b) => a + b, 0))} pessoas`), h('span', { class: 'muted' }, ' abriram o app em 30 dias')),
        h(
          'div',
          { class: 'ring-wrap' },
          h('div', { class: 'ring-legend' }, h('div', { style: '--c:#151515' }, 'iPhone', h('b', {}, num(ios))), h('div', { style: '--c:#8b8b89' }, 'Android', h('b', {}, num(android))), Object.entries(o.versions).slice(0, 3).map(([ver, n]) => h('div', { style: '--c:#d4d4d2' }, `Versão ${ver}`, h('b', {}, num(n))))),
          ring([{ value: ios, color: '#151515' }, { value: android, color: '#8b8b89' }], num(ios + android), 'com conta'),
        ),
        h('div', { class: 'row', style: 'margin-top:18px' }, h('button', { class: 'round', style: 'width:40px;height:40px;background:#151515;color:#fff', 'aria-label': 'Ver pessoas e planos', onclick: () => go('pessoas') }, icon('users', 18)), h('button', { class: 'btn', style: 'flex:1', onclick: () => go('pessoas') }, 'Planos e limites', icon('sliders', 16))),
      ),
    ),
    h(
      'div',
      { class: 'grid g3' },
      h(
        'section',
        { class: 'card' },
        h('div', { class: 'card-head' }, h('h2', {}, 'Pendências'), h('span', { title: `${clear} de 4 em dia` }, ring([{ value: clear, color: '#151515' }, { value: 4 - clear, color: 'transparent' }], `${clear}/4`, null, 40))),
        h(
          'ul',
          { class: 'todo' },
          pend.map(([key, text, n]) => h('li', { class: n ? '' : 'done' }, h('button', { onclick: () => go(key) }, h('span', { class: 'box' }, n ? null : icon('check', 14)), h('span', { class: 't' }, text), h('span', { class: 'count' }, num(n))))),
        ),
      ),
      h(
        'section',
        { class: 'card' },
        h('div', { class: 'card-head' }, h('h2', {}, 'IA em 30 dias'), h('span', { class: 'icon' }, icon('ai'))),
        h('div', { class: 'stats' }, h('div', { class: 'stat' }, h('span', { class: 'n' }, num(o.ai_30d.calls)), h('span', { class: 'l' }, 'chamadas')), h('div', { class: 'stat' }, h('span', { class: 'n' }, usd(o.ai_30d.cost_usd)), h('span', { class: 'l' }, 'custo registrado'))),
        h('p', { class: 'muted small', style: 'margin:14px 0' }, 'Fotos de prato registram tokens, não custo. Testes ficam de fora.'),
        h('button', { class: 'btn', onclick: () => go('ia') }, 'Ver por dia', icon('arrow', 16)),
      ),
      h(
        'section',
        { class: 'card' },
        h('div', { class: 'card-head' }, h('h2', {}, 'Site em 30 dias'), h('span', { class: 'icon' }, icon('globe'))),
        h('div', { class: 'stats' }, h('div', { class: 'stat' }, h('span', { class: 'n' }, num(o.site_30d.visits)), h('span', { class: 'l' }, 'visitas')), h('div', { class: 'stat' }, h('span', { class: 'n' }, num(o.site_30d.store)), h('span', { class: 'l' }, 'cliques na loja')), h('div', { class: 'stat' }, h('span', { class: 'n' }, num(o.site_30d.want_test)), h('span', { class: 'l' }, '"quero testar"'))),
        h('div', { class: 'row', style: 'margin-top:14px' }, h('button', { class: 'btn', onclick: () => go('site') }, 'Ver origem das visitas', icon('arrow', 16))),
      ),
    ),
    h('div', { class: 'top', style: 'padding:0' }, h('h2', { style: 'margin-right:auto' }, 'Parceiros'), partnersNote, h('button', { class: 'btn small', onclick: () => go('parceiros') }, 'Ver todos', icon('arrow', 14))),
    partnersRow,
    h('div', { class: 'top', style: 'padding:0' }, h('h2', { style: 'margin-right:auto' }, 'Catálogo'), h('span', { class: 'muted small' }, `${num(o.catalog.edited_30d)} edições pelo painel em 30 dias`)),
    h(
      'div',
      { class: 'grid g4' },
      h('button', { class: 'shortcut', onclick: () => go('alimentos') }, h('div', { class: 'row1' }, h('h2', {}, 'Alimentos'), icon('food')), h('span', { class: 'dot' }, `${num(o.catalog.foods)} ativos`), h('span', { class: 'desc' }, 'Valores por 100 g, medidas caseiras e apelidos da busca.')),
      h('button', { class: 'shortcut', onclick: () => go('exercicios') }, h('div', { class: 'row1' }, h('h2', {}, 'Exercícios'), miniRing(withPhoto)), h('span', { class: 'dot' }, `${num(o.catalog.exercises)} ativos`), h('span', { class: 'desc' }, `${num(o.catalog.no_photo)} ainda sem foto.`)),
      h('button', { class: 'shortcut', onclick: () => go('faltando') }, h('div', { class: 'row1' }, h('h2', {}, 'Não encontrados'), icon('missing')), h('span', { class: 'dot' }, `${num(o.pending.misses)} nomes em 30 dias`), h('span', { class: 'desc' }, 'O que as pessoas procuram e o banco não tem.')),
      h('button', { class: 'add-tile', onclick: () => openNewFood() }, icon('plus'), 'Novo alimento'),
    ),
  );
  if (!isAdmin()) return partnersRow.replaceChildren(h('p', { class: 'muted small' }, 'Só quem administra vê este resumo.'));
  rpc('admin_partners')
    .then((list) => {
      const top = [...list].filter((p) => p.active).sort((a, b) => b.signups - a.signups || b.visits_30d - a.visits_30d).slice(0, 3);
      partnersNote.textContent = list.length ? `${num(list.reduce((a, p) => a + p.signups, 0))} conta(s) e ${num(list.reduce((a, p) => a + (p.ever_paid ?? 0), 0))} assinante(s) vieram por parceiros${list.some((p) => Number(p.balance) > 0) ? ` · ${brl(list.reduce((a, p) => a + Number(p.balance || 0), 0))} de comissão a pagar` : ''}` : 'Crie códigos para nutricionistas, personais e academias';
      partnersRow.replaceChildren(...top.map(partnerCard), h('button', { class: 'add-tile', onclick: () => { partnerOpen = 'novo'; location.hash = '/parceiros'; } }, icon('plus'), 'Novo parceiro'));
    })
    .catch(() => partnersRow.replaceChildren(h('p', { class: 'muted small' }, 'Não deu para carregar os parceiros.')));
}

// ---------- pessoas e planos ----------

const LIMIT_FIELDS = [
  ['meal_ai_daily', 'Análises de foto por dia'],
  ['meal_ai_weekly', 'Análises de foto por semana'],
  ['meal_text_daily', 'Registros por texto por dia'],
  ['groups_owned', 'Grupos que pode criar'],
  ['group_members', 'Pessoas por grupo'],
  ['groups_joined', 'Grupos em que pode entrar'],
];
const PLAN_NAMES = { base: 'Base', plus: 'Plus', pro: 'Pro' };
const SETTING_LABELS = {
  founder_cutoff: 'Fundadores: contas criadas até',
  founder_months: 'Meses de Pro para fundadores',
  referral_days: 'Dias ganhos por indicação',
  referral_max_days: 'Máximo de dias por indicação',
  referral_needed_days: 'Dias de uso para a indicação valer',
  referral_window_days: 'Prazo para cumprir (dias)',
  referral_max_codes: 'Códigos de oferta por pessoa',
};
const CONFIG_LABELS = { coach_enabled: ['Resumo semanal do treinador (IA)', 'Liga ou desliga para todo mundo, na hora.'] };

// ---------- procurar pessoa, ficha da conta e cortesias ----------

let userOpen = null; // id da conta aberta
let userQuery = '';
const GRANT_REASONS = { cortesia: 'Cortesia', referral_invited: 'Indicação (foi indicada)', referral_inviter: 'Indicação (indicou)', partner_invited: 'Código de parceiro' };
const PROVIDERS = { email: 'E-mail e senha', google: 'Google', apple: 'Apple' };
const PLATFORMS = { ios: 'iPhone', android: 'Android', web: 'Web' };
const STORES = { app_store: 'App Store', play_store: 'Google Play', promotional: 'RevenueCat (promocional)' };
const PAY_KINDS = { compra: 'Compra', renovacao: 'Renovação', avulsa: 'Avulsa', reembolso: 'Reembolso' };
const CONSENTS = { alimentacao: 'Alimentação por IA', coach: 'Coach de IA' };
const USER_ERRORS = {
  ja_sem_prazo: 'Essa pessoa já tem uma cortesia sem prazo que cobre esse plano.',
  conta_nao_existe: 'Essa conta não existe mais.',
  cortesia_nao_existe: 'Essa cortesia já acabou ou foi cancelada.',
};
const userErr = (e) => USER_ERRORS[e?.message] ?? errText(e);
const fullDate = (iso) => (iso ? new Date(String(iso).length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString('pt-BR') : '—');
const untilText = (iso) => (new Date(iso).getFullYear() >= 2099 ? 'sem prazo' : `até ${fullDate(iso)}`);
const planTag = (plan) => h('span', { class: `tag${plan === 'base' ? ' grey' : ''}` }, PLAN_NAMES[plan] ?? plan);
const kv = (rows) => h('dl', { class: 'kv' }, rows.filter(Boolean).map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));
function openUser(id) {
  userOpen = id;
  renderShell();
  window.scrollTo(0, 0);
}

function userSearchCard() {
  const { input, el } = searchBox('E-mail ou usuário');
  input.value = userQuery;
  input.autocomplete = 'off';
  const out = h('div', { 'aria-live': 'polite' });
  let seq = 0;
  let timer;
  const run = async () => {
    const q = (userQuery = input.value.trim());
    const mine = ++seq;
    if (q.replace(/^@/, '').length < 2) return out.replaceChildren();
    try {
      const rows = await rpc('admin_user_search', { p_q: q });
      if (mine !== seq) return;
      if (!rows.length) return out.replaceChildren(h('p', { class: 'muted small', style: 'margin-top:14px' }, 'Nenhuma conta encontrada. Quem entrou com a Apple escondendo o e-mail aparece com um endereço @privaterelay.appleid.com; tente pelo usuário.'));
      out.replaceChildren(
        h('ul', { class: 'list flat' }, rows.map((r) => h('li', {}, h('button', { onclick: () => openUser(r.id) }, h('b', {}, r.username ? `@${r.username}` : r.email), planTag(r.plan), h('span', { class: 'sub' }, [r.username ? r.email : 'sem usuário', `conta de ${fullDate(r.created_at)}`, r.last_seen ? `usou em ${fullDate(r.last_seen)}` : 'sem uso registrado'].join(' · ')))))),
        rows.length === 30 ? h('p', { class: 'muted small' }, 'Mostrando 30. Digite mais para afinar a busca.') : '',
      );
    } catch (e) {
      if (mine === seq) out.replaceChildren(h('div', { class: 'msg error' }, userErr(e)));
    }
  };
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(run, 350);
  });
  if (userQuery) run();
  return h('section', { class: 'card' }, h('div', { class: 'card-head' }, h('h2', {}, 'Procurar pessoa')), h('p', { class: 'muted small', style: 'margin:-6px 0 12px' }, 'Abra a ficha para ver a conta ou dar Plus ou Pro de cortesia.'), el, out);
}

function courtesyCard() {
  const box = h('div', {}, h('p', { class: 'muted small' }, 'Carregando…'));
  rpc('admin_courtesies')
    .then((list) =>
      box.replaceChildren(
        list.length
          ? h('ul', { class: 'list flat' }, list.map((g) => h('li', {}, h('button', { onclick: () => openUser(g.user_id) }, h('b', {}, g.username ? `@${g.username}` : g.email), planTag(g.plan), h('span', { class: 'sub' }, [new Date(g.starts_at) > new Date() ? `começa em ${fullDate(g.starts_at)}` : null, untilText(g.ends_at), g.note].filter(Boolean).join(' · '))))))
          : h('p', { class: 'muted small' }, 'Ninguém com cortesia agora.'),
      ),
    )
    .catch((e) => box.replaceChildren(h('div', { class: 'msg error' }, userErr(e))));
  return h('section', { class: 'card' }, h('div', { class: 'card-head' }, h('h2', {}, 'Cortesias ativas')), box);
}

function grantCard(u, name) {
  let plan = 'plus';
  let months = 1;
  const note = h('input', { type: 'text', maxlength: '200', placeholder: 'Ex.: beta tester, imprensa', autocomplete: 'off' });
  const box = msgBox();
  const planSeg = h('div');
  const timeSeg = h('div');
  const draw = () => {
    planSeg.replaceChildren(seg([['plus', 'Plus'], ['pro', 'Pro']], plan, (v) => { plan = v; draw(); }, 'Plano'));
    timeSeg.replaceChildren(seg([[1, '1 mês'], [3, '3 meses'], [6, '6 meses'], [12, '1 ano'], [null, 'Sem prazo']], months, (v) => { months = v; draw(); }, 'Duração'));
  };
  draw();
  const btn = h('button', { class: 'btn dark' }, 'Dar cortesia');
  btn.addEventListener('click', async () => {
    const time = months === null ? 'sem prazo' : months === 12 ? 'por 1 ano' : months === 1 ? 'por 1 mês' : `por ${months} meses`;
    if (!confirm(`Dar ${PLAN_NAMES[plan]} ${time} para ${name} (${u.account.email})?`)) return;
    btn.disabled = true;
    try {
      await rpc('admin_grant_plan', { p_user: u.id, p_plan: plan, p_months: months, p_note: note.value });
      toast('Cortesia liberada');
      renderShell();
    } catch (e) {
      say(box, userErr(e));
      btn.disabled = false;
    }
  });
  return h(
    'section',
    { class: 'card' },
    h('div', { class: 'card-head' }, h('h2', {}, 'Dar Plus ou Pro')),
    u.subscription?.active ? h('div', { class: 'msg error', style: 'margin:0 0 14px' }, `Essa pessoa paga ${PLAN_NAMES[u.subscription.plan]} pela loja. A cortesia não cancela nem pausa essa cobrança.`) : null,
    h('div', { class: 'grant-form' }, h('div', {}, h('span', { class: 'flabel' }, 'Plano'), planSeg), h('div', {}, h('span', { class: 'flabel' }, 'Duração'), timeSeg), h('label', {}, 'Motivo (só você vê)', note)),
    h('p', { class: 'muted small', style: 'margin-top:12px' }, 'Se a pessoa já tem esse plano de graça, o tempo novo começa quando o atual acabar. Aparece no app quando ele atualizar o plano. Não conta como receita nem gera comissão.'),
    box,
    h('div', { class: 'actions' }, btn),
  );
}

async function viewUser(body, id) {
  const back = h('button', { class: 'btn small', onclick: () => { userOpen = null; renderShell(); } }, 'Voltar para a busca');
  let u;
  try {
    u = await rpc('admin_user', { p_id: id });
  } catch (e) {
    return body.replaceChildren(h('div', {}, back), empty('Não deu para abrir a conta', userErr(e)));
  }
  const a = u.account;
  const name = a.username ? `@${a.username}` : a.email;
  const now = new Date();
  const sub = u.subscription;
  const founder = u.founder_until && new Date(u.founder_until) > now ? u.founder_until : null;
  const activeGrant = u.grants.find((g) => g.plan === u.plan && new Date(g.starts_at) <= now && new Date(g.ends_at) > now);
  const source = sub?.active && sub.plan === u.plan
    ? `Assinatura na ${STORES[sub.store] ?? sub.store ?? 'loja'}${sub.expires_at ? `, ${untilText(sub.expires_at)}` : ''}`
    : u.plan === 'plus' && founder ? `Fundador, ${untilText(founder)}`
    : activeGrant ? `${GRANT_REASONS[activeGrant.reason] ?? activeGrant.reason}, ${untilText(activeGrant.ends_at)}`
    : 'Grátis';
  const copy = (label, text) => h('button', { class: 'btn small', onclick: () => navigator.clipboard.writeText(text).then(() => toast('Copiado'), () => toast('Não deu para copiar', true)) }, label);
  const limit = (used, max) => (max == null ? `${num(used)} (sem limite)` : `${num(used)} de ${num(max)}`);
  const l = u.usage.limits ?? {};
  const grantRow = (g) => {
    const live = new Date(g.ends_at) > now;
    const state = g.revoked_at ? `cancelada em ${fullDate(g.revoked_at)}` : !live ? `acabou em ${fullDate(g.ends_at)}` : new Date(g.starts_at) > now ? `de ${fullDate(g.starts_at)}, ${untilText(g.ends_at)}` : untilText(g.ends_at);
    const cancel = live && g.reason === 'cortesia' ? h('button', { class: 'btn small danger' }, 'Cancelar') : null;
    cancel?.addEventListener('click', async () => {
      if (!confirm(`Cancelar o ${PLAN_NAMES[g.plan]} de cortesia de ${name}? Vale na hora.`)) return;
      cancel.disabled = true;
      try {
        await rpc('admin_revoke_grant', { p_id: g.id });
        toast('Cortesia cancelada');
        renderShell();
      } catch (e) {
        toast(userErr(e), true);
        cancel.disabled = false;
      }
    });
    return h('tr', {}, h('td', {}, planTag(g.plan)), h('td', {}, GRANT_REASONS[g.reason] ?? g.reason, g.note || g.by ? h('div', { class: 'muted small' }, [g.note, g.by ? `por ${g.by}` : null].filter(Boolean).join(' · ')) : null), h('td', {}, state), h('td', { class: 'num' }, cancel));
  };
  body.replaceChildren(
    h('div', {}, back),
    h(
      'div',
      { class: 'grid g2-1' },
      h(
        'section',
        { class: 'card dark-card' },
        h('div', { class: 'card-head' }, h('h2', { class: 'uname' }, name), a.admin ? h('span', { class: 'tag grey' }, 'admin') : null, a.banned ? h('span', { class: 'tag bad' }, 'bloqueada') : null),
        h('div', { class: 'code-big' }, PLAN_NAMES[u.plan] ?? u.plan),
        h('p', { class: 'muted', style: 'margin-top:6px' }, source),
        h('div', { class: 'bar-line' }),
        h('div', { class: 'tiles' }, h('div', { class: 'tile' }, h('span', { class: 'n' }, num(u.app.days_30)), h('span', { class: 'l' }, 'dias de uso em 30')), h('div', { class: 'tile' }, h('span', { class: 'n' }, num(u.app.days_total)), h('span', { class: 'l' }, 'dias no total')), h('div', { class: 'tile' }, h('span', { class: 'n' }, u.app.last_day ? dayLabel(u.app.last_day) : '—'), h('span', { class: 'l' }, 'último uso'))),
      ),
      h(
        'section',
        { class: 'card' },
        h('div', { class: 'card-head' }, h('h2', {}, 'Conta')),
        kv([
          ['E-mail', h('span', { class: 'break' }, a.email ?? '—')],
          ['E-mail confirmado', a.confirmed ? 'Sim' : 'Não'],
          ['Entra com', a.providers.map((p) => PROVIDERS[p] ?? p).join(', ') || '—'],
          ['Criada em', fullDate(a.created_at)],
          ['Último login', when(a.last_sign_in_at) || '—'],
          u.partner && ['Veio pelo parceiro', u.partner],
          u.invited > 0 && ['Pessoas que indicou', num(u.invited)],
        ]),
        h('div', { class: 'row', style: 'margin-top:16px;gap:8px' }, copy('Copiar e-mail', a.email ?? ''), copy('Copiar ID', u.id)),
      ),
    ),
    h(
      'div',
      { class: 'grid g2-1' },
      grantCard(u, name),
      h(
        'section',
        { class: 'card' },
        h('div', { class: 'card-head' }, h('h2', {}, 'App e uso')),
        kv([
          ['Aparelho', PLATFORMS[u.app.last?.platform ?? u.app.platform] ?? '—'],
          ['Versão', u.app.last?.version ?? '—'],
          ['Notificações', u.app.push ? 'Ligadas' : 'Sem aparelho registrado'],
          ['Última sincronização', when(u.app.synced_at) || 'Nunca'],
          ['Itens sincronizados', num(u.app.records)],
          ['Fotos com IA hoje', limit(u.usage.photo_today, l.meal_ai_daily)],
          ['Fotos com IA em 7 dias', limit(u.usage.photo_week, l.meal_ai_weekly)],
          ['Registros por texto hoje', limit(u.usage.text_today, l.meal_text_daily)],
          ...u.consents.map((c) => [CONSENTS[c.kind] ?? c.kind, `${c.granted ? 'Autorizou' : 'Retirou'} em ${fullDate(c.created_at)}`]),
        ]),
        h('h3', {}, 'Parte social'),
        u.social.profile ? kv([['Amigos', num(u.social.friends)], ['Grupos', num(u.social.groups)], ['Denúncias recebidas', num(u.social.reports)]]) : h('p', { class: 'muted small' }, 'Não usa a parte social.'),
      ),
    ),
    h(
      'div',
      { class: 'grid g2' },
      h('section', { class: 'card' }, h('div', { class: 'card-head' }, h('h2', {}, 'Planos ganhos')), u.grants.length ? h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Plano'), h('th', {}, 'Origem'), h('th', {}, 'Validade'), h('th', {}, ''))), h('tbody', {}, u.grants.map(grantRow)))) : h('p', { class: 'muted small' }, 'Nenhum plano ganho até hoje.')),
      h('section', { class: 'card' }, h('div', { class: 'card-head' }, h('h2', {}, 'Pagamentos')), u.payments.length ? h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Data'), h('th', {}, 'Tipo'), h('th', {}, 'Plano'), h('th', { class: 'num' }, 'Valor'))), h('tbody', {}, u.payments.map((p) => h('tr', {}, h('td', {}, fullDate(p.paid_at)), h('td', {}, PAY_KINDS[p.kind] ?? p.kind, p.sandbox ? h('span', { class: 'tag grey' }, 'teste') : null), h('td', {}, PLAN_NAMES[p.plan] ?? '—'), h('td', { class: 'num' }, new Intl.NumberFormat('pt-BR', { style: 'currency', currency: p.currency || 'BRL' }).format(Number(p.amount)))))))) : h('p', { class: 'muted small' }, 'Nenhum pagamento registrado. O registro começou em dezembro de 2026.')),
    ),
    h(
      'div',
      { class: 'grid g2' },
      h('section', { class: 'card' }, h('div', { class: 'card-head' }, h('h2', {}, 'Erros recentes')), u.errors.length ? h('ul', { class: 'plain' }, u.errors.map((e) => h('li', {}, h('div', { class: 'msgtext' }, e.message, e.fatal ? h('span', { class: 'tag bad' }, 'fechou o app') : null), h('div', { class: 'muted small' }, [when(e.created_at), e.app_version, e.device, e.screen].filter(Boolean).join(' · '))))) : h('p', { class: 'muted small' }, 'Nenhum erro registrado.')),
      h('section', { class: 'card' }, h('div', { class: 'card-head' }, h('h2', {}, 'Mensagens enviadas')), u.feedback.length ? h('ul', { class: 'plain' }, u.feedback.map((f) => h('li', {}, h('div', { class: 'msgtext' }, f.message), h('div', { class: 'muted small' }, [when(f.created_at), f.app_version].filter(Boolean).join(' · '))))) : h('p', { class: 'muted small' }, 'Nenhuma mensagem pelo app.')),
    ),
    h('p', { class: 'muted small' }, 'Peso, medidas, refeições, treinos e medicação não aparecem aqui.'),
  );
}

async function viewPeople(body, o) {
  if (userOpen) return viewUser(body, userOpen);
  const st = await rpc('admin_settings');
  const totalVersions = Object.values(o.versions).reduce((a, b) => a + b, 0);

  // limites por plano
  const inputs = {};
  const limitTable = h(
    'table',
    {},
    h('thead', {}, h('tr', {}, h('th', {}, 'Limite'), st.limits.map((l) => h('th', { class: 'num' }, PLAN_NAMES[l.plan] ?? l.plan)))),
    h(
      'tbody',
      {},
      LIMIT_FIELDS.map(([key, label]) =>
        h(
          'tr',
          {},
          h('td', {}, label),
          st.limits.map((l) => {
            const input = h('input', { type: 'number', min: '0', max: '1000', step: '1', value: l[key] ?? '', placeholder: 'sem limite', 'aria-label': `${label} no plano ${PLAN_NAMES[l.plan]}` });
            (inputs[l.plan] ??= {})[key] = [input, l[key]];
            return h('td', { class: 'num' }, input);
          }),
        ),
      ),
      h(
        'tr',
        {},
        h('td', {}, 'Modo treinador nos grupos'),
        st.limits.map((l) => {
          const input = h('input', { type: 'checkbox', checked: l.coach_mode, 'aria-label': `Modo treinador no plano ${PLAN_NAMES[l.plan]}` });
          inputs[l.plan].coach_mode = [input, l.coach_mode];
          return h('td', { class: 'num' }, input);
        }),
      ),
    ),
  );
  const limitBox = msgBox();
  const saveLimits = h('button', { class: 'btn dark' }, 'Salvar limites');
  saveLimits.addEventListener('click', async () => {
    const changes = {};
    for (const [plan, fields] of Object.entries(inputs)) {
      for (const [key, [input, old]] of Object.entries(fields)) {
        const val = key === 'coach_mode' ? input.checked : input.value.trim() === '' ? null : Number(input.value);
        if (val !== old) (changes[plan] ??= {})[key] = val;
      }
    }
    if (!Object.keys(changes).length) return say(limitBox, 'Nada mudou.', 'ok');
    const lines = Object.entries(changes).map(([p, c]) => `${PLAN_NAMES[p]}: ${Object.entries(c).map(([k, v]) => `${k} = ${v ?? 'sem limite'}`).join(', ')}`);
    if (!confirm(`Isso vale para todo mundo, na hora:\n\n${lines.join('\n')}\n\nSalvar?`)) return;
    saveLimits.disabled = true;
    try {
      for (const [plan, values] of Object.entries(changes)) await rpc('admin_update_plan_limits', { p_plan: plan, p_values: values });
      toast('Limites salvos');
      renderShell();
    } catch (e) {
      say(limitBox, errText(e));
      saveLimits.disabled = false;
    }
  });

  const configRows = Object.entries(st.config).map(([key, value]) => {
    const [label, hint] = CONFIG_LABELS[key] ?? [key, ''];
    if (typeof value !== 'boolean') return h('div', { class: 'switch' }, h('div', {}, h('b', {}, label), h('p', { class: 'muted small' }, JSON.stringify(value))));
    const input = h('input', { type: 'checkbox', role: 'switch', checked: value, 'aria-label': label });
    input.addEventListener('change', async () => {
      const on = input.checked;
      if (!confirm(`${on ? 'Ligar' : 'Desligar'} "${label}" para todo mundo agora?`)) {
        input.checked = !on;
        return;
      }
      try {
        await rpc('admin_set_config', { p_key: key, p_value: on });
        toast(on ? 'Ligado' : 'Desligado');
      } catch (e) {
        input.checked = !on;
        toast(errText(e), true);
      }
    });
    return h('label', { class: 'switch' }, h('div', {}, h('b', {}, label), hint ? h('p', { class: 'muted small' }, hint) : null), input);
  });

  body.replaceChildren(
    h('div', { class: 'grid g2-1' }, userSearchCard(), courtesyCard()),
    h(
      'div',
      { class: 'grid g3' },
      h(
        'section',
        { class: 'card dark-card' },
        h('div', { class: 'card-head' }, h('h2', {}, 'Contas')),
        h('div', { class: 'big' }, h('div', {}, h('span', { class: 'n' }, num(o.users_total)), h('span', { class: 'l' }, 'no total')), h('span', { class: 'sep' }), h('div', {}, h('span', { class: 'n' }, num(o.users_new_30d)), h('span', { class: 'l' }, 'novas em 30 dias'))),
        h('div', { class: 'bar-line' }),
        h('div', { class: 'tiles' }, h('div', { class: 'tile' }, h('span', { class: 'n' }, num(o.active_today)), h('span', { class: 'l' }, 'ativas hoje')), h('div', { class: 'tile' }, h('span', { class: 'n' }, num(o.active_7d)), h('span', { class: 'l' }, '7 dias')), h('div', { class: 'tile' }, h('span', { class: 'n' }, num(o.active_30d)), h('span', { class: 'l' }, '30 dias'))),
      ),
      h('section', { class: 'card' }, h('div', { class: 'card-head' }, h('h2', {}, 'Versões em uso'), h('span', { class: 'muted small' }, '30 dias')), hbars(Object.entries(o.versions).sort((a, b) => b[1] - a[1]), totalVersions)),
      h(
        'section',
        { class: 'card' },
        h('div', { class: 'card-head' }, h('h2', {}, 'O que fizeram'), h('span', { class: 'muted small' }, '7 dias')),
        hbars(Object.entries(o.events_7d).map(([k, v]) => [{ abriu: 'Abriram o app', treino: 'Treinos salvos', refeicao: 'Refeições salvas' }[k] ?? k, v]).sort((a, b) => b[1] - a[1])),
        h('h3', {}, 'Parte social'),
        h('dl', { class: 'kv' }, h('dt', {}, 'Perfis sociais'), h('dd', {}, num(o.social.profiles)), h('dt', {}, 'Grupos'), h('dd', {}, num(o.social.groups)), h('dt', {}, 'Eventos no feed (7 dias)'), h('dd', {}, num(o.social.feed_7d))),
      ),
    ),
    h(
      'div',
      { class: 'grid g2-1' },
      h('section', { class: 'card' }, h('div', { class: 'card-head' }, h('h2', {}, 'Limites por plano'), h('span', { class: 'icon' }, icon('sliders'))), h('p', { class: 'muted small', style: 'margin:-6px 0 10px' }, 'Vazio = sem limite. Vale para todo mundo assim que salvar.'), h('div', { class: 'table-wrap' }, limitTable), limitBox, h('div', { class: 'actions' }, saveLimits)),
      h(
        'div',
        { class: 'grid' },
        h('section', { class: 'card' }, h('div', { class: 'card-head' }, h('h2', {}, 'Configurações do app')), configRows.length ? configRows : h('p', { class: 'muted small' }, 'Nenhuma configuração.')),
        h(
          'section',
          { class: 'card' },
          h('div', { class: 'card-head' }, h('h2', {}, 'Assinaturas e regras')),
          h('dl', { class: 'kv' }, Object.entries(st.plans).map(([p, n]) => [h('dt', {}, `Assinantes ${PLAN_NAMES[p] ?? p}`), h('dd', {}, num(n))]), Object.entries(st.grants).map(([p, n]) => [h('dt', {}, `Ganhos: ${p}`), h('dd', {}, num(n))])),
          !Object.keys(st.plans).length && !Object.keys(st.grants).length ? h('p', { class: 'muted small' }, 'Nenhuma assinatura ou plano ganho ativo.') : null,
          h('h3', {}, 'Fundadores e indicações'),
          h('dl', { class: 'kv' }, Object.entries(SETTING_LABELS).map(([k, label]) => [h('dt', {}, label), h('dd', {}, k === 'founder_cutoff' ? new Date(st.settings?.[k]).toLocaleDateString('pt-BR') : num(st.settings?.[k]))])),
        ),
      ),
    ),
  );
}

// ---------- IA ----------

let aiDays = 30;
async function viewAI(body) {
  const d = await rpc('admin_ai', { p_days: aiDays });
  const days = d.series.map((x) => x.d);
  const sum = (k) => d.series.reduce((a, x) => a + Number(x[k]), 0);
  const kindName = { prato: 'Foto do prato', texto: 'Registro por texto', coach: 'Resumo do treinador', avatar: 'Checagem de foto de perfil' };
  body.replaceChildren(
    h('div', { class: 'row' }, seg([[7, '7 dias'], [30, '30 dias'], [90, '90 dias']], aiDays, (v) => { aiDays = v; renderShell(); }, 'Período')),
    h(
      'div',
      { class: 'grid g4' },
      [['prato', 'fotos de prato'], ['texto', 'registros por texto'], ['coach', 'resumos do treinador']].map(([k, l]) => h('section', { class: 'card' }, h('div', { class: 'stat' }, h('span', { class: 'n' }, num(sum(k))), h('span', { class: 'l' }, l)))),
      h('section', { class: 'card dark-card' }, h('div', { class: 'stat' }, h('span', { class: 'n' }, usd(sum('cost'))), h('span', { class: 'l', style: 'color:#b5b5b3' }, 'custo registrado'))),
    ),
    h(
      'section',
      { class: 'card' },
      h('div', { class: 'card-head' }, h('h2', {}, 'Chamadas por dia')),
      h('div', { class: 'legend' }, h('span', { style: '--c:#151515' }, 'Foto do prato'), h('span', { style: '--c:#8b8b89' }, 'Registro por texto'), h('span', { style: '--c:#cfcfcd' }, 'Treinador')),
      barChart({
        days,
        label: `Chamadas de IA por dia nos últimos ${aiDays} dias`,
        stacks: [
          { name: 'Foto do prato', color: '#151515', values: d.series.map((x) => x.prato) },
          { name: 'Registro por texto', color: '#8b8b89', values: d.series.map((x) => x.texto) },
          { name: 'Treinador', color: '#cfcfcd', values: d.series.map((x) => x.coach) },
        ],
      }),
    ),
    h(
      'section',
      { class: 'card' },
      h('div', { class: 'card-head' }, h('h2', {}, 'Por modelo'), d.heavy_users ? h('span', { class: 'tag' }, `${d.heavy_users} pessoa(s) com 20+ fotos no período`) : null),
      d.by_model.length
        ? h(
            'div',
            { class: 'table-wrap' },
            h(
              'table',
              {},
              h('thead', {}, h('tr', {}, h('th', {}, 'Uso'), h('th', {}, 'Modelo'), h('th', { class: 'num' }, 'Chamadas'), h('th', { class: 'num' }, 'Tokens entrada'), h('th', { class: 'num' }, 'Saída'), h('th', { class: 'num' }, 'Lidos do cache'), h('th', { class: 'num' }, 'Custo'))),
              h(
                'tbody',
                {},
                d.by_model.map((r) =>
                  h('tr', {}, h('td', {}, kindName[r.kind] ?? r.kind, r.test ? h('span', { class: 'tag grey' }, 'teste') : null), h('td', { class: 'small' }, r.model ?? '—'), h('td', { class: 'num' }, num(r.calls)), h('td', { class: 'num' }, num(r.input)), h('td', { class: 'num' }, num(r.output)), h('td', { class: 'num' }, num(r.cache_read)), h('td', { class: 'num' }, r.cost === null ? '—' : usd(r.cost))),
                ),
              ),
            ),
          )
        : empty('Nenhuma chamada no período'),
    ),
  );
}

// ---------- feedback ----------

let fbFilter = 'open';
async function resolveToggle(kind, ref, on) {
  try {
    await rpc('admin_resolve', { p_kind: kind, p_ref: ref, p_on: on });
    cache.overview = null;
    toast(on ? 'Marcado como resolvido' : 'Reaberto');
    renderShell();
  } catch (e) {
    toast(errText(e), true);
  }
}
const resolveBtn = (kind, ref, resolved) => !isAdmin() ? null : h('button', { class: `btn small${resolved ? '' : ' dark'}`, onclick: () => resolveToggle(kind, ref, !resolved) }, resolved ? 'Reabrir' : icon('check', 16), resolved ? null : 'Resolvido');

async function viewFeedback(body) {
  const rows = await rpc('admin_feedback', { p_limit: 300 });
  const list = rows.filter((r) => fbFilter === 'all' || !r.resolved_at);
  const kindName = { bug: 'Problema', ideia: 'Ideia', sugestao: 'Sugestão', elogio: 'Elogio', outro: 'Outro' };
  body.replaceChildren(
    h('div', { class: 'row' }, seg([['open', `Abertos (${rows.filter((r) => !r.resolved_at).length})`], ['all', `Todos (${rows.length})`]], fbFilter, (v) => { fbFilter = v; renderShell(); }, 'Filtro')),
    list.length
      ? h(
          'div',
          { class: 'items' },
          list.map((r) => {
            const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.contact ?? '');
            return h(
              'article',
              { class: `item${r.resolved_at ? ' resolved' : ''}` },
              h('div', { class: 'head' }, h('span', { class: 'tag' }, kindName[r.kind] ?? r.kind ?? 'Feedback'), h('span', { class: 'muted small' }, when(r.created_at)), r.resolved_at ? h('span', { class: 'tag grey' }, 'resolvido') : null),
              h('p', { class: 'msgtext' }, r.message),
              h('div', { class: 'meta' }, r.contact ? h('span', {}, 'Contato: ', isEmail ? h('a', { href: `mailto:${r.contact}` }, r.contact) : r.contact) : h('span', {}, 'Sem contato'), r.app_version ? h('span', {}, `Versão ${r.app_version}`) : null, r.device ? h('span', {}, r.device) : null, r.screen ? h('span', {}, `Tela ${r.screen}`) : null),
              h(
                'div',
                { class: 'acts' },
                r.screenshot_path && isAdmin()
                  ? h('button', {
                      class: 'btn small',
                      onclick: async () => {
                        const { data, error } = await sb.storage.from('feedback').createSignedUrl(r.screenshot_path, 300);
                        if (error) return toast(errText(error), true);
                        window.open(data.signedUrl, '_blank', 'noopener');
                      },
                    }, icon('image', 16), 'Ver captura')
                  : null,
                resolveBtn('feedback', r.id, !!r.resolved_at),
              ),
            );
          }),
        )
      : h('section', { class: 'card' }, empty(fbFilter === 'open' ? 'Nada em aberto' : 'Nenhum feedback ainda', 'O que as pessoas mandarem pela tela "Enviar feedback" do app aparece aqui.')),
  );
}

// ---------- erros ----------

let errDays = 30;
let errFilter = 'open';
async function viewErrors(body) {
  const rows = await rpc('admin_errors', { p_days: errDays });
  const list = rows.filter((r) => errFilter === 'all' || !r.resolved_at);
  body.replaceChildren(
    h(
      'div',
      { class: 'row' },
      seg([[7, '7 dias'], [30, '30 dias'], [90, '90 dias']], errDays, (v) => { errDays = v; renderShell(); }, 'Período'),
      seg([['open', 'Abertos'], ['all', 'Todos']], errFilter, (v) => { errFilter = v; renderShell(); }, 'Filtro'),
    ),
    list.length
      ? h(
          'div',
          { class: 'items' },
          list.map((r) =>
            h(
              'article',
              { class: `item${r.resolved_at ? ' resolved' : ''}` },
              h('div', { class: 'head' }, r.fatal ? h('span', { class: 'tag bad' }, 'fechou o app') : h('span', { class: 'tag' }, 'erro'), h('b', {}, `${num(r.n)}×`), h('span', { class: 'muted small' }, `${num(r.users)} pessoa(s) · última vez ${when(r.last)}`), r.resolved_at ? h('span', { class: 'tag grey' }, 'resolvido') : null),
              h('p', { class: 'msgtext', style: 'font-size:14px' }, r.message.split('\n')[0]),
              h('div', { class: 'meta' }, r.versions?.length ? h('span', {}, `Versões ${r.versions.join(', ')}`) : null, r.screens?.length ? h('span', {}, `Telas ${r.screens.join(', ')}`) : null, r.device ? h('span', {}, r.device) : null, h('span', {}, `Primeira vez ${when(r.first)}`)),
              h('details', {}, h('summary', {}, 'Mensagem completa e pilha'), h('pre', {}, `${r.message}\n\n${r.stack ?? ''}`)),
              h('div', { class: 'acts' }, resolveBtn('erro', r.ref, !!r.resolved_at)),
            ),
          ),
        )
      : h('section', { class: 'card' }, empty('Nenhum erro em aberto', `Nada registrado nos últimos ${errDays} dias${errFilter === 'open' ? ' que ainda esteja aberto' : ''}.`)),
  );
}

// ---------- denúncias ----------

async function viewReports(body) {
  const d = await rpc('admin_reports');
  const social = d.social.map((r) =>
    h(
      'article',
      { class: `item${r.resolved_at ? ' resolved' : ''}` },
      h('div', { class: 'head' }, h('span', { class: 'tag' }, r.about_post ? 'post no feed' : 'perfil'), h('b', {}, `@${r.reported ?? 'conta apagada'}`), h('span', { class: 'muted small' }, `denunciado por @${r.reporter ?? '?'} · ${when(r.created_at)}`), r.reported_total > 1 ? h('span', { class: 'tag bad' }, `${r.reported_total} denúncias`) : null),
      h('p', {}, h('b', {}, 'Motivo: '), r.reason ?? '—'),
      r.details ? h('p', { class: 'msgtext muted' }, r.details) : null,
      h('div', { class: 'acts' }, resolveBtn('denuncia', r.id, !!r.resolved_at)),
    ),
  );
  const coach = d.coach.map((r) =>
    h(
      'article',
      { class: `item${r.resolved_at ? ' resolved' : ''}` },
      h('div', { class: 'head' }, h('span', { class: 'tag' }, 'resumo do treinador'), h('span', { class: 'muted small' }, `semana de ${new Date(`${r.week_start}T12:00:00`).toLocaleDateString('pt-BR')} · ${when(r.created_at)}`)),
      h('p', {}, h('b', {}, 'Motivo: '), r.reason ?? '—'),
      r.details ? h('p', { class: 'msgtext muted' }, r.details) : null,
      h('div', { class: 'acts' }, resolveBtn('denuncia_coach', String(r.id), !!r.resolved_at)),
    ),
  );
  body.replaceChildren(
    h('section', {}, h('h2', { style: 'margin:0 0 12px' }, 'Parte social'), social.length ? h('div', { class: 'items' }, social) : h('div', { class: 'card' }, empty('Nenhuma denúncia', 'Quando alguém denunciar um perfil ou post, aparece aqui.'))),
    h('section', {}, h('h2', { style: 'margin:0 0 12px' }, 'Resumos do treinador'), coach.length ? h('div', { class: 'items' }, coach) : h('div', { class: 'card' }, empty('Nenhuma denúncia de resumo'))),
  );
}

// ---------- uso do app (1.5) ----------
// Só ações, sem nenhum valor de saúde. Menores de 18 e quem desligou "Estatísticas de uso" não entram.

const STEP_NAMES = { conta: 'Conta', nome: 'Nome', corpo: 'Idade e corpo', ciclo: 'Ciclo', saude50: 'Saúde 50+', rotina: 'Rotina', objetivo: 'Objetivo', caminho: 'Caminho', dados: 'Dados', tema: 'Tema', plano: 'Plano', convite: 'Convite' };
const EVENT_NAMES = {
  app_aberto: 'Abriu o app', cadastro_concluido: 'Terminou o cadastro', primeiro_registro: 'Fez o primeiro registro', treino_concluido: 'Concluiu um treino',
  refeicao_registrada: 'Registrou uma refeição', ia_consentimento: 'Respondeu a tela de IA', ia_limite_atingido: 'Chegou ao limite da IA', social_acao: 'Usou o Social',
  paywall_visto: 'Viu a tela de planos', assinatura_iniciada: 'Assinou', assinatura_cancelada: 'Cancelou a assinatura', codigo_parceiro_usado: 'Usou código de parceiro',
  coach_resumo_aberto: 'Abriu um resumo do Coach', missao_concluida: 'Cumpriu missão da 1ª semana', cartao_compartilhado: 'Compartilhou ou salvou o cartão', convite_enviado: 'Enviou um convite',
  dupla_criada: 'Começou desafio em dupla', dupla_concluida: 'Terminou desafio em dupla', meta_semana_aceita: 'Escolheu meta da semana',
};
const VALUE_NAMES = {
  refeicao: 'refeição', agua: 'água', proteina: 'proteína', alimentacao: 'alimentação', agora_nao: 'agora não', no_dia: 'no dia', entrar_grupo: 'entrou em grupo', criar_desafio: 'criou desafio',
  cutucar: 'cutucou', rotina: 'rotina própria', historico: 'histórico', evolucao: 'evolução', sequencia: 'sequência', ia: 'IA', anuncio: 'anúncio', true: 'com conta', false: 'sem conta',
};

let usageDays = 30;
async function viewUsage(body) {
  const d = await rpc('admin_usage', { p_days: usageDays });
  const people = (e) => d.events[e]?.people ?? 0;
  const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '—');
  const props = (event, key) => d.props.filter((p) => p.event === event && (!key || p.key === key)).map((p) => [VALUE_NAMES[p.value] ?? p.value, p.n]);
  const r = d.retention;
  const stat = (n, l, dark) => h('section', { class: `card${dark ? ' dark-card' : ''}` }, h('div', { class: 'stat' }, h('span', { class: 'n' }, n), h('span', { class: 'l', style: dark ? 'color:#b5b5b3' : null }, l)));
  const bars = (title, entries, note) => h('section', { class: 'card' }, h('div', { class: 'card-head' }, h('h2', {}, title)), note ? h('p', { class: 'muted small', style: 'margin:-6px 0 12px' }, note) : null, hbars(entries));
  body.replaceChildren(
    h('div', { class: 'row' }, seg([[7, '7 dias'], [30, '30 dias'], [90, '90 dias']], usageDays, (v) => { usageDays = v; renderShell(); }, 'Período')),
    h('p', { class: 'muted small' }, 'Conta só maiores de 18 com "Estatísticas de uso" ligado, a partir da versão 1.5 do app.'),
    h('div', { class: 'grid g4' },
      stat(num(d.people), 'pessoas no período', true),
      stat(num(people('primeiro_registro')), 'fizeram o primeiro registro'),
      stat(pct(r.d7, r.d7_base), `voltaram no 7º dia (${num(r.d7)} de ${num(r.d7_base)})`),
      stat(pct(r.d30, r.d30_base), `voltaram no 30º dia (${num(r.d30)} de ${num(r.d30_base)})`)),
    h('div', { class: 'grid g2' },
      bars('Passos do cadastro', [...d.steps.map((x) => [STEP_NAMES[x.nome] ?? x.nome, x.people]), ['Terminou', people('cadastro_concluido')]], 'Quantas pessoas concluíram cada passo. Ciclo e Saúde 50+ só aparecem para parte das pessoas.'),
      bars('O que as pessoas fizeram', Object.entries(d.events).filter(([e]) => e !== 'cadastro_passo').map(([e, x]) => [EVENT_NAMES[e] ?? e, x.people]).sort((a, b) => b[1] - a[1]), 'Pessoas diferentes em cada ação.')),
    h('div', { class: 'grid g2' },
      bars('De onde abriram a tela de planos', props('paywall_visto', 'origem'), `${num(people('paywall_visto'))} viram, ${num(people('assinatura_iniciada'))} assinaram.`),
      bars('Primeiro registro', props('primeiro_registro', 'tipo'))),
    h('div', { class: 'grid g2' },
      bars('Como registram a comida', props('refeicao_registrada', 'modo')),
      bars('De onde vem o treino', props('treino_concluido', 'origem'))),
    h('div', { class: 'grid g2' },
      bars('Missões da primeira semana', props('missao_concluida', 'dia').sort((a, b) => a[0] - b[0]).map(([k, n]) => [`Dia ${k}`, n])),
      bars('Metas da semana escolhidas', props('meta_semana_aceita', 'tipo'))),
  );
}

// ---------- site ----------

let siteDays = 30;
async function viewSite(body) {
  const d = await rpc('admin_site', { p_days: siteDays });
  const days = d.series.map((x) => x.d);
  const sum = (k) => d.series.reduce((a, x) => a + x[k], 0);
  const platName = { ios: 'iPhone', android: 'Android', outro: 'Computador / outro' };
  body.replaceChildren(
    h('div', { class: 'row' }, seg([[7, '7 dias'], [30, '30 dias'], [90, '90 dias']], siteDays, (v) => { siteDays = v; renderShell(); }, 'Período')),
    h(
      'div',
      { class: 'grid g4' },
      h('section', { class: 'card dark-card' }, h('div', { class: 'stat' }, h('span', { class: 'n' }, num(sum('visita'))), h('span', { class: 'l', style: 'color:#b5b5b3' }, 'visitas'))),
      h('section', { class: 'card' }, h('div', { class: 'stat' }, h('span', { class: 'n' }, num(sum('loja'))), h('span', { class: 'l' }, 'cliques na loja'))),
      h('section', { class: 'card' }, h('div', { class: 'stat' }, h('span', { class: 'n' }, num(sum('quero_testar'))), h('span', { class: 'l' }, '"quero testar"'))),
      h('section', { class: 'card' }, h('div', { class: 'stat' }, h('span', { class: 'n' }, num(d.signups)), h('span', { class: 'l' }, 'cadastros na lista'))),
    ),
    h(
      'div',
      { class: 'grid g2-1' },
      h(
        'section',
        { class: 'card' },
        h('div', { class: 'card-head' }, h('h2', {}, 'Visitas por dia')),
        h('div', { class: 'legend' }, h('span', { style: '--c:#151515' }, 'Visitas'), h('span', { style: '--c:#a9a9a7' }, 'Cliques na loja')),
        lineChart({ width: 560, height: 220, days, label: `Visitas ao site por dia nos últimos ${siteDays} dias`, xLabel: siteDays > 14 ? dayLabel : weekLetter, series: [{ values: d.series.map((x) => x.visita), color: '#151515', width: 2.4, fill: 'rgba(21,21,21,.05)' }, { values: d.series.map((x) => x.loja), color: '#a9a9a7', width: 2 }] }),
      ),
      h('section', { class: 'card' }, h('div', { class: 'card-head' }, h('h2', {}, 'Aparelho de quem visita')), hbars(Object.entries(d.platforms).map(([k, v]) => [platName[k] ?? k, v]).sort((a, b) => b[1] - a[1])), h('h3', {}, 'Versão da página'), hbars(Object.entries(d.variants).map(([k, v]) => [`Versão ${k.toUpperCase()}`, v]))),
    ),
    h(
      'section',
      { class: 'card' },
      h('div', { class: 'card-head' }, h('h2', {}, 'De onde vieram')),
      d.sources.length
        ? h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Origem'), h('th', {}, 'Campanha'), h('th', { class: 'num' }, 'Eventos'), h('th', { class: 'num' }, 'Cliques na loja'))), h('tbody', {}, d.sources.map((r) => h('tr', {}, h('td', {}, r.source), h('td', { class: 'muted' }, r.campaign || '—'), h('td', { class: 'num' }, num(r.n)), h('td', { class: 'num' }, num(r.store)))))))
        : empty('Sem visitas no período'),
    ),
  );
}

// ---------- parceiros ----------
// Nutricionistas, personais, academias... com código próprio. O código entra no mesmo campo da
// indicação de amigo do app; quem usa ganha dias de Plus (no Android) depois de alguns dias de uso.

/** Profissionais de saúde: não podem receber comissão por indicação (regra do CFN, aviso do Jurídico de 15/12/2026). Só avisa, não bloqueia. */
const NO_COMMISSION_KINDS = { nutricionista: 'Nutricionistas', medico: 'Médicos', clinica: 'Clínicas e consultórios' };
const PARTNER_KINDS = { nutricionista: 'Nutricionista', medico: 'Médico(a)', personal: 'Personal / instrutor', academia: 'Academia', clinica: 'Clínica / consultório', influenciador: 'Influenciador', outro: 'Outro' };
const PLATFORM_NAMES = { ios: 'iPhone', android: 'Android', outro: 'Computador / outro' };
const partnerLink = (code) => `https://unihealthapp.com.br/convite?p=${encodeURIComponent(code)}`;
const partnerMessage = (p) =>
  `Uso e recomendo o UniHealth para treino, alimentação e sono. Baixe grátis e, ao criar sua conta, use o código ${p.code} (em Perfil, Indicar): ${partnerLink(p.code)}`;
/** Sugestão de código a partir do nome: só letras e números, 6 a 10. */
const suggestCode = (name) => {
  const base = norm(name).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
  return base.length >= 6 ? base : (base + 'UNIH2026').slice(0, Math.max(6, base.length));
};
async function copyText(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    toast(done);
  } catch {
    window.prompt('Copie o texto:', text);
  }
}

/** QR code em SVG (toqr devolve a matriz n×n de 0/1). */
function qrSvg(text, size = 220) {
  const m = window.toQR(text);
  const n = Math.round(Math.sqrt(m.length));
  const q = 4;
  let d = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!m[y * n + x]) continue;
      let run = 1;
      while (x + run < n && m[y * n + x + run]) run++;
      d += `M${x + q} ${y + q}h${run}v1h-${run}z`;
      x += run - 1;
    }
  }
  return s('svg', { class: 'qr-svg', width: size, height: size, viewBox: `0 0 ${n + 2 * q} ${n + 2 * q}`, 'shape-rendering': 'crispEdges', role: 'img', 'aria-label': `QR code para ${text}` }, s('rect', { width: n + 2 * q, height: n + 2 * q, fill: '#fff' }), s('path', { d, fill: '#151515' }));
}
/** Baixa o QR em PNG grande (para imprimir). */
function downloadQr(text, file) {
  const m = window.toQR(text);
  const n = Math.round(Math.sqrt(m.length));
  const q = 4;
  const px = 24;
  const c = document.createElement('canvas');
  c.width = c.height = (n + 2 * q) * px;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#151515';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y * n + x]) g.fillRect((x + q) * px, (y + q) * px, px, px);
  c.toBlob((blob) => {
    const a = h('a', { href: URL.createObjectURL(blob), download: file });
    document.body.append(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1000);
  }, 'image/png');
}

const commissionTerms = (p) =>
  Number(p.commission_pct) > 0
    ? `${String(Number(p.commission_pct)).replace('.', ',')}% ${p.commission_months ? `por ${p.commission_months} ${p.commission_months === 1 ? 'mês' : 'meses'} de cada pessoa` : 'enquanto a pessoa assinar'}`
    : 'Sem comissão';

let partnerOpen = null; // null = lista; 'novo' = formulário; número = detalhe

function partnerCard(p) {
  return h(
    'button',
    { class: `shortcut${p.active ? '' : ' off'}`, onclick: () => { partnerOpen = p.id; if (currentView() === 'parceiros') renderShell(); else location.hash = '/parceiros'; } },
    h('div', { class: 'row1' }, h('h2', {}, p.name), p.active ? null : h('span', { class: 'tag grey' }, 'pausado')),
    h('span', { class: 'dot' }, `${num(p.signups)} conta(s) · ${num(p.active_7d)} ativa(s) na semana`),
    Number(p.balance) > 0 ? h('span', { class: 'dot' }, `${brl(p.balance)} de comissão a pagar`) : null,
    h('span', { class: 'desc' }, `${PARTNER_KINDS[p.kind] ?? p.kind} · código ${p.code} · ${num(p.ever_paid ?? 0)} assinante(s) · ${num(p.visits_30d)} visitas em 30 dias`),
  );
}

async function viewPartners(body) {
  if (partnerOpen === 'novo' && isAdmin()) return body.replaceChildren(h('div', { class: 'grid g2-1' }, h('section', { class: 'card' }, partnerForm(null)), partnerHelp()));
  if (partnerOpen !== null && partnerOpen !== 'novo') return viewPartner(body, partnerOpen);
  const list = await rpc('admin_partners');
  const sum = (k) => list.reduce((a, p) => a + Number(p[k] || 0), 0);
  const ranked = [...list].sort((a, b) => b.active - a.active || b.signups - a.signups || b.visits - a.visits);
  body.replaceChildren(
    h(
      'div',
      { class: 'grid g4' },
      h('section', { class: 'card dark-card' }, h('div', { class: 'stat' }, h('span', { class: 'n' }, num(list.filter((p) => p.active).length)), h('span', { class: 'l', style: 'color:#b5b5b3' }, 'parceiros ativos'))),
      h('section', { class: 'card' }, h('div', { class: 'stat' }, h('span', { class: 'n' }, num(sum('signups'))), h('span', { class: 'l' }, 'contas criadas com código'))),
      h('section', { class: 'card' }, h('div', { class: 'stat' }, h('span', { class: 'n' }, num(sum('ever_paid'))), h('span', { class: 'l' }, `assinaram (Plus ${num(sum('ever_plus'))} · Pro ${num(sum('ever_pro'))})`))),
      h('section', { class: 'card' }, h('div', { class: 'stat' }, h('span', { class: 'n' }, brl(sum('balance'))), h('span', { class: 'l' }, `comissão a pagar · ${num(sum('visits_30d'))} visitas em 30 dias`))),
    ),
    h('div', { class: 'top', style: 'padding:0' }, h('h2', { style: 'margin-right:auto' }, list.length ? 'Quem traz mais gente' : 'Nenhum parceiro ainda'), h('span', { class: 'muted small' }, 'Ordem: contas criadas com o código')),
    h('div', { class: 'grid g4' }, ranked.map(partnerCard), h('button', { class: 'add-tile', onclick: () => { partnerOpen = 'novo'; renderShell(); } }, icon('plus'), 'Novo parceiro')),
    ...(list.length ? [] : [partnerHelp()]),
  );
}

function partnerHelp() {
  return h(
    'section',
    { class: 'card' },
    h('div', { class: 'card-head' }, h('h2', {}, 'Como funciona')),
    h(
      'ol',
      { class: 'steps' },
      h('li', {}, 'Cadastre o parceiro com um código fácil de falar, como ', h('b', {}, 'NUTRIANA'), '.'),
      h('li', {}, 'Mande para ele o link e o QR code. O link abre o app já com o código; quem não tem o app vê o código e os botões das lojas.'),
      h('li', {}, 'A pessoa usa o código em Perfil, Indicar, nos primeiros 7 dias depois de criar a conta. Funciona também na versão que já está nas lojas.'),
      h('li', {}, 'Depois de usar o app em 3 dias diferentes, ela ganha 7 dias de Plus no Android. No iPhone não há Plus por indicação (regra da Apple), mas a conta conta para o parceiro do mesmo jeito.'),
    ),
    h('p', { class: 'muted small' }, 'Só conta quem cria conta. O parceiro não vê nada: os números ficam só aqui.'),
  );
}

async function viewPartner(body, id) {
  const p = await rpc('admin_partner', { p_id: id });
  const link = partnerLink(p.code);
  const weeks = p.weeks ?? [];
  const back = h('button', { class: 'btn ghost', onclick: () => { partnerOpen = null; renderShell(); } }, '← Todos os parceiros');
  const locked = p.signups > 0 || p.visits > 0;
  body.replaceChildren(
    h('div', { class: 'row' }, back),
    h(
      'div',
      { class: 'grid g3' },
      h(
        'section',
        { class: 'card dark-card' },
        h('div', { class: 'card-head' }, h('h2', {}, p.name), h('span', { class: 'tag', style: 'background:#fff;color:#151515' }, PARTNER_KINDS[p.kind] ?? p.kind), p.active ? null : h('span', { class: 'tag grey' }, 'pausado')),
        h('p', { class: 'code-big' }, p.code),
        h('p', { class: 'small', style: 'color:#b5b5b3;margin:4px 0 18px' }, `Desde ${new Date(p.created_at).toLocaleDateString('pt-BR')}`),
        h(
          'div',
          { class: 'tiles' },
          h('div', { class: 'tile' }, icon('globe', 18), h('span', { class: 'n' }, num(p.visits)), h('span', { class: 'l' }, 'visitas no link')),
          h('div', { class: 'tile' }, icon('users', 18), h('span', { class: 'n' }, num(p.signups)), h('span', { class: 'l' }, 'contas criadas')),
          h('div', { class: 'tile' }, icon('check', 18), h('span', { class: 'n' }, num(p.active_7d)), h('span', { class: 'l' }, 'ativas na semana')),
        ),
      ),
      h(
        'section',
        { class: 'card glass' },
        h('div', { class: 'card-head' }, h('h2', {}, 'Por semana'), h('span', { class: 'icon' }, icon('chart'))),
        h('div', { class: 'legend' }, h('span', { style: '--c:#151515' }, 'Contas criadas'), h('span', { style: '--c:#a9a9a7' }, 'Visitas no link'), h('span', { style: '--c:#6b6b69' }, 'Assinaturas')),
        lineChart({
          days: weeks.map((w) => w.d),
          xLabel: dayLabel,
          every: 3,
          label: `Contas criadas e visitas por semana nas últimas 12 semanas`,
          series: [
            { values: weeks.map((w) => w.signups), color: '#151515', width: 2.6, fill: 'rgba(21,21,21,.05)' },
            { values: weeks.map((w) => w.visits), color: '#a9a9a7', width: 2 },
            { values: weeks.map((w) => w.subs ?? 0), color: '#6b6b69', width: 2 },
          ],
        }),
      ),
      h(
        'section',
        { class: 'card' },
        h('div', { class: 'card-head' }, h('h2', {}, 'Link e QR code')),
        h('div', { class: 'qr-wrap' }, qrSvg(link, 180)),
        h('p', { class: 'linkbox' }, link),
        h(
          'div',
          { class: 'row', style: 'gap:8px' },
          h('button', { class: 'btn dark small', onclick: () => copyText(link, 'Link copiado') }, 'Copiar link'),
          h('button', { class: 'btn small', onclick: () => downloadQr(link, `QR-UniHealth-${p.code}.png`) }, 'Baixar QR (PNG)'),
          h('button', { class: 'btn small', onclick: () => copyText(partnerMessage(p), 'Mensagem copiada') }, 'Copiar mensagem pronta'),
        ),
      ),
    ),
    h(
      'div',
      { class: 'grid g2-1' },
      h(
        'section',
        { class: 'card' },
        h('div', { class: 'card-head' }, h('h2', {}, 'Do link até virar cliente')),
        hbars(
          [
            ['Visitaram o link', Number(p.visits)],
            ['Criaram conta com o código', Number(p.signups)],
            ['Usaram o app em 3 dias', Number(p.qualified)],
            ['Usaram nos últimos 30 dias', Number(p.active_30d)],
            ['Usaram nos últimos 7 dias', Number(p.active_7d)],
            ['Assinaram Plus ou Pro', Number(p.ever_paid ?? 0)],
            ['Assinam agora', Number(p.paying)],
          ],
          Math.max(1, Number(p.visits), Number(p.signups)),
        ),
        h('p', { class: 'muted small', style: 'margin-top:12px' }, 'Quem digitou o código sem passar pelo link não aparece nas visitas, só nas contas.'),
      ),
      h(
        'section',
        { class: 'card' },
        h('div', { class: 'card-head' }, h('h2', {}, 'Assinaturas'), h('span', { class: 'muted small' }, p.signups ? `${Math.round(((p.ever_paid ?? 0) / p.signups) * 100)}% das contas assinaram` : '')),
        h(
          'div',
          { class: 'table-wrap' },
          h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', { class: 'num' }, 'Já assinaram'), h('th', { class: 'num' }, 'Assinam agora'))), h('tbody', {}, h('tr', {}, h('td', {}, 'Plus'), h('td', { class: 'num' }, num(p.ever_plus ?? 0)), h('td', { class: 'num' }, num(p.paying_plus ?? 0))), h('tr', {}, h('td', {}, 'Pro'), h('td', { class: 'num' }, num(p.ever_pro ?? 0)), h('td', { class: 'num' }, num(p.paying_pro ?? 0))))),
        ),
        h('p', { class: 'muted small', style: 'margin:8px 0 0' }, 'Conta só compra de verdade (Plus grátis por indicação ou fundador não entra). Quem trocou de Plus para Pro aparece nos dois.'),
        h('h3', {}, 'Aparelho de quem visitou'),
        hbars(Object.entries(p.platforms ?? {}).map(([k, v]) => [PLATFORM_NAMES[k] ?? k, v]).sort((a, b) => b[1] - a[1])),
        p.notes ? [h('h3', {}, 'Anotações'), h('p', { class: 'small', style: 'white-space:pre-wrap' }, p.notes)] : null,
      ),
    ),
    commissionBlock(p),
    h(
      'section',
      { class: 'card' },
      h('div', { class: 'card-head' }, h('h2', {}, 'Pessoas que vieram por este parceiro'), h('span', { class: 'muted small' }, `${num(p.people.length)} conta(s)`)),
      p.people.length
        ? h(
            'div',
            { class: 'table-wrap' },
            h(
              'table',
              {},
              h('thead', {}, h('tr', {}, h('th', {}, 'Entrou em'), h('th', {}, 'Perfil social'), h('th', {}, 'Aparelho'), h('th', {}, 'Plano agora'), h('th', {}, 'Assinou'), h('th', { class: 'num' }, 'Comissão'), h('th', { class: 'num' }, 'Dias de uso'), h('th', {}, 'Último uso'), h('th', {}, 'Ganhou o Plus?'))),
              h(
                'tbody',
                {},
                p.people.map((x) =>
                  h(
                    'tr',
                    {},
                    h('td', {}, new Date(x.joined).toLocaleDateString('pt-BR')),
                    h('td', {}, x.username ? `@${x.username}` : h('span', { class: 'muted' }, '—')),
                    h('td', {}, PLATFORM_NAMES[x.platform] ?? '—'),
                    h('td', {}, PLAN_NAMES[x.plan] ?? x.plan, x.paying ? h('span', { class: 'tag' }, 'assinante') : null),
                    h('td', {}, (x.subscribed ?? []).length ? x.subscribed.map((sb2) => `${PLAN_NAMES[sb2.plan] ?? sb2.plan} em ${new Date(sb2.since).toLocaleDateString('pt-BR')}`).join(', ') : h('span', { class: 'muted' }, '—')),
                    h('td', { class: 'num' }, Number(x.commission) ? brl(x.commission) : h('span', { class: 'muted' }, '—')),
                    h('td', { class: 'num' }, num(x.days_used)),
                    h('td', {}, x.last_day ? new Date(`${x.last_day}T12:00:00`).toLocaleDateString('pt-BR') : '—'),
                    h('td', {}, x.qualified_at ? (x.platform === 'ios' ? 'Valeu (iPhone, sem Plus)' : 'Sim') : h('span', { class: 'muted' }, 'Ainda não')),
                  ),
                ),
              ),
            ),
          )
        : empty('Ninguém ainda', 'Quando alguém criar a conta com o código, aparece aqui.'),
    ),
    ...(isAdmin() ? [h('section', { class: 'card' }, partnerForm(p, locked))] : []),
  );
}

function commissionBlock(p) {
  const months = p.months ?? [];
  const payments = p.payments ?? [];
  const payouts = p.payouts ?? [];
  const kindName = { compra: 'Compra', renovacao: 'Renovação', avulsa: 'Compra avulsa', reembolso: 'Reembolso' };
  const box = msgBox();
  const amount = h('input', { type: 'number', min: 0.01, step: '0.01', inputmode: 'decimal', value: Number(p.balance) > 0 ? Number(p.balance).toFixed(2) : '', required: true });
  const day = h('input', { type: 'date', value: new Date().toISOString().slice(0, 10), required: true });
  const note = h('input', { maxlength: 200, placeholder: 'Ex.: Pix de dezembro' });
  const payoutForm = h(
    'form',
    {
      onsubmit: async (e) => {
        e.preventDefault();
        const v = Number(amount.value);
        if (!(v > 0)) return say(box, 'Coloque o valor que você repassou.');
        if (!window.confirm(`Registrar repasse de ${brl(v)} para ${p.name}?`)) return;
        try {
          await rpc('admin_partner_payout', { p_partner: p.id, p_amount: v, p_paid_on: day.value, p_note: note.value });
          toast('Repasse registrado');
          renderShell();
        } catch (err) {
          say(box, errText(err));
        }
      },
    },
    h('div', { class: 'fgrid' }, h('label', {}, 'Valor repassado (R$)', amount), h('label', {}, 'Data', day), h('label', { class: 'wide' }, 'Anotação', note)),
    box,
    h('div', { class: 'actions' }, h('button', { class: 'btn dark', type: 'submit' }, 'Registrar repasse')),
  );
  return h(
    'div',
    { class: 'grid g2-1' },
    h(
      'section',
      { class: 'card' },
      h('div', { class: 'card-head' }, h('h2', {}, 'Comissão'), h('span', { class: 'tag grey' }, commissionTerms(p))),
      h(
        'div',
        { class: 'stats' },
        h('div', { class: 'stat' }, h('span', { class: 'n' }, brl(p.balance)), h('span', { class: 'l' }, 'a pagar agora')),
        h('div', { class: 'stat' }, h('span', { class: 'n' }, brl(p.commission_total)), h('span', { class: 'l' }, 'comissão total')),
        h('div', { class: 'stat' }, h('span', { class: 'n' }, brl(p.payout_total)), h('span', { class: 'l' }, 'já repassado')),
        h('div', { class: 'stat' }, h('span', { class: 'n' }, brl(p.revenue_net)), h('span', { class: 'l' }, `você recebeu (de ${brl(p.revenue_gross)} pagos)`)),
      ),
      h('h3', {}, 'Por mês'),
      months.length
        ? h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Mês'), h('th', { class: 'num' }, 'Pagamentos'), h('th', { class: 'num' }, 'Valor pago'), h('th', { class: 'num' }, 'Você recebeu'), h('th', { class: 'num' }, 'Comissão'))), h('tbody', {}, months.map((m) => h('tr', {}, h('td', {}, new Date(`${m.m}-15T12:00:00`).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })), h('td', { class: 'num' }, num(m.payments)), h('td', { class: 'num' }, brl(m.gross)), h('td', { class: 'num' }, brl(m.net)), h('td', { class: 'num' }, h('b', {}, brl(m.commission))))))))
        : h('p', { class: 'muted small' }, 'Nenhum pagamento de quem veio por este parceiro ainda.'),
      payments.length
        ? h('details', {}, h('summary', {}, `Ver os ${num(payments.length)} pagamento(s)`), h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Data'), h('th', {}, 'Pessoa'), h('th', {}, 'Tipo'), h('th', {}, 'Plano'), h('th', { class: 'num' }, 'Pago'), h('th', { class: 'num' }, 'Você recebeu'), h('th', { class: 'num' }, 'Comissão'))), h('tbody', {}, payments.map((x) => h('tr', {}, h('td', {}, new Date(x.paid_at).toLocaleDateString('pt-BR')), h('td', {}, x.username ? `@${x.username}` : h('span', { class: 'muted' }, '—')), h('td', {}, kindName[x.kind] ?? x.kind), h('td', {}, PLAN_NAMES[x.plan] ?? '—'), h('td', { class: 'num' }, brl(x.amount)), h('td', { class: 'num' }, brl(x.net)), h('td', { class: 'num' }, brl(x.commission))))))))
        : null,
      h('p', { class: 'muted small', style: 'margin-top:12px' }, 'Os valores chegam pelo RevenueCat a cada compra ou renovação. Imposto e parte da loja são a estimativa que ele informa; o valor final está no relatório de cada loja.'),
    ),
    h(
      'section',
      { class: 'card' },
      h('div', { class: 'card-head' }, h('h2', {}, 'Repasses')),
      isAdmin() ? payoutForm : null,
      payouts.length
        ? h('div', { class: 'table-wrap', style: 'margin-top:14px' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Data'), h('th', {}, 'Anotação'), h('th', { class: 'num' }, 'Valor'), h('th', {}, ''))), h('tbody', {}, payouts.map((o) => {
            const d = new Date(`${o.paid_on}T12:00:00`).toLocaleDateString('pt-BR');
            const del = async () => {
              if (!window.confirm(`Apagar o repasse de ${brl(o.amount)} de ${d}?`)) return;
              try {
                await rpc('admin_partner_payout_delete', { p_id: o.id });
                toast('Repasse apagado');
                renderShell();
              } catch (err) {
                toast(errText(err), true);
              }
            };
            return h('tr', {}, h('td', {}, d), h('td', { class: 'muted' }, o.note || '—'), h('td', { class: 'num' }, h('b', {}, brl(o.amount))), h('td', { class: 'num' }, isAdmin() ? h('button', { class: 'btn ghost small', type: 'button', onclick: del }, 'Apagar') : null));
          }))))
        : h('p', { class: 'muted small', style: 'margin-top:12px' }, 'Nenhum repasse registrado.'),
    ),
  );
}

function partnerForm(p, locked = false) {
  const isNew = !p;
  const el = {
    name: h('input', { required: true, maxlength: 80, value: p?.name ?? '', placeholder: 'Ex.: Ana Souza Nutrição' }),
    kind: h('select', {}, Object.entries(PARTNER_KINDS).map(([k, label]) => h('option', { value: k, selected: (p?.kind ?? 'nutricionista') === k }, label))),
    code: h('input', { required: true, maxlength: 10, value: p?.code ?? '', placeholder: 'NUTRIANA', autocapitalize: 'characters', spellcheck: 'false', readonly: locked, style: 'text-transform:uppercase;letter-spacing:.08em' }),
    notes: h('textarea', { rows: 3, maxlength: 500, placeholder: 'Contato, combinado, onde ele divulga… (só você vê)' }, p?.notes ?? ''),
    active: h('input', { type: 'checkbox', checked: p ? p.active : true }),
    pct: h('input', { type: 'number', min: 0, max: 100, step: '0.5', inputmode: 'decimal', value: p ? Number(p.commission_pct) : 0 }),
    months: h('input', { type: 'number', min: 1, max: 120, step: 1, inputmode: 'numeric', value: p?.commission_months ?? '', placeholder: 'vazio = enquanto assinar' }),
  };
  const kindWarn = h('p', { class: 'msg error', role: 'alert', style: 'margin:12px 0 0' });
  const checkKind = () => {
    const who = NO_COMMISSION_KINDS[el.kind.value];
    kindWarn.hidden = !(who && Number(el.pct.value) > 0);
    kindWarn.textContent = who ? `${who} não podem receber comissão por indicação. Deixe em 0%.` : '';
  };
  el.kind.addEventListener('change', checkKind);
  el.pct.addEventListener('input', checkKind);
  checkKind();
  let codeTouched = !isNew;
  el.code.addEventListener('input', () => { codeTouched = true; });
  el.name.addEventListener('input', () => { if (!codeTouched) el.code.value = suggestCode(el.name.value); });
  const box = msgBox();
  const save = h('button', { class: 'btn dark', type: 'submit' }, isNew ? 'Criar parceiro' : 'Salvar');
  return h(
    'form',
    {
      onsubmit: async (e) => {
        e.preventDefault();
        const code = el.code.value.trim().toUpperCase();
        if (!/^[A-Z0-9]{6,10}$/.test(code)) return say(box, 'O código precisa ter de 6 a 10 letras ou números, sem espaço nem acento.');
        const pct = el.pct.value.trim() === '' ? 0 : Number(el.pct.value);
        const months = el.months.value.trim() === '' ? null : Number(el.months.value);
        if (!(pct >= 0 && pct <= 100)) return say(box, 'A comissão precisa ficar entre 0% e 100%.');
        if (months !== null && !(Number.isInteger(months) && months >= 1 && months <= 120)) return say(box, 'O prazo é em meses inteiros, de 1 a 120 (ou vazio).');
        if (pct > 0 && NO_COMMISSION_KINDS[el.kind.value] && !window.confirm(`Atenção: ${NO_COMMISSION_KINDS[el.kind.value].toLowerCase()} não podem receber comissão por indicação.\n\nO recomendado é cancelar e deixar em 0%. Salvar com ${String(pct).replace('.', ',')}% mesmo assim?`)) return;
        if (!isNew && (pct !== Number(p.commission_pct) || months !== (p.commission_months ?? null)) && Number(p.commission_total) && !window.confirm('Mudar o % ou o prazo recalcula toda a comissão desse parceiro, inclusive de pagamentos antigos. Continuar?')) return;
        if (!isNew && p.active && !el.active.checked && !window.confirm(`Pausar ${p.name}? O código para de funcionar para quem ainda não usou. Quem já usou continua contando.`)) return;
        save.disabled = true;
        say(box, 'Salvando…', 'ok');
        try {
          const r = await rpc('admin_partner_save', { p_id: p?.id ?? null, p_name: el.name.value.trim(), p_kind: el.kind.value, p_code: code, p_notes: el.notes.value, p_active: el.active.checked, p_commission_pct: pct, p_commission_months: months });
          toast(isNew ? 'Parceiro criado' : 'Parceiro salvo');
          partnerOpen = r.id;
          renderShell();
        } catch (err) {
          save.disabled = false;
          const m = err.message ?? '';
          say(box, /codigo_em_uso|duplicate|partners_code/.test(m) ? 'Esse código já está em uso. Escolha outro.' : /codigo_fixo/.test(m) ? 'O código já foi usado e não pode mudar.' : errText(err));
        }
      },
    },
    h('h2', {}, isNew ? 'Novo parceiro' : 'Editar parceiro'),
    h(
      'div',
      { class: 'fgrid', style: 'margin-top:16px' },
      h('label', { class: 'wide' }, 'Nome (aparece na página do link: "Indicação de …")', el.name),
      h('label', {}, 'Tipo', el.kind),
      h('label', {}, locked ? 'Código (já usado, não muda)' : 'Código (6 a 10 letras ou números)', el.code),
      h('label', {}, 'Comissão (%)', el.pct),
      h('label', {}, 'Prazo da comissão (meses)', el.months),
      h('label', { class: 'wide' }, 'Anotações', el.notes),
    ),
    kindWarn,
    h('p', { class: 'muted small', style: 'margin:8px 0 0' }, 'A comissão é sobre o que você recebe de cada pagamento (preço menos imposto e parte da Apple ou do Google). O prazo conta do primeiro pagamento de cada pessoa. Reembolsos descontam.'),
    h('label', { class: 'row', style: 'gap:8px;margin-top:12px' }, el.active, isNew ? 'Ativo' : 'Ativo (desmarque para pausar o código)'),
    box,
    h('div', { class: 'actions' }, isNew ? h('button', { class: 'btn', type: 'button', onclick: () => { partnerOpen = null; renderShell(); } }, 'Cancelar') : null, save),
  );
}

// ---------- equipe ----------

const AREAS = [
  ['alimentos', 'Alimentos', 'Banco de alimentos do app', true],
  ['exercicios', 'Exercícios', 'Biblioteca, músculos e fotos', true],
  ['faltando', 'Não encontrados', 'Nomes procurados que não existem. Quem edita alimentos também resolve esta lista'],
  ['inicio', 'Visão geral', 'Totais de contas, uso e pendências'],
  ['ia', 'Uso de IA', 'Chamadas e custo'],
  ['site', 'Site', 'Visitas e cliques'],
  ['erros', 'Erros', 'Falhas técnicas do app'],
  ['feedback', 'Feedback', 'Mensagens e contatos', false, true],
  ['denuncias', 'Denúncias', 'Usuários envolvidos e motivos', false, true],
  ['parceiros', 'Parceiros', 'Nomes, comissões e quem usou o código', false, true],
];
const TEAM_ERRORS = {
  sem_acesso: 'Sem permissão. Entre de novo com a verificação em duas etapas.',
  senha_curta: 'A senha precisa ter de 10 a 72 caracteres.',
  senha_fraca: 'Essa senha é fraca ou já vazou em outro site. Use outra.',
  pedido_invalido: 'Confira o nome e o e-mail.',
  permissao_invalida: 'Alguma permissão não é aceita.',
  conta_da_pessoa: 'Essa conta foi criada pela própria pessoa. Só ela pode trocar a senha.',
  conta_nao_existe: 'Não existe conta com esse e-mail.',
  ja_e_admin: 'Essa conta já é administradora.',
  falha: 'Não deu certo. Tente de novo.',
};
const teamErr = (e) => TEAM_ERRORS[e?.message] ?? errText(e);
async function teamCall(payload) {
  const { data, error } = await sb.functions.invoke('panel-team', { body: payload });
  if (error) {
    const info = await error.context?.json?.().catch(() => null);
    throw new Error(info?.error ?? 'falha');
  }
  return data;
}
/** Senha fácil de ditar: sem letras e números que se confundem. */
function makePassword() {
  const abc = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const out = [];
  while (out.length < 14) for (const n of crypto.getRandomValues(new Uint8Array(32))) if (n < 256 - (256 % abc.length) && out.length < 14) out.push(abc[n % abc.length]);
  return `${out.slice(0, 5).join('')}-${out.slice(5, 10).join('')}-${out.slice(10).join('')}`;
}
let teamOpen = null; // null = lista; 'novo' = formulário; id = pessoa

function passwordField(label) {
  const input = h('input', { type: 'text', minlength: '10', maxlength: '72', autocomplete: 'off', spellcheck: 'false', value: makePassword() });
  const again = h('button', { class: 'btn small', type: 'button', onclick: () => { input.value = makePassword(); } }, 'Gerar outra');
  return { input, el: h('div', { class: 'wide' }, h('label', {}, label, input), h('div', { style: 'margin-top:8px' }, again)) };
}

/** Mostra o login uma única vez: a senha não fica guardada em lugar nenhum. */
function loginCard(name, email, password) {
  const text = `Painel do UniHealth: https://unihealthapp.com.br/admin/\nE-mail: ${email}\nSenha provisória: ${password}\nNo primeiro acesso você ativa a verificação em duas etapas e cria a sua senha.`;
  return h(
    'section',
    { class: 'card' },
    h('div', { class: 'card-head' }, h('h2', {}, `Login de ${name}`)),
    h('p', { class: 'small' }, 'Copie agora: a senha não aparece de novo. Mande só para a própria pessoa.'),
    h('div', { class: 'linkbox', style: 'white-space:pre-wrap' }, text),
    h('div', { class: 'row', style: 'gap:8px' }, h('button', { class: 'btn dark', onclick: () => navigator.clipboard.writeText(text).then(() => toast('Copiado'), () => toast('Não deu para copiar', true)) }, 'Copiar'), h('button', { class: 'btn', onclick: () => { teamOpen = null; renderShell(); } }, 'Voltar para a equipe')),
  );
}

function permsField(perms) {
  const state = { ...perms };
  const warn = h('p', { class: 'small', style: 'color:var(--bad);margin:10px 0 0' });
  const rows = AREAS.map(([key, label, hint, editable, personal]) => {
    const see = h('input', { type: 'checkbox', checked: !!state[key], 'aria-label': `Ver ${label}` });
    const edit = editable ? h('input', { type: 'checkbox', checked: state[key] === 'editar', 'aria-label': `Editar ${label}` }) : null;
    const sync = () => {
      if (edit?.checked) see.checked = true;
      if (see.checked) state[key] = edit?.checked ? 'editar' : 'ver';
      else delete state[key];
      warn.textContent = AREAS.some((a) => a[4] && state[a[0]]) ? 'Atenção: você liberou uma parte com dados de usuários. Libere só para quem precisa mesmo ver.' : '';
    };
    see.addEventListener('change', () => {
      if (!see.checked && edit) edit.checked = false;
      sync();
    });
    edit?.addEventListener('change', sync);
    sync();
    return h('tr', {}, h('td', {}, h('b', {}, label), personal ? h('span', { class: 'tag line' }, 'dados de usuários') : null, h('div', { class: 'muted small' }, hint)), h('td', { class: 'num' }, see), h('td', { class: 'num' }, edit ?? h('span', { class: 'muted' }, '—')));
  });
  return {
    state,
    el: h('div', {}, h('div', { class: 'table-wrap' }, h('table', { class: 'perms' }, h('thead', {}, h('tr', {}, h('th', {}, 'Parte do painel'), h('th', { class: 'num' }, 'Pode ver'), h('th', { class: 'num' }, 'Pode editar'))), h('tbody', {}, rows))), warn, h('p', { class: 'muted small', style: 'margin-top:10px' }, 'Pessoas e planos, Equipe e Histórico são só seus.')),
  };
}

function newMember(body) {
  const name = h('input', { maxlength: '80', required: true, autocomplete: 'off' });
  const email = h('input', { type: 'email', required: true, autocomplete: 'off' });
  const pass = passwordField('Senha provisória (a pessoa troca no primeiro acesso)');
  const perms = permsField({ alimentos: 'editar', exercicios: 'editar' });
  const box = msgBox();
  const save = h('button', { class: 'btn dark', type: 'submit' }, 'Criar login');
  const form = h(
    'form',
    {
      class: 'card',
      onsubmit: async (e) => {
        e.preventDefault();
        const who = name.value.trim();
        const mail = email.value.trim().toLowerCase();
        if (!who) return say(box, 'Escreva o nome da pessoa.');
        if (!Object.keys(perms.state).length) return say(box, 'Marque pelo menos uma parte que a pessoa pode ver.');
        save.disabled = true;
        say(box, 'Criando…', 'ok');
        try {
          await teamCall({ action: 'create', name: who, email: mail, password: pass.input.value, perms: perms.state });
          body.replaceChildren(loginCard(who, mail, pass.input.value));
        } catch (err) {
          save.disabled = false;
          if (err.message !== 'ja_existe') return say(box, teamErr(err));
          say(box, '', 'ok');
          if (!confirm(`${mail} já tem conta no UniHealth.\n\nDar acesso ao painel com o login que essa pessoa já usa? A senha dela não muda.`)) return;
          try {
            await rpc('admin_team_save', { p_user: null, p_email: mail, p_name: who, p_perms: perms.state, p_active: true });
            toast('Acesso liberado');
            teamOpen = null;
            renderShell();
          } catch (e2) {
            say(box, teamErr(e2));
          }
        }
      },
    },
    h('h2', {}, 'Nova pessoa na equipe'),
    h('div', { class: 'fgrid', style: 'margin:16px 0' }, h('label', { class: 'wide' }, 'Nome', name), h('label', { class: 'wide' }, 'E-mail da pessoa (será o login)', email), pass.el),
    h('h3', {}, 'O que ela pode fazer'),
    perms.el,
    box,
    h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: () => { teamOpen = null; renderShell(); } }, 'Cancelar'), save),
  );
  body.replaceChildren(form);
  name.focus();
}

function editMember(body, m) {
  const name = h('input', { maxlength: '80', required: true, value: m.name });
  const active = h('input', { type: 'checkbox', checked: m.active });
  const perms = permsField(m.perms);
  const box = msgBox();
  const save = h('button', { class: 'btn dark', type: 'submit' }, 'Salvar');
  const form = h(
    'form',
    {
      class: 'card',
      onsubmit: async (e) => {
        e.preventDefault();
        save.disabled = true;
        try {
          await rpc('admin_team_save', { p_user: m.user_id, p_email: null, p_name: name.value, p_perms: perms.state, p_active: active.checked });
          toast('Permissões salvas');
          teamOpen = null;
          renderShell();
        } catch (err) {
          say(box, teamErr(err));
          save.disabled = false;
        }
      },
    },
    h('h2', {}, m.name),
    h('p', { class: 'muted small break', style: 'margin-top:4px' }, m.email),
    h('div', { class: 'fgrid', style: 'margin:16px 0' }, h('label', { class: 'wide' }, 'Nome', name)),
    h('h3', {}, 'O que pode fazer'),
    perms.el,
    h('label', { class: 'check', style: 'margin-top:14px' }, active, 'Acesso ativo (desmarque para pausar)'),
    h('p', { class: 'muted small', style: 'margin-top:6px' }, 'As mudanças valem na hora. O menu da pessoa se ajusta quando ela atualizar a página.'),
    box,
    h('div', { class: 'actions' }, save),
  );
  const pass = passwordField('Nova senha provisória');
  const passBox = msgBox();
  const reset = h('button', { class: 'btn' }, 'Trocar senha');
  reset.addEventListener('click', async () => {
    if (!confirm(`Trocar a senha de ${m.name}? O acesso aberto cai, e a verificação em duas etapas é configurada de novo.`)) return;
    reset.disabled = true;
    try {
      await teamCall({ action: 'reset', user_id: m.user_id, password: pass.input.value });
      body.replaceChildren(loginCard(m.name, m.email, pass.input.value));
    } catch (err) {
      say(passBox, teamErr(err));
      reset.disabled = false;
    }
  });
  const remove = h('button', { class: 'btn danger' }, 'Tirar da equipe');
  remove.addEventListener('click', async () => {
    if (!confirm(`Tirar ${m.name} da equipe? Perde o acesso na hora. O que já editou continua no app e no histórico.`)) return;
    try {
      await rpc('admin_team_remove', { p_user: m.user_id });
      toast('Acesso removido');
      teamOpen = null;
      renderShell();
    } catch (err) {
      toast(teamErr(err), true);
    }
  });
  body.replaceChildren(
    h('div', {}, h('button', { class: 'btn small', onclick: () => { teamOpen = null; renderShell(); } }, 'Voltar para a equipe')),
    h(
      'div',
      { class: 'grid g2-1' },
      form,
      h(
        'div',
        { class: 'grid', style: 'align-content:start' },
        h('section', { class: 'card' }, h('div', { class: 'card-head' }, h('h2', {}, 'Senha')), m.created_here ? [h('p', { class: 'muted small', style: 'margin-bottom:12px' }, 'Use se a pessoa esqueceu a senha ou trocou de celular.'), pass.el, passBox, h('div', { class: 'actions' }, reset)] : h('p', { class: 'muted small' }, 'Essa pessoa usa a conta que ela mesma criou no UniHealth. Só ela pode trocar a senha.')),
        h('section', { class: 'card' }, h('div', { class: 'card-head' }, h('h2', {}, 'Remover')), h('p', { class: 'muted small', style: 'margin-bottom:12px' }, 'Tira o acesso ao painel. A conta no app continua existindo.'), h('div', { class: 'row', style: 'gap:8px' }, remove, h('button', { class: 'btn', onclick: () => { histUser = m.user_id; location.hash = '/historico'; } }, 'Ver o que mudou'))),
      ),
    ),
  );
}

async function viewTeam(body) {
  if (teamOpen === 'novo') return newMember(body);
  const list = await rpc('admin_team');
  const open = teamOpen && list.find((m) => m.user_id === teamOpen);
  if (open) return editMember(body, open);
  const summary = (perms) => AREAS.filter(([k]) => perms[k]).map(([k, label]) => `${label}${perms[k] === 'editar' ? ' (edita)' : ''}`).join(', ') || 'Nada liberado';
  body.replaceChildren(
    h(
      'div',
      { class: 'grid g4' },
      list.map((m) =>
        h(
          'button',
          { class: `shortcut${m.active ? '' : ' off'}`, onclick: () => { teamOpen = m.user_id; renderShell(); } },
          h('div', { class: 'row1' }, h('h2', { class: 'uname' }, m.name), m.active ? null : h('span', { class: 'tag grey' }, 'pausado')),
          h('span', { class: 'dot' }, m.must_change || !m.mfa ? 'Ainda não concluiu o primeiro acesso' : `${num(m.changes_30d)} alteração(ões) em 30 dias`),
          h('span', { class: 'desc break' }, m.email),
          h('span', { class: 'desc' }, summary(m.perms)),
        ),
      ),
      h('button', { class: 'add-tile', onclick: () => { teamOpen = 'novo'; renderShell(); } }, icon('plus'), 'Nova pessoa'),
    ),
    h('p', { class: 'muted small' }, 'O que a equipe salva em alimentos e exercícios vale para todo mundo no app. Em Histórico você vê e desfaz cada alteração.'),
  );
}

// ---------- histórico do catálogo ----------

let histUser = null;
const HIST_LABELS = {
  name: 'Nome', category: 'Categoria', kcal: 'Calorias', protein: 'Proteína', fat: 'Gordura', carbs: 'Carboidrato', fiber: 'Fibra', sodium: 'Sódio', source: 'Fonte',
  measure_label: 'Medida', measure_g: 'Gramas da medida', aliases: 'Apelidos', popular: 'Popular', active: 'Ativo', muscle_group: 'Grupo', unit: 'Unidade', muscles: 'Músculos principais',
  secondary: 'Músculos secundários', region: 'Região', photo_folder: 'Pasta da foto', photo_id: 'Foto', photo_count: 'Quantidade de fotos',
};
const HIST_ERRORS = { mudou_depois: 'Esse item mudou de novo depois. Desfaça primeiro a alteração mais nova.', ja_desfeito: 'Essa alteração já foi desfeita.' };
const histValue = (v) => (v === null || v === undefined || v === '' ? 'vazio' : v === true ? 'sim' : v === false ? 'não' : Array.isArray(v) ? v.join(', ') || 'vazio' : typeof v === 'number' ? nf.format(v) : String(v));

async function viewHistory(body) {
  const [team, first] = await Promise.all([rpc('admin_team'), rpc('admin_catalog_history', { p_user: histUser, p_before: null })]);
  const who = h('select', { 'aria-label': 'Pessoa', style: 'width:auto;background:#fff' }, h('option', { value: '' }, 'Todas as pessoas'), team.map((m) => h('option', { value: m.user_id, selected: m.user_id === histUser }, m.name)));
  who.addEventListener('change', () => {
    histUser = who.value || null;
    renderShell();
  });
  const items = h('div', { class: 'items' });
  const more = h('button', { class: 'btn' }, 'Ver mais antigas');
  const row = (c) => {
    const undo = c.undone_at ? null : h('button', { class: 'btn small' }, c.action === 'criou' ? 'Desativar item' : 'Desfazer');
    undo?.addEventListener('click', async () => {
      if (!confirm(c.action === 'criou' ? `Desativar "${c.label}"? Some do app para todo mundo.` : `Voltar "${c.label}" ao que era antes desta alteração? Vale para todo mundo.`)) return;
      undo.disabled = true;
      try {
        await rpc('admin_catalog_undo', { p_id: c.id });
        Object.assign(cache, { overview: null, foods: null, exercises: null });
        toast('Desfeito');
        renderShell();
      } catch (e) {
        toast(HIST_ERRORS[e?.message] ?? errText(e), true);
        undo.disabled = false;
      }
    });
    return h(
      'article',
      { class: `item${c.undone_at ? ' resolved' : ''}` },
      h('div', { class: 'head' }, h('b', {}, c.label), h('span', { class: 'tag grey' }, c.area === 'alimentos' ? 'alimento' : 'exercício'), c.undone_at ? h('span', { class: 'tag line' }, 'desfeito') : null, h('span', { class: 'muted small' }, `${c.by} ${c.action} em ${when(c.created_at)}`)),
      c.action === 'alterou' ? h('ul', { class: 'plain', style: 'gap:4px' }, Object.keys(c.new).map((k) => h('li', { class: 'break' }, h('span', { class: 'muted' }, `${HIST_LABELS[k] ?? k}: `), h('s', {}, histValue(c.old?.[k])), ' → ', h('b', {}, histValue(c.new[k]))))) : null,
      undo ? h('div', { class: 'acts' }, undo) : null,
    );
  };
  let last = null;
  const add = (rows) => {
    items.append(...rows.map(row));
    last = rows.at(-1)?.id ?? last;
    more.style.display = rows.length < 60 ? 'none' : '';
  };
  more.addEventListener('click', async () => {
    more.disabled = true;
    try {
      add(await rpc('admin_catalog_history', { p_user: histUser, p_before: last }));
    } catch (e) {
      toast(errText(e), true);
    }
    more.disabled = false;
  });
  add(first);
  body.replaceChildren(h('div', { class: 'row' }, who), first.length ? items : empty('Nenhuma alteração ainda', 'O registro começou em 20/12/2026. Tudo o que for salvo em alimentos e exercícios aparece aqui.'), h('div', { class: 'center' }, more));
}

/** Quem só pode ver abre a ficha com os campos travados. */
function lockForm(form, area) {
  if (can(area, true)) return form;
  form.querySelectorAll('input, select, textarea, button').forEach((x) => { x.disabled = true; });
  form.querySelector('.actions')?.replaceChildren(h('span', { class: 'muted small' }, 'Você pode ver, mas não editar.'));
  return form;
}

// ---------- alimentos ----------

const FOOD_COLS = 'id,name,category,kcal,protein,fat,carbs,fiber,sodium,source,measure_label,measure_g,aliases,popular,active,updated_at';
let openFood = null;
/** Abre o formulário de alimento novo (botão do topo e atalhos). */
function openNewFood(prefill) {
  pendingAfterRender = () => openFood?.(prefill ?? null);
  if (currentView() === 'alimentos' && openFood) {
    pendingAfterRender = null;
    openFood(prefill ?? null);
  } else go('alimentos');
}

async function viewFoods(body) {
  if (!cache.foods) cache.foods = await loadAll('foods', FOOD_COLS, 'id');
  const { input: search, el: searchEl } = searchBox('Buscar por nome ou apelido');
  const showOff = h('input', { type: 'checkbox' });
  const popOnly = h('input', { type: 'checkbox' });
  const list = h('ul', { class: 'list' });
  const count = h('span', { class: 'muted small' });
  const panel = h('div', { class: 'card editor' }, empty('Escolha um alimento', 'Ou crie um novo pelo botão "Novo alimento".'));
  let current = null;

  const render = () => {
    const terms = norm(search.value).split(/\s+/).filter(Boolean);
    const rows = cache.foods.filter((f) => (showOff.checked || f.active) && (!popOnly.checked || f.popular) && matches(terms, f.name, (f.aliases ?? []).join(' ')));
    count.textContent = `${num(rows.length)} de ${num(cache.foods.length)}`;
    list.replaceChildren(
      ...rows.slice(0, 250).map((f) =>
        h(
          'li',
          {},
          h(
            'button',
            { 'aria-current': String(current === f.id), onclick: () => edit(f) },
            h('span', { class: f.active ? '' : 'off' }, f.name),
            f.popular ? h('span', { class: 'tag' }, 'popular') : null,
            f.id >= 10000 ? h('span', { class: 'tag grey' }, 'novo') : null,
            h('span', { class: 'sub' }, `${f.category} · ${Number(f.kcal)} kcal/100 g${f.aliases?.length ? ` · também: ${f.aliases.join(', ')}` : ''}`),
          ),
        ),
      ),
    );
  };
  const edit = (f) => {
    current = f?.id ?? null;
    render();
    panel.replaceChildren(
      lockForm(foodForm(f, (saved) => {
        const i = cache.foods.findIndex((x) => x.id === saved.id);
        if (i >= 0) cache.foods[i] = saved;
        else cache.foods.push(saved);
        cache.overview = null;
        toast('Alimento salvo');
        edit(saved);
      }), 'alimentos'),
    );
    panel.scrollIntoView({ block: 'nearest' });
  };
  openFood = (prefill) => edit(prefill ? { ...prefill, _new: true } : null);

  search.addEventListener('input', render);
  showOff.addEventListener('change', render);
  popOnly.addEventListener('change', render);
  body.replaceChildren(
    h(
      'div',
      { class: 'split' },
      h('div', {}, h('div', { class: 'toolbar' }, searchEl), h('div', { class: 'toolbar' }, h('label', { class: 'check' }, popOnly, 'Só populares'), h('label', { class: 'check' }, showOff, 'Desativados'), h('span', { style: 'margin-left:auto' }, count)), list),
      panel,
    ),
  );
  render();
}

function foodForm(f, onSaved) {
  const isNew = !f || f._new;
  const v = f ?? {};
  const cats = [...new Set(cache.foods.map((x) => x.category))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const numIn = (value, attrs = {}) => h('input', { type: 'number', step: 'any', min: '0', value: value ?? '', ...attrs });
  const el = {
    name: h('input', { value: v.name ?? '', maxlength: '120', required: true }),
    category: h('input', { value: v.category ?? '', list: 'cats-list', maxlength: '80', required: true }),
    kcal: numIn(v.kcal, { max: '900', required: true }),
    protein: numIn(v.protein, { max: '100' }),
    fat: numIn(v.fat, { max: '100' }),
    carbs: numIn(v.carbs, { max: '100' }),
    fiber: numIn(v.fiber, { max: '100' }),
    sodium: numIn(v.sodium, { max: '40000' }),
    measureLabel: h('input', { value: v.measure_label ?? '', maxlength: '40', placeholder: 'ex.: fatia média' }),
    measureG: numIn(v.measure_g, { min: '1', max: '2000', placeholder: 'g' }),
    aliases: h('textarea', { placeholder: 'Um por linha. Ex.: frango grelhado' }, (v.aliases ?? []).join('\n')),
    popular: h('input', { type: 'checkbox', checked: v.popular }),
    active: h('input', { type: 'checkbox', checked: isNew || v.active }),
  };
  const box = msgBox();
  const save = h('button', { class: 'btn dark', type: 'submit' }, isNew ? 'Criar alimento' : 'Salvar');
  const toNum = (input) => (input.value.trim() === '' ? null : Number(input.value));

  return h(
    'form',
    {
      onsubmit: async (e) => {
        e.preventDefault();
        const ml = el.measureLabel.value.trim();
        const mg = toNum(el.measureG);
        if (!!ml !== (mg !== null)) return say(box, 'A medida caseira precisa do nome e dos gramas (ou deixe os dois vazios).');
        const aliases = [...new Set(el.aliases.value.split('\n').map((x) => x.trim()).filter((x) => x.length >= 2))];
        const row = {
          name: el.name.value.trim(), category: el.category.value.trim(), kcal: toNum(el.kcal), protein: toNum(el.protein), fat: toNum(el.fat),
          carbs: toNum(el.carbs), fiber: toNum(el.fiber), sodium: toNum(el.sodium), measure_label: ml || null, measure_g: ml ? mg : null,
          aliases, popular: el.popular.checked, active: el.active.checked,
        };
        save.disabled = true;
        say(box, 'Salvando…', 'ok');
        const q = isNew ? sb.from('foods').insert({ ...row, source: 'painel' }) : sb.from('foods').update(row).eq('id', v.id);
        const { data, error } = await q.select(FOOD_COLS).single();
        save.disabled = false;
        if (error) return say(box, errText(error));
        onSaved(data);
      },
    },
    h('h2', {}, isNew ? 'Novo alimento' : v.name),
    isNew ? null : h('p', { class: 'muted small', style: 'margin-top:4px' }, `Id ${v.id} · fonte ${v.source} · alterado em ${when(v.updated_at)}`),
    h('div', { class: 'fgrid', style: 'margin-top:16px' }, h('label', { class: 'wide' }, 'Nome (como na TACO: "Alimento, tipo, preparo")', el.name), h('label', { class: 'wide' }, 'Categoria', el.category, h('datalist', { id: 'cats-list' }, cats.map((c) => h('option', { value: c }))))),
    h('h3', {}, 'Por 100 g'),
    h('div', { class: 'fgrid' }, h('label', {}, 'Calorias (kcal)', el.kcal), h('label', {}, 'Proteína (g)', el.protein), h('label', {}, 'Carboidrato (g)', el.carbs), h('label', {}, 'Gordura (g)', el.fat), h('label', {}, 'Fibra (g)', el.fiber), h('label', {}, 'Sódio (mg)', el.sodium)),
    h('h3', {}, 'Medida caseira extra (opcional)'),
    h('div', { class: 'fgrid' }, h('label', {}, 'Nome da medida', el.measureLabel), h('label', {}, 'Gramas', el.measureG)),
    h('h3', {}, 'Apelidos na busca'),
    el.aliases,
    h('div', { class: 'row', style: 'margin-top:14px' }, h('label', { class: 'check' }, el.popular, 'Popular (sobe na busca)'), h('label', { class: 'check' }, el.active, 'Ativo (aparece no app)')),
    h('p', { class: 'muted small', style: 'margin-top:8px' }, 'Nada é apagado: para tirar um alimento do app, desmarque "Ativo". O histórico das pessoas continua funcionando.'),
    box,
    h('div', { class: 'actions' }, save),
  );
}

// ---------- exercícios ----------

const EX_COLS = 'name,muscle_group,unit,muscles,secondary,region,photo_folder,photo_id,photo_count,source,active,updated_at';

async function viewExercises(body) {
  if (!cache.exercises) cache.exercises = await loadAll('exercises', EX_COLS, 'name');
  const { input: search, el: searchEl } = searchBox('Buscar exercício');
  const group = h('select', { 'aria-label': 'Grupo' }, h('option', { value: '' }, 'Todos os grupos'), GROUPS.map((g) => h('option', { value: g }, g)));
  const noPhoto = h('input', { type: 'checkbox' });
  const showOff = h('input', { type: 'checkbox' });
  const list = h('ul', { class: 'list' });
  const count = h('span', { class: 'muted small' });
  const panel = h('div', { class: 'card editor' }, empty('Escolha um exercício', 'Ou crie um novo.'));
  let current = null;

  const render = () => {
    const terms = norm(search.value).split(/\s+/).filter(Boolean);
    const rows = cache.exercises.filter((x) => (showOff.checked || x.active) && (!group.value || x.muscle_group === group.value) && (!noPhoto.checked || !x.photo_count) && matches(terms, x.name));
    count.textContent = `${num(rows.length)} de ${num(cache.exercises.length)}`;
    list.replaceChildren(
      ...rows.slice(0, 300).map((x) =>
        h(
          'li',
          {},
          h(
            'button',
            { class: 'ex-row', 'aria-current': String(current === x.name), onclick: () => edit(x) },
            x.photo_count && x.photo_folder && x.photo_id
              ? h('img', { class: 'thumb', src: photoUrl(x.photo_folder, x.photo_id, 0), alt: '', loading: 'lazy', decoding: 'async' })
              : h('span', { class: 'thumb none', 'aria-hidden': 'true' }, icon('image', 18)),
            h(
              'span',
              { class: 'txt' },
              h('span', { class: x.active ? '' : 'off' }, x.name),
              x.photo_count ? null : h('span', { class: 'tag grey' }, 'sem foto'),
              h('span', { class: 'sub' }, `${x.muscle_group} · ${UNITS[x.unit]}${x.muscles?.length ? ` · ${x.muscles.map((m) => MUSCLES.find((y) => y[0] === m)?.[1] ?? m).join(', ')}` : ''}`),
            ),
          ),
        ),
      ),
    );
  };
  const edit = (x) => {
    current = x?.name ?? null;
    render();
    panel.replaceChildren(
      lockForm(exerciseForm(x, (saved) => {
        const i = cache.exercises.findIndex((y) => y.name === saved.name);
        if (i >= 0) cache.exercises[i] = saved;
        else cache.exercises.push(saved);
        cache.overview = null;
        toast('Exercício salvo');
        edit(saved);
      }), 'exercicios'),
    );
    panel.scrollIntoView({ block: 'nearest' });
  };
  for (const c of [search, group, noPhoto, showOff]) c.addEventListener(c === search ? 'input' : 'change', render);
  body.replaceChildren(
    h(
      'div',
      { class: 'split' },
      h(
        'div',
        {},
        h('div', { class: 'toolbar' }, searchEl, can('exercicios', true) ? h('button', { class: 'btn dark', onclick: () => edit(null) }, icon('plus', 18), 'Novo') : null),
        h('div', { class: 'toolbar' }, group, h('label', { class: 'check' }, noPhoto, 'Só sem foto'), h('label', { class: 'check' }, showOff, 'Desativados'), h('span', { style: 'margin-left:auto' }, count)),
        list,
      ),
      panel,
    ),
  );
  render();
}

const photoUrl = (folder, id, i) => `${PHOTO_BASE}/${folder}/${id}/${i}.jpg`;

/** Reduz a foto (lado maior 900 px) e converte para JPEG, como as do catálogo. */
async function toJpeg(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
  if (!blob || blob.size > 2 * 1024 * 1024) throw new Error('A foto ficou grande demais (máximo 2 MB).');
  return blob;
}

function exerciseForm(x, onSaved) {
  const isNew = !x;
  const v = x ?? { muscles: [], secondary: [], unit: 'reps', muscle_group: 'Peito', photo_count: 0, active: true };
  const regions = [...new Set(cache.exercises.map((e) => e.region).filter(Boolean))].sort();
  const el = {
    name: h('input', { value: v.name ?? '', maxlength: '80', required: true, readonly: !isNew }),
    group: h('select', {}, GROUPS.map((g) => h('option', { value: g, selected: g === v.muscle_group }, g))),
    unit: h('select', {}, Object.entries(UNITS).map(([k, l]) => h('option', { value: k, selected: k === v.unit }, l))),
    region: h('input', { value: v.region ?? '', maxlength: '40', list: 'regions-list', placeholder: 'ex.: peito-reto' }),
    active: h('input', { type: 'checkbox', checked: v.active }),
    photo0: h('input', { type: 'file', accept: 'image/*' }),
    photo1: h('input', { type: 'file', accept: 'image/*' }),
    noPhoto: h('input', { type: 'checkbox' }),
  };
  const level = (m) => (v.muscles?.includes(m) ? 'p' : v.secondary?.includes(m) ? 's' : '');
  const radios = {};
  const muscleRows = MUSCLES.map(([id, label]) => {
    const name = `mus-${id}`;
    const r = ['', 'p', 's'].map((val) => h('input', { type: 'radio', name, value: val, checked: level(id) === val, 'aria-label': `${label}: ${val === 'p' ? 'principal' : val === 's' ? 'secundário' : 'não trabalha'}` }));
    radios[id] = r;
    return h('tr', {}, h('td', {}, label), r.map((input) => h('td', {}, input)));
  });

  const preview = h('div', { class: 'photos' });
  const showCurrent = () => {
    if (!v.photo_count) return preview.replaceChildren(h('p', { class: 'muted small' }, 'Sem foto.'));
    const n = v.photo_count === 1 ? [0] : [0, 1];
    preview.replaceChildren(...n.map((i) => h('figure', {}, h('img', { src: photoUrl(v.photo_folder, v.photo_id, i), alt: '' }), h('figcaption', {}, i ? 'Final' : 'Inicial'))));
  };
  showCurrent();
  const previewNew = () => {
    const files = [el.photo0.files[0], el.photo1.files[0]].filter(Boolean);
    if (!files.length) return showCurrent();
    preview.replaceChildren(...files.map((f, i) => h('figure', {}, h('img', { src: URL.createObjectURL(f), alt: '' }), h('figcaption', {}, i ? 'Final (nova)' : 'Inicial (nova)'))));
  };
  el.photo0.addEventListener('change', previewNew);
  el.photo1.addEventListener('change', previewNew);

  const box = msgBox();
  const save = h('button', { class: 'btn dark', type: 'submit' }, isNew ? 'Criar exercício' : 'Salvar');
  return h(
    'form',
    {
      onsubmit: async (e) => {
        e.preventDefault();
        const name = el.name.value.trim().replace(/\s+/g, ' ');
        if (name.length < 2) return say(box, 'Dê um nome ao exercício.');
        if (isNew && cache.exercises.some((y) => norm(y.name) === norm(name))) return say(box, 'Já existe um exercício com esse nome.');
        const muscles = [];
        const secondary = [];
        for (const [id] of MUSCLES) {
          const val = radios[id].find((r) => r.checked)?.value;
          if (val === 'p') muscles.push(id);
          if (val === 's') secondary.push(id);
        }
        const row = { muscle_group: el.group.value, unit: el.unit.value, muscles, secondary, region: el.region.value.trim() || null, active: el.active.checked };
        save.disabled = true;
        try {
          const f0 = el.photo0.files[0];
          const f1 = el.photo1.files[0];
          if (el.noPhoto.checked) Object.assign(row, { photo_folder: null, photo_id: null, photo_count: 0 });
          else if (f1 && !f0) throw new Error('Para trocar as fotos, envie pelo menos a inicial.');
          else if (f0) {
            // Pasta nova a cada envio: o celular guarda as fotos em cache pelo endereço.
            const slug = norm(name).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60) || 'exercicio';
            const id = `${slug}-${Date.now().toString(36)}`;
            const files = [f0, f1].filter(Boolean);
            for (let i = 0; i < files.length; i++) {
              say(box, `Enviando foto ${i + 1} de ${files.length}…`, 'ok');
              const blob = await toJpeg(files[i]);
              const { error } = await sb.storage.from('exercise-images').upload(`painel/${id}/${i}.jpg`, blob, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false });
              if (error) throw error;
            }
            Object.assign(row, { photo_folder: 'painel', photo_id: id, photo_count: files.length });
          }
          say(box, 'Salvando…', 'ok');
          const q = isNew ? sb.from('exercises').insert({ name, ...row, source: 'painel' }) : sb.from('exercises').update(row).eq('name', v.name);
          const { data, error } = await q.select(EX_COLS).single();
          if (error) throw error;
          onSaved(data);
        } catch (err) {
          say(box, errText(err));
        } finally {
          save.disabled = false;
        }
      },
    },
    h('h2', {}, isNew ? 'Novo exercício' : v.name),
    isNew ? null : h('p', { class: 'muted small', style: 'margin-top:4px' }, `Fonte ${v.source} · alterado em ${when(v.updated_at)} · o nome não muda (é o que fica salvo nos treinos das pessoas)`),
    h(
      'div',
      { class: 'fgrid', style: 'margin-top:16px' },
      h('label', { class: 'wide' }, 'Nome', el.name),
      h('label', {}, 'Grupo', el.group),
      h('label', {}, 'A série mede', el.unit),
      h('label', { class: 'wide' }, 'Região (para sugerir trocas parecidas)', el.region, h('datalist', { id: 'regions-list' }, regions.map((r) => h('option', { value: r })))),
    ),
    h('h3', {}, 'Músculos (mapa de recuperação)'),
    h('div', { class: 'table-wrap' }, h('table', { class: 'muscles' }, h('thead', {}, h('tr', {}, h('th', {}, 'Músculo'), h('th', {}, 'Não'), h('th', {}, 'Principal'), h('th', {}, 'Secundário'))), h('tbody', {}, muscleRows))),
    h('h3', {}, 'Fotos'),
    preview,
    h('div', { class: 'fgrid', style: 'margin-top:12px' }, h('label', {}, 'Nova foto inicial', el.photo0), h('label', {}, 'Nova foto final (opcional)', el.photo1)),
    v.photo_count ? h('label', { class: 'check', style: 'margin-top:10px' }, el.noPhoto, 'Tirar as fotos deste exercício') : null,
    h('div', { style: 'margin-top:14px' }, h('label', { class: 'check' }, el.active, 'Ativo (aparece na lista do app)')),
    h('p', { class: 'muted small', style: 'margin-top:8px' }, 'Nada é apagado: desativado some da lista, mas os treinos antigos continuam com o nome e os músculos.'),
    box,
    h('div', { class: 'actions' }, save),
  );
}

// ---------- não encontrados ----------

let missOrder = 'd7';
async function viewMisses(body) {
  const since = new Date(Date.now() - 30 * 86400e3).toISOString().slice(0, 10);
  const week = new Date(Date.now() - 7 * 86400e3).toISOString().slice(0, 10);
  const [{ data: misses, error: e1 }, { data: ignored, error: e2 }] = await Promise.all([
    sb.from('food_misses').select('name,day,source,hits').gte('day', since).limit(20000),
    sb.from('food_miss_ignored').select('name'),
  ]);
  if (e1 || e2) throw e1 || e2;
  if (!cache.foods) cache.foods = await loadAll('foods', FOOD_COLS, 'id');
  const skip = new Set(ignored.map((x) => x.name));
  const agg = new Map();
  for (const m of misses) {
    if (skip.has(m.name)) continue;
    const a = agg.get(m.name) ?? { name: m.name, d7: 0, d30: 0, busca: 0, ia: 0 };
    a.d30 += m.hits;
    if (m.day >= week) a.d7 += m.hits;
    a[m.source] += m.hits;
    agg.set(m.name, a);
  }
  const done = () => {
    cache.overview = null;
  };
  const table = h('div');
  const render = () => {
    const rows = [...agg.values()].filter((a) => a[missOrder] > 0).sort((a, b) => b[missOrder] - a[missOrder] || b.d30 - a.d30).slice(0, 200);
    if (!rows.length) return table.replaceChildren(empty('Nada por aqui ainda', 'Quando alguém buscar um alimento que não existe, o nome aparece nesta lista (sem dizer quem buscou).'));
    table.replaceChildren(
      h(
        'div',
        { class: 'table-wrap' },
        h(
          'table',
          {},
          h('thead', {}, h('tr', {}, h('th', {}, 'Nome buscado'), h('th', { class: 'num' }, '7 dias'), h('th', { class: 'num' }, '30 dias'), h('th', {}, 'Onde'), h('th', {}, ''))),
          h(
            'tbody',
            {},
            rows.map((a) => {
              const cell = h('td', {});
              if (can('alimentos', true)) cell.append(
                h(
                  'div',
                  { class: 'row', style: 'gap:6px' },
                  h('button', { class: 'btn small dark', onclick: () => openNewFood({ name: a.name.charAt(0).toUpperCase() + a.name.slice(1) }) }, 'Criar alimento'),
                  h('button', { class: 'btn small', onclick: () => cell.append(aliasPicker(a.name, () => { agg.delete(a.name); done(); render(); toast('Apelido adicionado'); })) }, 'Virar apelido'),
                  h('button', {
                    class: 'btn small ghost',
                    onclick: async () => {
                      const { error } = await sb.from('food_miss_ignored').insert({ name: a.name });
                      if (error && error.code !== '23505') return toast(errText(error), true);
                      agg.delete(a.name);
                      done();
                      render();
                    },
                  }, 'Ignorar'),
                ),
              );
              const where = [a.busca ? `busca ${a.busca}` : '', a.ia ? `IA ${a.ia}` : ''].filter(Boolean).join(' · ');
              return h('tr', {}, h('td', {}, h('b', {}, a.name)), h('td', { class: 'num' }, a.d7), h('td', { class: 'num' }, a.d30), h('td', { class: 'small muted' }, where), cell);
            }),
          ),
        ),
      ),
    );
  };
  body.replaceChildren(
    h('div', { class: 'row' }, seg([['d7', 'Mais buscados em 7 dias'], ['d30', 'Em 30 dias']], missOrder, (v) => { missOrder = v; renderShell(); }, 'Período')),
    h('section', { class: 'card' }, h('p', { class: 'muted small', style: 'margin-bottom:10px' }, 'Só o nome digitado e quantas vezes, por dia. Não guarda quem buscou. "IA" = item que a IA reconheceu mas não achou no banco.'), table),
  );
  render();
}

/** Escolhe o alimento que vai ganhar o nome buscado como apelido. */
function aliasPicker(alias, onDone) {
  const box = msgBox();
  const { input, el } = searchBox('Buscar o alimento certo');
  input.value = alias;
  const list = h('ul', { class: 'list' });
  const render = () => {
    const terms = norm(input.value).split(/\s+/).filter(Boolean);
    const rows = terms.length ? cache.foods.filter((f) => f.active && matches(terms, f.name, (f.aliases ?? []).join(' '))).slice(0, 30) : [];
    list.replaceChildren(
      ...rows.map((f) =>
        h(
          'li',
          {},
          h(
            'button',
            {
              onclick: async () => {
                const aliases = [...new Set([...(f.aliases ?? []), alias])];
                const { data, error } = await sb.from('foods').update({ aliases }).eq('id', f.id).select(FOOD_COLS).single();
                if (error) return say(box, errText(error));
                const i = cache.foods.findIndex((x) => x.id === f.id);
                cache.foods[i] = data;
                // Já resolvido: sai da lista de não encontrados.
                await sb.from('food_miss_ignored').insert({ name: alias });
                onDone();
              },
            },
            f.name,
            h('span', { class: 'sub' }, `${Number(f.kcal)} kcal/100 g`),
          ),
        ),
      ),
    );
  };
  input.addEventListener('input', render);
  render();
  setTimeout(() => input.focus(), 0);
  return h('div', { class: 'picker' }, el, list, box);
}

route();
