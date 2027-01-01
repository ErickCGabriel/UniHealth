// Páginas /calorias/<alimento>/ e o índice /calorias/ (pedido do marketing, 18/11/2026).
//
// Os valores NÃO são digitados aqui: este arquivo roda o mesmo código do app (unihealth/src/lib/foods.ts),
// com a mesma base TACO (unihealth/src/data/foods-taco.json), as mesmas medidas caseiras (measuresFor)
// e o mesmo arredondamento (foodTotals). Mudou no app, muda aqui no próximo `node build.mjs`.
//
// INDEXAR = false: as páginas saem com noindex até o Erick liberar (depois da 1.3 nas lojas).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { GRUPOS, NOVOS } from './calorias-alimentos.mjs';
import { buildRefeicoes, refeicoesCom } from './calorias-refeicoes.mjs';
import { buildFerramentasCalorias } from './calorias-ferramentas.mjs';

const INDEXAR = true;

const APP = new URL('../unihealth/', import.meta.url);
// Formato de link de campanha da Apple (a App Store só lê pt e ct; o utm vai junto para o nosso controle).
const APP_STORE = 'https://apps.apple.com/app/apple-store/id6821770645';
const PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.erickgabriel.unihealth';
// Atribuição da App Store: ct = campanha; pt = provider token da App Store Connect (o Erick passa). Vazio = não vai no link.
const APP_STORE_PT = '129599074';

