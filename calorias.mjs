// Páginas /calorias/<alimento>/ e o índice /calorias/ (pedido do marketing, 18/11/2026).
//
// Os valores NÃO são digitados aqui: este arquivo roda o mesmo código do app (unihealth/src/lib/foods.ts),
// com a mesma base TACO (unihealth/src/data/foods-taco.json), as mesmas medidas caseiras (measuresFor)
// e o mesmo arredondamento (foodTotals). Mudou no app, muda aqui no próximo `node build.mjs`.
//
// INDEXAR = false: as páginas saem com noindex até o Erick liberar (depois da 1.3 nas lojas).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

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
const ALIMENTOS = [
  {
    slug: 'ovo',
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

const FONTE =
  'Dados da Tabela Brasileira de Composição de Alimentos (TACO), 4ª ed., NEPA/UNICAMP, 2011, adaptados para medidas caseiras pelo UniHealth. Valores médios estimados. Não substitui orientação de nutricionista.';

const lojas = (slug) => {
  const utm = `utm_source=site&utm_campaign=calorias-${slug}`;
  const apple = `${APP_STORE_PT ? `pt=${APP_STORE_PT}&` : ''}ct=site-calorias-${slug}&mt=8`;
  return { ios: `${APP_STORE}?${apple}&${utm}`, android: `${PLAY_STORE}&${utm}` };
};

export async function buildCalorias({ page, esc, SITE }) {
  const { foods, measuresFor, foodTotals } = await loadAppFoods();
  // Rótulo e gramas vêm do app (measuresFor); aqui só vira "1 unidade (50 g)" ou "100 g".
  const medida = (m) => (m.label === '100 g' ? '100 g' : `1 ${m.label} (${m.g} g)`);
  const byName = new Map(foods.map((f) => [f.n, f]));
  const fmt = (n) => n.toLocaleString('pt-BR');

  // Linhas da tabela: cada item da TACO com as medidas que o app oferece para ele.
  const dados = ALIMENTOS.map((a) => {
    const itens = a.taco.map((n) => {
      const f = byName.get(n);
      if (!f) throw new Error(`Não achei na TACO do app: ${n}`);
      if (f.s) throw new Error(`${n} não é da TACO`);
      // Medida caseira de 100 g repete a linha "100 g" (ex.: bife/filé médio do frango): sai da página.
      const linhas = measuresFor(f).filter((m) => m.label === '100 g' || m.g !== 100).map((m) => ({ medida: medida(m), g: m.g, ...foodTotals(f, m.g) }));
      return { nome: f.n, rotulo: a.rotulos?.[n] ?? f.n, linhas, comparar: (a.comparar ?? []).includes(n) };
    });
    return { ...a, itens };
  });
  const porSlug = new Map(dados.map((d) => [d.slug, d]));
  // A primeira medida do primeiro item é a "porção típica" (resposta curta e índice).
  const tipica = (d) => ({ item: d.itens[0].nome, ...d.itens[0].linhas[0] });

  const tabela = (it) => `
    ${it.comparar ? `<h3>Para comparar: ${esc(it.rotulo)}</h3>` : `<h2>${esc(it.rotulo)}</h2>`}
    <div class="tabela-wrap">
      <table class="tabela-nutri">
        <thead><tr><th scope="col">Medida</th><th scope="col">kcal</th><th scope="col">Proteína</th><th scope="col">Carboidrato</th><th scope="col">Gordura</th></tr></thead>
        <tbody>
          ${it.linhas.map((l) => `<tr><th scope="row">${esc(l.medida)}</th><td>${fmt(l.kcal)}</td><td>${fmt(l.protein)} g</td><td>${fmt(l.carbs)} g</td><td>${fmt(l.fat)} g</td></tr>`).join('\n          ')}
        </tbody>
      </table>
    </div>`;

  for (const d of dados) {
    const t = tipica(d);
    const pergunta = `Quantas calorias tem ${d.nome}?`;
    const resposta = `${t.medida} de ${d.nome} (${t.item}, na TACO) tem cerca de ${t.kcal} kcal, ${t.protein} g de proteína, ${t.carbs} g de carboidrato e ${t.fat} g de gordura.`;
    const url = `${SITE}/calorias/${d.slug}/`;
    const ld = [
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [{ '@type': 'Question', name: pergunta, acceptedAnswer: { '@type': 'Answer', text: resposta } }],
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
    const l = lojas(d.slug);
    page({
      file: `calorias/${d.slug}/index.html`,
      title: `Calorias de ${d.nome}: tabela por medida caseira · UniHealth`,
      description: `${t.medida} de ${d.nome} tem cerca de ${t.kcal} kcal. Veja calorias, proteína, carboidrato e gordura por medida caseira, com dados da tabela TACO.`,
      noindex: !INDEXAR,
      head: `<link rel="canonical" href="${url}">\n${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}`,
      body: `
<div class="doc calorias">
  <div class="wrap">
    <nav class="migalhas mono" aria-label="Você está em"><a href="/">Início</a> / <a href="/calorias/">Calorias</a> / <span aria-current="page">${esc(d.titulo)}</span></nav>
    <h1>${esc(pergunta)}</h1>
    <p class="updated">${esc(resposta)}</p>
    ${d.texto.map((p) => `<p>${esc(p)}</p>`).join('\n    ')}
    ${d.itens.map(tabela).join('\n')}
    <p class="fonte">${esc(FONTE)}</p>

    <div class="box accent cta-calorias">
      <p><strong>Registre em 2 toques no UniHealth.</strong> Grátis para baixar, com anúncios e planos pagos opcionais.</p>
      <div class="cta">
        <a class="btn" href="${l.ios}">Baixar para iPhone</a>
        <a class="btn" href="${l.android}">Baixar para Android</a>
      </div>
    </div>

    <h2>Veja também</h2>
    <ul class="relacionados">
      ${d.rel.map((s) => `<li><a href="/calorias/${s}/">Calorias de ${esc(porSlug.get(s).nome)}</a></li>`).join('\n      ')}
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
    <div class="tabela-wrap">
      <table class="tabela-nutri">
        <thead><tr><th scope="col">Alimento</th><th scope="col">Medida</th><th scope="col">kcal</th></tr></thead>
        <tbody>
          ${dados
            .map((d) => {
              const t = tipica(d);
              return `<tr><th scope="row"><a href="/calorias/${d.slug}/">${esc(d.titulo)}</a></th><td>${esc(t.medida)}</td><td>${fmt(t.kcal)}</td></tr>`;
            })
            .join('\n          ')}
        </tbody>
      </table>
    </div>
    <p class="fonte">${esc(FONTE)}</p>
  </div>
</div>`,
  });

  // Para conferência: todos os valores num JSON fora do site publicado.
  writeFileSync(new URL('./.cache/calorias-valores.json', import.meta.url), JSON.stringify(dados.map(({ slug, itens }) => ({ slug, itens })), null, 2));
}
