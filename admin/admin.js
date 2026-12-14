// Painel do catálogo do UniHealth (alimentos e exercícios na nuvem, 1.5).
// Página estática: fala direto com o Supabase usando a chave pública (a mesma do app).
// Quem garante a segurança é o banco: só contas em app_admins, com verificação em duas etapas
// (aal2), conseguem gravar (função is_catalog_admin nas regras das tabelas e do Storage).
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
const $who = document.getElementById('who');
const $sair = document.getElementById('sair');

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
  for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}
const show = (...nodes) => $app.replaceChildren(...nodes);
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const msgBox = () => h('div', { class: 'msg', role: 'status', 'aria-live': 'polite' });
function say(box, text, kind = 'error') {
  box.className = `msg ${kind}`;
  box.textContent = text;
}
function errText(error) {
  if (!error) return 'Algo deu errado.';
  if (error.code === '23505') return 'Já existe um item com esse nome.';
  if (error.code === '23514') return 'Algum valor está fora do permitido (confira os números e os textos).';
  if (error.code === '42501' || /row-level security|permission/i.test(error.message ?? '')) return 'Sem permissão para gravar. Entre de novo com a verificação em duas etapas.';
  return error.message || 'Algo deu errado.';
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
const matches = (terms, ...texts) => {
  const hay = texts.map(norm).join(' | ');
  return terms.every((t) => hay.includes(t));
};

// ---------- entrada: login → duas etapas → permissão → painel ----------

let routing = 0;
async function route() {
  const my = ++routing;
  const { data } = await sb.auth.getSession();
  if (my !== routing) return;
  const session = data.session;
  if (!session) {
    $who.textContent = '';
    $sair.hidden = true;
    return viewLogin();
  }
  $who.textContent = session.user.email ?? '';
  $sair.hidden = false;
  const { data: aal, error: aalError } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
  if (my !== routing) return;
  if (aalError) return viewError(errText(aalError));
  if (aal.currentLevel !== 'aal2') {
    const { data: f, error } = await sb.auth.mfa.listFactors();
    if (my !== routing) return;
    if (error) return viewError(errText(error));
    const verified = (f.totp ?? []).filter((x) => x.status === 'verified');
    return verified.length ? viewChallenge(verified[0]) : viewEnroll(f.all ?? []);
  }
  const { data: ok, error } = await sb.rpc('is_catalog_admin');
  if (my !== routing) return;
  if (error) return viewError(errText(error));
  if (ok !== true) return viewDenied();
  return viewPanel();
}

sb.auth.onAuthStateChange((event) => {
  // Chamar o Supabase dentro deste aviso pode travar: agenda para logo depois.
  if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'MFA_CHALLENGE_VERIFIED') setTimeout(route, 0);
});
$sair.addEventListener('click', async () => {
  await sb.auth.signOut();
  route();
});

function viewError(text) {
  show(h('div', { class: 'card narrow stack' }, h('h1', {}, 'Não deu para abrir o painel'), h('p', { class: 'muted' }, text), h('button', { onclick: route }, 'Tentar de novo')));
}