/** Carrega o foods.ts do app (TypeScript) transpilando na hora com o TypeScript do próprio app. */
async function loadAppFoods() {
  const ts = createRequire(new URL('package.json', APP))('typescript');
  const src = readFileSync(new URL('src/lib/foods.ts', APP), 'utf8');
  let js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  const json = new URL('src/data/foods-taco.json', APP).href;
  if (!js.includes("from '@/data/foods-taco.json'")) throw new Error('foods.ts mudou: revise calorias.mjs');
  js = js.replace("from '@/data/foods-taco.json'", `from '${json}' with { type: 'json' }`);
  // 1.5: o app aplica por cima da cópia o que o painel mudou (cache do celular). Aqui não há cache: vale a cópia do app.
  js = js.replace(/import \{ readCatalogCache \} from '@\/lib\/catalog-cache';/, 'const readCatalogCache = () => ({ rows: [] });');
  if (/from '@\//.test(js)) throw new Error('foods.ts tem um import novo: revise calorias.mjs');
  const dir = new URL('./.cache/', import.meta.url);
  mkdirSync(dir, { recursive: true });
  const out = new URL('foods.mjs', dir);
  writeFileSync(out, js);
  return import(`${out.href}?v=${Date.now()}`);
}

// Cada página: o nome no H1, os itens da TACO (pelo nome exato da TACO) e o texto próprio.
const PRIMEIROS = [
  {
    slug: 'ovo',
    grupo: 'carnes',
    nome: 'ovo',
    titulo: 'Ovo',
    taco: ['Ovo, de galinha, inteiro, cozido/10minutos', 'Ovo, de galinha, inteiro, frito'],
    texto: [
      'O ovo de galinha aparece no café da manhã, em lanches e como acompanhamento do almoço, cozido, mexido ou frito.',
      'Cozido, ele fica com valores bem próximos aos do ovo cru. Frito, absorve parte do óleo da frigideira, e a gordura e as calorias sobem.',
      'A tabela considera um ovo inteiro de tamanho médio, com cerca de 50 g.',
    ],
    rel: ['pao-frances', 'frango', 'aveia'],
  },
  {
    slug: 'pao-frances',
    grupo: 'graos',
    nome: 'pão francês',
    titulo: 'Pão francês',
    taco: ['Pão, trigo, francês'],
    texto: [
      'O pão francês é presença comum no café da manhã e no lanche da tarde, puro, na chapa ou recheado.',
      'A tabela considera uma unidade de cerca de 50 g, só o pão. O que vai dentro, como manteiga, queijo ou presunto, soma à parte.',
    ],
    rel: ['ovo', 'banana', 'aveia'],
  },
  {
    slug: 'banana',
    grupo: 'frutas',
    nome: 'banana',
    titulo: 'Banana',
    taco: ['Banana, prata, crua', 'Banana, nanica, crua'],
    texto: [
      'A banana é uma das frutas mais consumidas no Brasil: crua, amassada com aveia, assada ou batida em vitamina.',
      'Prata e nanica são as variedades mais comuns e têm valores próximos. A unidade média considerada tem cerca de 70 g, sem a casca.',
    ],
    rel: ['maca', 'laranja', 'aveia'],
  },
  {
    slug: 'arroz',
    grupo: 'graos',
    nome: 'arroz',
    titulo: 'Arroz',
    taco: ['Arroz, tipo 1, cozido', 'Arroz, integral, cozido'],
    texto: [
      'O arroz cozido é a base do prato do dia a dia, quase sempre ao lado do feijão.',
      'Os valores são do arroz já cozido. Cru, ele pesa bem menos para a mesma porção, porque absorve água no cozimento, e por isso tem mais calorias por grama.',
      'O integral cozido tem valores próximos aos do branco tipo 1.',
    ],
    rel: ['feijao', 'frango', 'batata-doce'],
  },
  {
    slug: 'laranja',
    grupo: 'frutas',
    nome: 'laranja',
    titulo: 'Laranja',
    taco: ['Laranja, pêra, crua', 'Laranja, baía, crua'],
    texto: [
      'A laranja costuma ser comida em gomos, como sobremesa ou lanche, ou espremida no suco.',
      'Pêra e baía estão entre as variedades mais vendidas. A tabela considera a fruta crua, sem casca. O suco tem valores diferentes da fruta inteira.',
    ],
    rel: ['banana', 'maca', 'aveia'],
  },
  {
    slug: 'maca',
    grupo: 'frutas',
    nome: 'maçã',
    titulo: 'Maçã',
    taco: ['Maçã, Fuji, com casca, crua', 'Maçã, Argentina, com casca, crua'],
    texto: [
      'A maçã é prática para levar e comer crua, com casca, no lanche ou depois das refeições. Também aparece assada e em sobremesas.',
      'Fuji e Argentina são variedades comuns no mercado brasileiro. A unidade média considerada tem cerca de 130 g.',
    ],
    rel: ['banana', 'laranja', 'aveia'],
  },
  {
    slug: 'batata-doce',
    grupo: 'legumes',
    nome: 'batata-doce',
    titulo: 'Batata-doce',
    taco: ['Batata, doce, cozida', 'Batata, doce, crua'],
    // A crua entra só para comparar (100 g); o destaque é a cozida, que é como se come.
    comparar: ['Batata, doce, crua'],
    texto: [
      'A batata-doce costuma ser comida cozida ou assada, como acompanhamento do almoço ou do jantar.',
      'Cozida, ela ganha água e fica com menos calorias por grama do que crua. A unidade média considerada, já cozida, tem cerca de 130 g. A crua aparece no fim da página só em 100 g, para comparar.',
    ],
    rel: ['frango', 'arroz', 'feijao'],
  },
  {
    slug: 'frango',
    grupo: 'carnes',
    nome: 'frango',
    titulo: 'Frango',
    taco: ['Frango, peito, sem pele, grelhado', 'Frango, peito, sem pele, cozido'],
    // Rótulo na página (o nome exato da TACO continua na resposta do topo).
    rotulos: { 'Frango, peito, sem pele, grelhado': 'Frango, peito sem pele, grelhado', 'Frango, peito, sem pele, cozido': 'Frango, peito sem pele, cozido' },
    texto: [
      'O peito de frango aparece grelhado, cozido ou desfiado em refeições, saladas e recheios.',
      'Os valores são do peito sem pele, já preparado. Com pele, a gordura e as calorias sobem. O pedaço pequeno considerado tem cerca de 60 g.',
    ],
    rel: ['arroz', 'feijao', 'batata-doce'],
  },
  {
    slug: 'feijao',
    grupo: 'graos',
    nome: 'feijão',
    titulo: 'Feijão',
    taco: ['Feijão, carioca, cozido', 'Feijão, preto, cozido'],
    texto: [
      'O feijão cozido é o par clássico do arroz no prato brasileiro, servido em concha, com ou sem caldo.',
      'Carioca e preto têm valores muito parecidos. Os números são do grão cozido, sem carnes ou linguiça no preparo, que mudam bastante o total.',
    ],
    rel: ['arroz', 'frango', 'ovo'],
  },
  {
    slug: 'aveia',
    grupo: 'graos',
    nome: 'aveia',
    titulo: 'Aveia',
    taco: ['Aveia, flocos, crua'],
    texto: [
      'A aveia em flocos costuma ir crua sobre frutas e iogurte, batida em vitamina ou cozida em mingau.',
      'Por ser seca, tem mais calorias por grama do que alimentos cozidos. A tabela mostra a colher de sopa, de cerca de 10 g, e os valores são da aveia pura, sem leite ou açúcar.',
    ],
    rel: ['banana', 'maca', 'ovo'],
  },
];

const ALIMENTOS = [...PRIMEIROS, ...NOVOS];

// Data da última mudança nos números ou nos textos (aparece em cada página). Mudou algo aqui, mude a data.
const ATUALIZADO = '1º de janeiro de 2027';

const FONTE =
  'Dados por 100 g da Tabela Brasileira de Composição de Alimentos (TACO), 4ª ed., NEPA/UNICAMP, 2011. As medidas caseiras não são da TACO: usam o peso médio estimado pelo UniHealth. Valores médios estimados. Não substitui orientação de nutricionista.';

const lojas = (slug, origem) => {
  const apple = `${APP_STORE_PT ? `pt=${APP_STORE_PT}&` : ''}ct=${`site-${origem}-${slug}`.slice(0, 30)}&mt=8`;
  // O Google Play só lê a campanha dentro do referrer. O assets/medir.js troca os dois links quando sabe a origem da visita.
  const referrer = encodeURIComponent(`utm_source=site&utm_medium=site&utm_campaign=${origem}-${slug}`);
  return { ios: `${APP_STORE}?${apple}`, android: `${PLAY_STORE}&referrer=${referrer}` };
};

export const baixar = (slug, { origem = 'calorias', titulo = 'Registre em 2 toques no UniHealth.' } = {}) => {
  const l = lojas(slug, origem);
  return `
    <div class="box accent cta-calorias">
      <p><strong>${titulo}</strong> Grátis para baixar, com anúncios e planos pagos opcionais.</p>
      <div class="cta">
        <a class="btn so-ios" href="${l.ios}" data-loja="ios">Baixar para iPhone</a>
        <a class="btn so-android" href="${l.android}" data-loja="android">Baixar para Android</a>
      </div>
    </div>`;
};

export async function buildCalorias({ page, esc, SITE }) {
  const { foods, measuresFor, foodTotals } = await loadAppFoods();
  // Rótulo e gramas vêm do app (measuresFor); aqui só vira "1 unidade (50 g)" ou "100 g".
  // Rótulo que já tem parênteses não ganha um segundo: "1 lata (350 ml)", "1 colher de sopa (ralado, 12 g)".
  const medida = (m) => {
    if (m.label === '100 g') return '100 g';
    const [, nome, dentro] = m.label.match(/^(.*) \((.*)\)$/) ?? [];
    if (nome) return dentro === `${m.g} ml` ? `1 ${m.label}` : `1 ${nome} (${dentro}, ${m.g}\u00a0g)`;
    if (m.label === '10 uvas') return `10 unidades (${m.g}\u00a0g)`;
    return `1 ${m.label} (${m.g}\u00a0g)`;
  };
  // Macros com uma casa decimal abaixo de 10 g (0,4 g não vira 0 g). As calorias usam o arredondamento do app.
  const macro = (por100, g) => {
    const v = ((por100 ?? 0) * g) / 100;
    const uma = Math.round(v * 10 + 1e-9) / 10;
    return uma < 10 ? uma : Math.round(v + 1e-9);
  };
  const byName = new Map(foods.map((f) => [f.n, f]));
  const fmt = (n) => n.toLocaleString('pt-BR');

  // Linhas da tabela: cada item da TACO com as medidas que o app oferece para ele.
  const dados = ALIMENTOS.map((a) => {
    const itens = a.taco.map((n) => {
      const f = byName.get(n);
      if (!f) throw new Error(`Não achei na TACO do app: ${n}`);
      if (f.s) throw new Error(`${n} não é da TACO`);
      // Medida caseira de 100 g repete a linha "100 g" (ex.: bife/filé médio do frango) e sai da página,
      // a não ser que seja a única: aí ela dá nome à linha ("1 unidade média (100 g)").
      const todas = measuresFor(f);
      const outras = todas.filter((m) => m.g !== 100);
      const medidas = outras.length ? [...outras, todas.at(-1)] : [todas[0]];
      const linhas = medidas.map((m) => ({
        medida: medida(m),
        g: m.g,
        kcal: foodTotals(f, m.g).kcal,
        protein: macro(f.p, m.g),
        carbs: macro(f.cb, m.g),
        fat: macro(f.f, m.g),
      }));
      return { nome: f.n, rotulo: a.rotulos?.[n] ?? f.n, linhas, comparar: (a.comparar ?? []).includes(n) };
    });
    if (itens[0].linhas[0].medida === '100 g') throw new Error(`${a.slug} não tem medida caseira`);
    return { ...a, itens };
  });
  const porSlug = new Map(dados.map((d) => [d.slug, d]));
  if (porSlug.size !== dados.length) throw new Error('Há alimentos com o mesmo endereço');
  // Sem "rel" escrito à mão, a página indica os três seguintes do mesmo grupo (em círculo: toda página recebe links).
  const relacionados = (d) => {
    if (d.rel) return d.rel;
    const grupo = dados.filter((x) => x.grupo === d.grupo);
    const i = grupo.indexOf(d);
    return [1, 2, 3].map((n) => grupo[(i + n) % grupo.length].slug);
  };
  const tem = (t) => (t.medida.startsWith('1 ') ? 'tem' : 'têm');
  // A primeira medida do primeiro item é a "porção típica" (resposta curta e índice).
  const tipica = (d) => ({ item: d.itens[0].nome, ...d.itens[0].linhas[0] });

  // Título com a resposta: "Kiwi: quantas calorias tem? Cerca de 38 kcal por unidade". A marca só entra se couber (70).
  const titulo = (d, t) => {
    const nome = t.medida.replace(/ \([^)]*\)$/, '');
    const por = nome.startsWith('1 ') ? `por ${nome.slice(2)}` : `em ${nome}`;
    const texto = `${d.titulo}: quantas calorias tem? Cerca de ${fmt(t.kcal)} kcal ${por}`;
    return `${texto} · UniHealth`.length <= 70 ? `${texto} · UniHealth` : texto;
  };

  // "1 unidade de kiwi (75 g)"; a clara não vira "1 clara de clara de ovo".
  const porcao = (d, t) => {
    const [, nome, gramas] = t.medida.match(/^(.*?)( \(.*\))$/);
    return `${d.nome.startsWith(nome.slice(2)) ? `1 ${d.nome}` : `${nome} de ${d.nome}`}${gramas}`;
  };

  // "3 unidades médias", "2 colheres de sopa cheias": plural da medida do app, para a tabela por quantidade.
  const PLURAIS = {
    unidade: 'unidades', 'unidade média': 'unidades médias', fatia: 'fatias', 'fatia média': 'fatias médias', clara: 'claras',
    'colher de sopa': 'colheres de sopa', 'colher de sopa cheia': 'colheres de sopa cheias', 'colher de chá': 'colheres de chá',
    'concha média': 'conchas médias', 'pedaço pequeno': 'pedaços pequenos', 'pedaço médio': 'pedaços médios', punhado: 'punhados',
    copo: 'copos', lata: 'latas', pote: 'potes', 'xícara de café': 'xícaras de café', 'barra pequena': 'barras pequenas',
    'porção pequena': 'porções pequenas', 'prato de sobremesa': 'pratos de sobremesa',
  };
  const quantidades = (d) => {
    const f = byName.get(d.itens[0].nome);
    const t = tipica(d);
    const linha = (rotulo, g) => ({ medida: rotulo, g, kcal: foodTotals(f, g).kcal, protein: macro(f.p, g), carbs: macro(f.cb, g), fat: macro(f.f, g) });
    const [, nome] = t.medida.match(/^1 (.*?) \(/) ?? [];
    if (nome && !PLURAIS[nome]) throw new Error(`Sem plural: ${nome}`);
    const ml = /\d ml\)/.test(t.medida);
    const vezes = nome ? [2, 3, 4].map((n) => linha(`${n} ${PLURAIS[nome]} (${n * t.g}${ml ? ' ml' : '\u00a0g'})`, n * t.g)) : [linha(`20 unidades (100\u00a0g)`, 100)];
    const usados = new Set([t.g, ...vezes.map((v) => v.g)]);
    const gramas = ml || ['gorduras', 'doces'].includes(d.grupo) ? [] : [50, 100, 150, 200].filter((g) => !usados.has(g)).map((g) => linha(`${g} g`, g));
    return [linha(t.medida, t.g), ...vezes, ...gramas];
  };
  const linhasTabela = (linhas) =>
    linhas.map((l) => `<tr><th scope="row">${esc(l.medida)}</th><td>${fmt(l.kcal)}</td><td>${fmt(l.protein)} g</td><td>${fmt(l.carbs)} g</td><td>${fmt(l.fat)} g</td></tr>`).join('\n          ');

  const tabela = (it) => `
    ${it.comparar ? `<h3>Para comparar: ${esc(it.rotulo)}</h3>` : `<h2>${esc(it.rotulo)}</h2>`}
    <div class="tabela-wrap">
      <table class="tabela-nutri">
        <thead><tr><th scope="col">Medida</th><th scope="col">kcal</th><th scope="col">Proteína</th><th scope="col">Carboidrato</th><th scope="col">Gordura</th></tr></thead>
        <tbody>
          ${linhasTabela(it.linhas)}
        </tbody>
      </table>
    </div>`;

  for (const d of dados) {
    const t = tipica(d);
    const pergunta = `Quantas calorias tem ${d.nome}?`;
    const resposta = `${t.medida} de ${d.nome} (${t.item}, na TACO) ${tem(t)} cerca de ${t.kcal} kcal, ${fmt(t.protein)} g de proteína, ${fmt(t.carbs)} g de carboidrato e ${fmt(t.fat)} g de gordura.`;
    const cem = d.itens[0].linhas.find((l) => l.g === 100) ?? { protein: macro(byName.get(t.item).p, 100) };
    const perguntaProteina = `Quanta proteína tem ${d.nome}?`;
    const respostaProteina = `${porcao(d, t).replace(/^./, (c) => c.toUpperCase())} ${tem(t)} cerca de ${fmt(t.protein)} g de proteína.${t.g === 100 ? '' : ` Em 100 g, são cerca de ${fmt(cem.protein)} g.`}`;
    const qtd = quantidades(d);
    const url = `${SITE}/calorias/${d.slug}/`;
    const ld = [
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          { '@type': 'Question', name: pergunta, acceptedAnswer: { '@type': 'Answer', text: resposta } },
          { '@type': 'Question', name: perguntaProteina, acceptedAnswer: { '@type': 'Answer', text: respostaProteina } },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Calorias dos alimentos', item: `${SITE}/calorias/` },
          { '@type': 'ListItem', position: 3, name: d.titulo, item: url },
        ],
      },
    ];
    page({
      file: `calorias/${d.slug}/index.html`,
      title: titulo(d, t),
      description: `${porcao(d, t)} ${tem(t)} cerca de ${t.kcal} kcal. Tabela por medida caseira com base na TACO. Valores estimados.`,
      noindex: !INDEXAR,
      head: `<link rel="canonical" href="${url}">\n${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}`,
      body: `
<div class="doc calorias">
  <div class="wrap">
    <nav class="migalhas mono" aria-label="Você está em"><a href="/">Início</a> / <a href="/calorias/">Calorias</a> / <span aria-current="page">${esc(d.titulo)}</span></nav>
    <h1>${esc(pergunta)}</h1>
    <p class="resposta">${esc(resposta)}</p>${d.ingles ? `\n    <p lang="en">${esc(d.ingles(t))}</p>` : ''}
    ${tabela(d.itens[0])}
${baixar(d.slug)}
    ${d.texto.map((p) => `<p>${esc(p)}</p>`).join('\n    ')}
    <h2>${esc(d.titulo)}: calorias por quantidade</h2>
    <div class="tabela-wrap">
      <table class="tabela-nutri">
        <thead><tr><th scope="col">Quantidade</th><th scope="col">kcal</th><th scope="col">Proteína</th><th scope="col">Carboidrato</th><th scope="col">Gordura</th></tr></thead>
        <tbody>
          ${linhasTabela(qtd)}
        </tbody>
      </table>
    </div>
    <p>Comeu junto com outra coisa? <a href="/calorias/calculadora/">Some o prato inteiro na calculadora</a>.</p>
    <h2>${esc(perguntaProteina)}</h2>
    <p>${esc(respostaProteina)}</p>
    ${d.itens.slice(1).map(tabela).join('\n')}
    <p class="fonte">${esc(FONTE)} Atualizado em ${ATUALIZADO}.</p>

    <h2>Veja também</h2>
    <ul class="relacionados">
      ${relacionados(d).map((s) => `<li><a href="/calorias/${s}/">Calorias de ${esc(porSlug.get(s).nome)}</a></li>`).join('\n      ')}
      ${refeicoesCom(d.slug).map((r) => `<li><a href="/calorias/refeicoes/${r.slug}/">Calorias: ${esc(r.titulo.charAt(0).toLowerCase() + r.titulo.slice(1))}</a></li>`).join('\n      ')}
      <li><a href="/calorias/">Todos os alimentos</a></li>
    </ul>
  </div>
</div>`,
    });
  }

  page({
    file: 'calorias/index.html',
    title: 'Calorias dos alimentos por medida caseira · UniHealth',
    description: 'Calorias, proteína, carboidrato e gordura de alimentos do dia a dia, por medida caseira, com dados da tabela TACO.',
    noindex: !INDEXAR,
    head: `<link rel="canonical" href="${SITE}/calorias/">\n<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Calorias dos alimentos', item: `${SITE}/calorias/` },
      ],
    })}</script>`,
    body: `
<div class="doc calorias">
  <div class="wrap">
    <nav class="migalhas mono" aria-label="Você está em"><a href="/">Início</a> / <span aria-current="page">Calorias</span></nav>
    <h1>Calorias dos alimentos</h1>
    <p class="updated">Por medida caseira, com dados da tabela TACO</p>
    <p><a href="/calorias/refeicoes/">Veja também as calorias de refeições prontas</a>, como arroz, feijão e bife, pão com ovo e tapioca com queijo.</p>
    <ul class="relacionados">
      <li><a href="/calorias/calculadora/">Calculadora: some as calorias do prato</a></li>
      <li><a href="/calorias/proteina/">Tabela de proteína dos alimentos</a></li>
    </ul>
${baixar('indice')}
    ${GRUPOS.map(
      ([id, nome]) => `
    <h2 id="${id}">${esc(nome)}</h2>
    <div class="tabela-wrap">
      <table class="tabela-nutri indice">
        <thead><tr><th scope="col">Alimento</th><th scope="col">Medida</th><th scope="col">kcal</th></tr></thead>
        <tbody>
          ${dados
            .filter((d) => d.grupo === id)
            .map((d) => {
              const t = tipica(d);
              return `<tr><th scope="row"><a href="/calorias/${d.slug}/">${esc(d.titulo)}</a></th><td>${esc(t.medida)}</td><td>${fmt(t.kcal)}</td></tr>`;
            })
            .join('\n          ')}
        </tbody>
      </table>
    </div>`,
    ).join('\n')}
    <p class="fonte">${esc(FONTE)} Atualizado em ${ATUALIZADO}.</p>
  </div>
</div>`,
  });

  buildFerramentasCalorias({ page, esc, SITE, dados, byName, measuresFor, macro, fmt, medida, tipica, baixar, FONTE, GRUPOS });
  buildRefeicoes({ page, esc, SITE, byName, measuresFor, foodTotals, macro, fmt, baixar, FONTE });

  // Para conferência: todos os valores num JSON fora do site publicado.
  writeFileSync(new URL('./.cache/calorias-valores.json', import.meta.url), JSON.stringify(dados.map(({ slug, itens }) => ({ slug, itens })), null, 2));
}