function viewLogin() {
  const box = msgBox();
  const email = h('input', { type: 'email', autocomplete: 'username', required: true });
  const pass = h('input', { type: 'password', autocomplete: 'current-password', required: true });
  const form = h(
    'form',
    {
      class: 'stack',
      onsubmit: async (e) => {
        e.preventDefault();
        say(box, 'Entrando…', 'ok');
        const { error } = await sb.auth.signInWithPassword({ email: email.value.trim(), password: pass.value });
        if (error) say(box, error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : errText(error));
      },
    },
    h('label', {}, 'E-mail', email),
    h('label', {}, 'Senha', pass),
    h('button', { class: 'primary full', type: 'submit' }, 'Entrar'),
  );
  const google = h(
    'button',
    {
      class: 'full',
      type: 'button',
      onclick: async () => {
        const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${location.origin}/admin/` } });
        if (error) say(box, errText(error));
      },
    },
    'Entrar com Google',
  );
  show(h('div', { class: 'card narrow stack' }, h('h1', {}, 'Entrar no painel'), h('p', { class: 'muted small' }, 'Só para quem administra o catálogo do app.'), google, h('div', { class: 'or' }, 'ou'), form, box));
}

function codeForm(onCode, label = 'Confirmar') {
  const box = msgBox();
  const code = h('input', { inputmode: 'numeric', autocomplete: 'one-time-code', pattern: '[0-9]{6}', maxlength: '6', required: true, placeholder: '000000' });
  const btn = h('button', { class: 'primary full', type: 'submit' }, label);
  const form = h(
    'form',
    {
      class: 'stack',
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
  show(
    h(
      'div',
      { class: 'card narrow stack' },
      h('h1', {}, 'Verificação em duas etapas'),
      h('p', { class: 'muted small' }, 'Abra o app autenticador (Google Authenticator, Microsoft Authenticator, 1Password…) e digite o código do UniHealth.'),
      codeForm(async (code) => (await sb.auth.mfa.challengeAndVerify({ factorId: factor.id, code })).error),
    ),
  );
}

async function viewEnroll(allFactors) {
  // Cadastro que ficou pela metade atrapalha um novo: remove os não confirmados.
  for (const f of allFactors.filter((x) => x.status === 'unverified')) await sb.auth.mfa.unenroll({ factorId: f.id });
  const { data, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: `Painel ${new Date().toISOString().slice(0, 16)}` });
  if (error) return viewError(errText(error));
  show(
    h(
      'div',
      { class: 'card narrow stack' },
      h('h1', {}, 'Ative a verificação em duas etapas'),
      h('p', { class: 'muted small' }, 'Para mexer no catálogo, a conta precisa de um segundo passo. Escaneie o QR code com um app autenticador e digite o código que aparecer.'),
      h('img', { class: 'qr', src: data.totp.qr_code, alt: 'QR code para o app autenticador' }),
      h('p', { class: 'small muted center' }, 'Sem câmera? Digite esta chave no app: ', h('code', {}, data.totp.secret)),
      codeForm(async (code) => (await sb.auth.mfa.challengeAndVerify({ factorId: data.id, code })).error, 'Ativar e entrar'),
    ),
  );
}

function viewDenied() {
  show(
    h(
      'div',
      { class: 'card narrow stack' },
      h('h1', {}, 'Conta sem acesso ao painel'),
      h('p', { class: 'muted' }, 'Esta conta entrou, mas não está na lista de administradores do catálogo.'),
      h('button', { onclick: () => $sair.click() }, 'Entrar com outra conta'),
    ),
  );
}

// ---------- painel ----------

const state = { foods: null, exercises: null, tab: 'alimentos' };

function viewPanel() {
  const tabs = [
    ['alimentos', 'Alimentos', viewFoods],
    ['exercicios', 'Exercícios', viewExercises],
    ['faltando', 'Não encontrados', viewMisses],
  ];
  const body = h('div');
  const bar = h(
    'div',
    { class: 'tabs', role: 'tablist' },
    tabs.map(([id, label, view]) =>
      h('button', { role: 'tab', 'aria-selected': String(state.tab === id), onclick: () => { state.tab = id; viewPanel(); } }, label),
    ),
  );
  show(bar, body);
  const view = tabs.find(([id]) => id === state.tab)[2];
  view(body).catch((e) => body.replaceChildren(h('p', { class: 'msg error' }, errText(e))));
}
function goTo(tab, after) {
  state.tab = tab;
  viewPanel();
  if (after) setTimeout(after, 0);
}

// ---------- alimentos ----------

const FOOD_COLS = 'id,name,category,kcal,protein,fat,carbs,fiber,sodium,source,measure_label,measure_g,aliases,popular,active,updated_at';
let openFood = null; // função que abre o formulário (usada pela aba "Não encontrados")

async function viewFoods(body) {
  body.replaceChildren(h('p', { class: 'muted' }, 'Carregando alimentos…'));
  if (!state.foods) state.foods = await loadAll('foods', FOOD_COLS, 'id');
  const search = h('input', { type: 'search', placeholder: 'Buscar por nome ou apelido', 'aria-label': 'Buscar alimento' });
  const showOff = h('input', { type: 'checkbox' });
  const list = h('ul', { class: 'list' });
  const count = h('span', { class: 'muted small' });
  const panel = h('div', { class: 'card' }, h('p', { class: 'muted' }, 'Escolha um alimento na lista ou crie um novo.'));
  let current = null;

  const render = () => {
    const terms = norm(search.value).split(/\s+/).filter(Boolean);
    const rows = state.foods.filter((f) => (showOff.checked || f.active) && matches(terms, f.name, (f.aliases ?? []).join(' ')));
    count.textContent = `${rows.length} de ${state.foods.length}`;
    list.replaceChildren(
      ...rows.slice(0, 200).map((f) =>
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
    panel.replaceChildren(foodForm(f, (saved) => {
      const i = state.foods.findIndex((x) => x.id === saved.id);
      if (i >= 0) state.foods[i] = saved;
      else state.foods.push(saved);
      current = saved.id;
      render();
      edit(saved);
    }));
    panel.scrollIntoView({ block: 'nearest' });
  };
  openFood = (prefill) => edit(prefill ? { ...prefill, _new: true } : null);

  search.addEventListener('input', render);
  showOff.addEventListener('change', render);
  body.replaceChildren(
    h(
      'div',
      { class: 'split' },
      h(
        'div',
        {},
        h('div', { class: 'toolbar' }, search, h('button', { class: 'primary', onclick: () => edit(null) }, 'Novo alimento')),
        h('div', { class: 'toolbar' }, h('label', { class: 'check' }, showOff, 'Mostrar desativados'), count),
        list,
      ),
      panel,
    ),
  );
  render();
}

function foodForm(f, onSaved) {
  const isNew = !f || f._new;
  const v = f ?? {};
  const cats = [...new Set(state.foods.map((x) => x.category))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const listId = 'cats-list';
  const num = (value, attrs = {}) => h('input', { type: 'number', step: 'any', min: '0', value: value ?? '', ...attrs });
  const el = {
    name: h('input', { value: v.name ?? '', maxlength: '120', required: true }),
    category: h('input', { value: v.category ?? '', list: listId, maxlength: '80', required: true }),
    kcal: num(v.kcal, { max: '900', required: true }),
    protein: num(v.protein, { max: '100' }),
    fat: num(v.fat, { max: '100' }),
    carbs: num(v.carbs, { max: '100' }),
    fiber: num(v.fiber, { max: '100' }),
    sodium: num(v.sodium, { max: '40000' }),
    measureLabel: h('input', { value: v.measure_label ?? '', maxlength: '40', placeholder: 'ex.: fatia média' }),
    measureG: num(v.measure_g, { min: '1', max: '2000', placeholder: 'g' }),
    aliases: h('textarea', { placeholder: 'Um por linha. Ex.: frango grelhado' }, (v.aliases ?? []).join('\n')),
    popular: h('input', { type: 'checkbox', checked: v.popular }),
    active: h('input', { type: 'checkbox', checked: isNew || v.active }),
  };
  const box = msgBox();
  const save = h('button', { class: 'primary', type: 'submit' }, isNew ? 'Criar alimento' : 'Salvar');
  const toNum = (input) => (input.value.trim() === '' ? null : Number(input.value));

  const form = h(
    'form',
    {
      onsubmit: async (e) => {
        e.preventDefault();
        const ml = el.measureLabel.value.trim();
        const mg = toNum(el.measureG);
        if (!!ml !== (mg !== null)) return say(box, 'A medida caseira precisa do nome e dos gramas (ou deixe os dois vazios).');
        const aliases = [...new Set(el.aliases.value.split('\n').map((x) => x.trim()).filter((x) => x.length >= 2))];
        const row = {
          name: el.name.value.trim(),
          category: el.category.value.trim(),
          kcal: toNum(el.kcal),
          protein: toNum(el.protein),
          fat: toNum(el.fat),
          carbs: toNum(el.carbs),
          fiber: toNum(el.fiber),
          sodium: toNum(el.sodium),
          measure_label: ml || null,
          measure_g: ml ? mg : null,
          aliases,
          popular: el.popular.checked,
          active: el.active.checked,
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
    isNew ? null : h('p', { class: 'muted small' }, `Id ${v.id} · fonte ${v.source} · alterado em ${new Date(v.updated_at).toLocaleString('pt-BR')}`),
    h(
      'div',
      { class: 'grid' },
      h('label', { class: 'wide' }, 'Nome (como na TACO: "Alimento, tipo, preparo")', el.name),
      h('label', { class: 'wide' }, 'Categoria', el.category, h('datalist', { id: listId }, cats.map((c) => h('option', { value: c })))),
    ),
    h('h3', {}, 'Por 100 g'),
    h(
      'div',
      { class: 'grid' },
      h('label', {}, 'Calorias (kcal)', el.kcal),
      h('label', {}, 'Proteína (g)', el.protein),
      h('label', {}, 'Carboidrato (g)', el.carbs),
      h('label', {}, 'Gordura (g)', el.fat),
      h('label', {}, 'Fibra (g)', el.fiber),
      h('label', {}, 'Sódio (mg)', el.sodium),
    ),
    h('h3', {}, 'Medida caseira extra (opcional)'),
    h('div', { class: 'grid' }, h('label', {}, 'Nome da medida', el.measureLabel), h('label', {}, 'Gramas', el.measureG)),
    h('h3', {}, 'Apelidos na busca'),
    el.aliases,
    h('div', { class: 'row', style: 'margin-top:12px' }, h('label', { class: 'check' }, el.popular, 'Popular (sobe na busca)'), h('label', { class: 'check' }, el.active, 'Ativo (aparece no app)')),
    h('p', { class: 'muted small' }, 'Nada é apagado: para tirar um alimento do app, desmarque "Ativo". O histórico das pessoas continua funcionando.'),
    box,
    h('div', { class: 'actions' }, save),
  );
  return form;
}

// ---------- exercícios ----------

const EX_COLS = 'name,muscle_group,unit,muscles,secondary,region,photo_folder,photo_id,photo_count,source,active,updated_at';

async function viewExercises(body) {
  body.replaceChildren(h('p', { class: 'muted' }, 'Carregando exercícios…'));
  if (!state.exercises) state.exercises = await loadAll('exercises', EX_COLS, 'name');
  const search = h('input', { type: 'search', placeholder: 'Buscar exercício', 'aria-label': 'Buscar exercício' });
  const group = h('select', { 'aria-label': 'Grupo' }, h('option', { value: '' }, 'Todos os grupos'), GROUPS.map((g) => h('option', { value: g }, g)));
  const noPhoto = h('input', { type: 'checkbox' });
  const showOff = h('input', { type: 'checkbox' });
  const list = h('ul', { class: 'list' });
  const count = h('span', { class: 'muted small' });
  const panel = h('div', { class: 'card' }, h('p', { class: 'muted' }, 'Escolha um exercício na lista ou crie um novo.'));
  let current = null;

  const render = () => {
    const terms = norm(search.value).split(/\s+/).filter(Boolean);
    const rows = state.exercises.filter(
      (x) => (showOff.checked || x.active) && (!group.value || x.muscle_group === group.value) && (!noPhoto.checked || !x.photo_count) && matches(terms, x.name),
    );
    count.textContent = `${rows.length} de ${state.exercises.length}`;
    list.replaceChildren(
      ...rows.slice(0, 300).map((x) =>
        h(
          'li',
          {},
          h(
            'button',
            { 'aria-current': String(current === x.name), onclick: () => edit(x) },
            h('span', { class: x.active ? '' : 'off' }, x.name),
            x.photo_count ? null : h('span', { class: 'tag grey' }, 'sem foto'),
            h('span', { class: 'sub' }, `${x.muscle_group} · ${UNITS[x.unit]}${x.muscles?.length ? ` · ${x.muscles.map((m) => MUSCLES.find((y) => y[0] === m)?.[1] ?? m).join(', ')}` : ''}`),
          ),
        ),
      ),
    );
  };
  const edit = (x) => {
    current = x?.name ?? null;
    render();
    panel.replaceChildren(exerciseForm(x, (saved) => {
      const i = state.exercises.findIndex((y) => y.name === saved.name);
      if (i >= 0) state.exercises[i] = saved;
      else state.exercises.push(saved);
      render();
      edit(saved);
    }));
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
        h('div', { class: 'toolbar' }, search, h('button', { class: 'primary', onclick: () => edit(null) }, 'Novo exercício')),
        h('div', { class: 'toolbar' }, group, h('label', { class: 'check' }, noPhoto, 'Só sem foto'), h('label', { class: 'check' }, showOff, 'Desativados'), count),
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
  const regions = [...new Set(state.exercises.map((e) => e.region).filter(Boolean))].sort();
  const el = {
    name: h('input', { value: v.name ?? '', maxlength: '80', required: true, readonly: !isNew }),
    group: h('select', {}, GROUPS.map((g) => h('option', { value: g, selected: g === v.muscle_group }, g))),
    unit: h('select', {}, Object.entries(UNITS).map(([k, l]) => h('option', { value: k, selected: k === v.unit }, l))),
    region: h('input', { value: v.region ?? '', maxlength: '40', list: 'regions-list', placeholder: 'ex.: peito-reto ou m:chest' }),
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
  const save = h('button', { class: 'primary', type: 'submit' }, isNew ? 'Criar exercício' : 'Salvar');
  const form = h(
    'form',
    {
      onsubmit: async (e) => {
        e.preventDefault();
        const name = el.name.value.trim().replace(/\s+/g, ' ');
        if (name.length < 2) return say(box, 'Dê um nome ao exercício.');
        if (isNew && state.exercises.some((y) => norm(y.name) === norm(name))) return say(box, 'Já existe um exercício com esse nome.');
        const muscles = [];
        const secondary = [];
        for (const [id] of MUSCLES) {
          const val = radios[id].find((r) => r.checked)?.value;
          if (val === 'p') muscles.push(id);
          if (val === 's') secondary.push(id);
        }
        const row = {
          muscle_group: el.group.value,
          unit: el.unit.value,
          muscles,
          secondary,
          region: el.region.value.trim() || null,
          active: el.active.checked,
        };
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
    isNew ? null : h('p', { class: 'muted small' }, `Fonte ${v.source} · alterado em ${new Date(v.updated_at).toLocaleString('pt-BR')} · o nome não muda (é o que fica salvo nos treinos das pessoas)`),
    h(
      'div',
      { class: 'grid' },
      h('label', { class: 'wide' }, 'Nome', el.name),
      h('label', {}, 'Grupo', el.group),
      h('label', {}, 'A série mede', el.unit),
      h('label', { class: 'wide' }, 'Região (para sugerir trocas parecidas)', el.region, h('datalist', { id: 'regions-list' }, regions.map((r) => h('option', { value: r })))),
    ),
    h('h3', {}, 'Músculos (mapa de recuperação)'),
    h('table', { class: 'muscles' }, h('thead', {}, h('tr', {}, h('th', {}, 'Músculo'), h('th', {}, 'Não'), h('th', {}, 'Principal'), h('th', {}, 'Secundário'))), h('tbody', {}, muscleRows)),
    h('h3', {}, 'Fotos'),
    preview,
    h('div', { class: 'grid', style: 'margin-top:10px' }, h('label', {}, 'Nova foto inicial', el.photo0), h('label', {}, 'Nova foto final (opcional)', el.photo1)),
    v.photo_count ? h('label', { class: 'check', style: 'margin-top:8px' }, el.noPhoto, 'Tirar as fotos deste exercício') : null,
    h('label', { class: 'check', style: 'margin-top:12px' }, el.active, 'Ativo (aparece na lista do app)'),
    h('p', { class: 'muted small' }, 'Nada é apagado: desativado some da lista, mas os treinos antigos continuam com o nome e os músculos.'),
    box,
    h('div', { class: 'actions' }, save),
  );
  return form;
}

// ---------- não encontrados ----------

async function viewMisses(body) {
  body.replaceChildren(h('p', { class: 'muted' }, 'Carregando…'));
  const since = new Date(Date.now() - 30 * 86400e3).toISOString().slice(0, 10);
  const week = new Date(Date.now() - 7 * 86400e3).toISOString().slice(0, 10);
  const [{ data: misses, error: e1 }, { data: ignored, error: e2 }] = await Promise.all([
    sb.from('food_misses').select('name,day,source,hits').gte('day', since).limit(20000),
    sb.from('food_miss_ignored').select('name'),
  ]);
  if (e1 || e2) throw e1 || e2;
  if (!state.foods) state.foods = await loadAll('foods', FOOD_COLS, 'id');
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
  let order = 'd7';
  const table = h('div');
  const render = () => {
    const rows = [...agg.values()].filter((a) => a[order] > 0).sort((a, b) => b[order] - a[order] || b.d30 - a.d30).slice(0, 200);
    if (!rows.length) return table.replaceChildren(h('p', { class: 'muted' }, 'Nada por aqui ainda. Quando alguém buscar um alimento que não existe, o nome aparece nesta lista (sem dizer quem buscou).'));
    table.replaceChildren(
      h(
        'table',
        {},
        h('thead', {}, h('tr', {}, h('th', {}, 'Nome buscado'), h('th', { class: 'num' }, '7 dias'), h('th', { class: 'num' }, '30 dias'), h('th', {}, 'Onde'), h('th', {}, ''))),
        h(
          'tbody',
          {},
          rows.map((a) => {
            const cell = h('td', {});
            const actions = h(
              'div',
              { class: 'row' },
              h('button', { onclick: () => goTo('alimentos', () => openFood?.({ name: a.name.charAt(0).toUpperCase() + a.name.slice(1) })) }, 'Criar alimento'),
              h('button', { onclick: () => cell.append(aliasPicker(a.name, () => { agg.delete(a.name); render(); })) }, 'Virar apelido'),
              h('button', {
                class: 'danger',
                onclick: async () => {
                  const { error } = await sb.from('food_miss_ignored').insert({ name: a.name });
                  if (error && error.code !== '23505') return alert(errText(error));
                  agg.delete(a.name);
                  render();
                },
              }, 'Ignorar'),
            );
            cell.append(actions);
            const where = [a.busca ? `busca ${a.busca}` : '', a.ia ? `IA ${a.ia}` : ''].filter(Boolean).join(' · ');
            return h('tr', {}, h('td', {}, a.name), h('td', { class: 'num' }, a.d7), h('td', { class: 'num' }, a.d30), h('td', { class: 'small muted' }, where), cell);
          }),
        ),
      ),
    );
  };
  const sel = h('select', { 'aria-label': 'Período', onchange: (e) => { order = e.target.value; render(); } }, h('option', { value: 'd7' }, 'Mais buscados em 7 dias'), h('option', { value: 'd30' }, 'Mais buscados em 30 dias'));
  body.replaceChildren(
    h(
      'div',
      { class: 'card' },
      h('h2', {}, 'Alimentos que as pessoas procuraram e não acharam'),
      h('p', { class: 'muted small' }, 'Só o nome digitado e quantas vezes, por dia. Não guarda quem buscou. "IA" = item que a IA reconheceu mas não achou no banco.'),
      h('div', { class: 'toolbar' }, sel),
      table,
    ),
  );
  render();
}

/** Escolhe o alimento que vai ganhar o nome buscado como apelido. */
function aliasPicker(alias, onDone) {
  const box = msgBox();
  const input = h('input', { type: 'search', placeholder: 'Buscar o alimento certo', value: alias });
  const list = h('ul', { class: 'list' });
  const render = () => {
    const terms = norm(input.value).split(/\s+/).filter(Boolean);
    const rows = terms.length ? state.foods.filter((f) => f.active && matches(terms, f.name, (f.aliases ?? []).join(' '))).slice(0, 30) : [];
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
                const i = state.foods.findIndex((x) => x.id === f.id);
                state.foods[i] = data;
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
  return h('div', { class: 'picker' }, input, list, box);
}

route();
