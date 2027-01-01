// Páginas /calorias/refeicoes/<refeicao>/ e o índice (pedido do marketing, 31/12/2026; texto liberado pelo Jurídico).
//
// Números nunca são digitados aqui: cada item aponta para o nome exato da TACO e para uma medida caseira do app,
// e o total é a soma da tabela da própria página. Só entra item da TACO com medida caseira própria.
// Ficou de fora o macarrão com carne moída: o macarrão cozido do app não é da TACO.

export const ATUALIZADO = '31 de dezembro de 2026';

const ARROZ = ['Arroz, tipo 1, cozido', 'escumadeira cheia', 1, 'arroz', 'arroz'];
const FEIJAO = ['Feijão, carioca, cozido', 'concha média', 1, 'feijão', 'feijao'];
const ovo = (q) => ['Ovo, de galinha, inteiro, frito', 'unidade', q, 'ovo frito', 'ovo'];
const PAO = ['Pão, trigo, francês', 'unidade', 1, 'pão francês', 'pao-frances'];
const mucarela = (q) => ['Queijo, mozarela', 'fatia', q, 'queijo muçarela', 'mucarela'];
const presunto = (q) => ['Presunto, sem capa de gordura', 'fatia', q, 'presunto', 'presunto'];
const aveia = (q) => ['Aveia, flocos, crua', 'colher de sopa', q, 'aveia em flocos', 'aveia'];
const ALFACE = ['Alface, crespa, crua', 'prato de sobremesa', 1, 'alface', 'alface'];
const TOMATE = ['Tomate, com semente, cru', 'fatia', 3, 'tomate', 'tomate'];
const FRANGO = ['Frango, peito, sem pele, grelhado', 'bife/filé médio', 1, 'peito de frango grelhado', 'frango'];
const BANANA = ['Banana, prata, crua', 'unidade média', 1, 'banana-prata', 'banana'];
const MAMAO = ['Mamão, Papaia, cru', 'fatia média', 1, 'mamão papaia', 'mamao'];

/** [slug, título, "tem" ou "têm", itens [TACO, medida, quantidade, nome curto, página do alimento], textos] */
export const REFEICOES = [
  ['pao-com-ovo', '2 ovos fritos e 1 pão francês', 'têm', [ovo(2), PAO], ['Ovo com pão é um café da manhã rápido e comum em todo o Brasil.', 'O ovo da tabela é o frito, que absorve parte do óleo. Mexido com manteiga ou óleo, o total muda conforme a quantidade usada.']],
  ['pao-com-manteiga', 'Pão francês com manteiga', 'tem', [PAO, ['Manteiga, com sal', 'colher de chá', 1, 'manteiga', 'manteiga']], ['O pão com manteiga, na chapa ou não, é o clássico da padaria.', 'A conta usa uma colher de chá de manteiga. Quem passa mais pode somar outra colher.']],
  ['pao-de-queijo-com-cafe', '3 pães de queijo com café', 'têm', [['Pão, de queijo, assado', 'unidade média', 3, 'pão de queijo', 'pao-de-queijo'], ['Café, infusão 10%', 'xícara de café (50 ml)', 1, 'café sem açúcar', 'cafe']], ['Pão de queijo com café é um lanche de qualquer hora.', 'O café é puro, sem açúcar nem leite. O tamanho do pão de queijo varia muito: a unidade considerada tem 30 g.']],
  ['tapioca-com-queijo', 'Tapioca com queijo', 'tem', [['Tapioca, com manteiga', 'unidade', 1, 'tapioca com manteiga', 'tapioca'], mucarela(2)], ['A tapioca com queijo aparece no café da manhã e no lanche da tarde.', 'A tapioca que a TACO analisou já vem com manteiga. O queijo é a muçarela.']],
  ['cuscuz-com-ovo', 'Cuscuz com ovo', 'tem', [['Cuscuz, de milho, cozido com sal', 'fatia', 1, 'cuscuz de milho', 'cuscuz'], ovo(1)], ['Cuscuz com ovo é um café da manhã tradicional do Nordeste.', 'O cuscuz é só o milho cozido com sal. Manteiga ou queijo somam à parte.']],
  ['arroz-feijao-e-bife', 'Arroz, feijão e bife', 'têm', [ARROZ, FEIJAO, ['Carne, bovina, patinho, sem gordura, grelhado', 'bife/filé médio', 1, 'bife de patinho grelhado', 'patinho']], ['Arroz, feijão e bife é o almoço de muita gente no dia a dia.', 'O bife da conta é o patinho grelhado, sem a gordura aparente. Outros cortes têm outros valores.']],
  ['arroz-feijao-frango-e-salada', 'Arroz, feijão, frango e salada', 'têm', [ARROZ, FEIJAO, FRANGO, ALFACE, TOMATE], ['O prato com arroz, feijão, frango grelhado e salada é comum em casa e no restaurante por quilo.', 'A salada é de alface e tomate, sem tempero. Azeite soma à parte.']],
  ['prato-feito', 'Prato feito com bife e ovo', 'tem', [ARROZ, FEIJAO, ['Carne, bovina, contra-filé, sem gordura, grelhado', 'bife/filé médio', 1, 'contrafilé grelhado', 'contrafile'], ovo(1), ALFACE, TOMATE], ['O prato feito, ou PF, junta arroz, feijão, bife, ovo e salada.', 'As porções variam muito de um lugar para outro. A conta não inclui batata frita nem farofa.']],
  ['arroz-feijao-e-linguica', 'Arroz, feijão e linguiça', 'têm', [ARROZ, FEIJAO, ['Lingüiça, porco, grelhada', 'unidade', 1, 'linguiça de porco grelhada', 'linguica']], ['A linguiça grelhada entra no lugar do bife no prato do dia a dia.', 'A unidade considerada tem 50 g. A de frango tem outros valores.']],
  ['arroz-com-ovo', 'Arroz com ovo', 'tem', [ARROZ, ovo(1)], ['Arroz com ovo frito é uma das refeições mais rápidas de fazer.', 'O ovo é o frito da TACO. O óleo que fica no arroz não entra na conta.']],
  ['feijao-com-farinha', 'Feijão com farinha', 'tem', [FEIJAO, ['Farinha, de mandioca, torrada', 'colher de sopa', 2, 'farinha de mandioca torrada', null]], ['Feijão com farinha é um acompanhamento tradicional em várias regiões do Brasil.', 'A farinha é a de mandioca torrada, sem tempero. A farofa pronta tem outros valores.']],
  ['batata-doce-com-frango', 'Batata-doce com frango', 'tem', [['Batata, doce, cozida', 'unidade média', 1, 'batata-doce cozida', 'batata-doce'], FRANGO], ['Batata-doce com frango é uma combinação conhecida de quem treina.', 'A batata-doce é a cozida, e o frango é o peito sem pele, grelhado.']],
  ['omelete-com-queijo', 'Omelete de 2 ovos com queijo', 'tem', [ovo(2), mucarela(2)], ['A omelete com queijo serve de café da manhã, almoço rápido ou jantar.', 'A conta soma dois ovos fritos e duas fatias de muçarela. Presunto, tomate e outros recheios somam à parte.']],
  ['sanduiche-de-queijo-e-presunto', 'Sanduíche de queijo e presunto', 'tem', [['Pão, trigo, forma, integral', 'fatia', 2, 'pão de forma integral', 'pao-integral'], mucarela(1), presunto(2)], ['O sanduíche de queijo e presunto é o lanche prático de casa e do trabalho.', 'O pão é o de forma integral, o único de forma na TACO. Maionese, requeijão ou manteiga somam à parte.']],
  ['misto-quente', 'Misto-quente no pão francês', 'tem', [PAO, mucarela(2), presunto(2)], ['O misto-quente leva queijo e presunto no pão, aquecido na chapa.', 'A conta é com pão francês e sem a manteiga da chapa, que soma à parte.']],
  ['banana-com-aveia', 'Banana com aveia', 'tem', [BANANA, aveia(2)], ['Banana amassada com aveia é um lanche simples, sem cozinhar.', 'Mel, leite ou iogurte somam à parte.']],
  ['mamao-com-aveia', 'Mamão com aveia', 'tem', [MAMAO, aveia(2)], ['Mamão com aveia é comum no café da manhã.', 'O mamão é o papaia, sem casca e sem sementes.']],
  ['iogurte-com-banana', 'Iogurte com banana', 'tem', [['Iogurte, natural', 'pote', 1, 'iogurte natural', 'iogurte'], BANANA], ['Iogurte com banana é um lanche rápido, que também recebe aveia ou mel.', 'O iogurte é o natural, sem açúcar. Os de sabor têm outros valores.']],
  ['salada-de-frutas', 'Salada de frutas', 'tem', [BANANA, ['Maçã, Fuji, com casca, crua', 'unidade média', 1, 'maçã Fuji', 'maca'], MAMAO], ['A salada de frutas muda conforme a feira. Esta leva banana, maçã e mamão.', 'É uma tigela grande, sem suco nem açúcar. Leite condensado e creme de leite somam à parte.']],
];

const PLURAL = { unidade: 'unidades', 'unidade média': 'unidades', fatia: 'fatias', 'colher de sopa': 'colheres de sopa' };

/** `kit` vem de calorias.mjs: as mesmas contas e os mesmos blocos das páginas de alimento. */
export function buildRefeicoes({ page, esc, SITE, byName, measuresFor, foodTotals, macro, fmt, baixar, FONTE }) {
  const dados = REFEICOES.map(([slug, titulo, tem, itens, texto]) => {
    const linhas = itens.map(([taco, medida, q, nome, pagina]) => {
      const f = byName.get(taco);
      if (!f || f.s) throw new Error(`Não é da TACO: ${taco}`);
      const m = measuresFor(f).find((x) => x.label === medida);
      if (!m) throw new Error(`${taco} não tem a medida ${medida}`);
      const g = m.g * q;
      const label = q === 1 ? medida.replace(' (50 ml)', '').replace('bife/filé médio', 'filé médio') : PLURAL[medida];
      if (!label) throw new Error(`Sem plural: ${medida}`);
      return { nome, pagina, porcao: `${q} ${label} (${g}\u00a0g)`, kcal: foodTotals(f, g).kcal, p: macro(f.p, g), c: macro(f.cb, g), f: macro(f.f, g) };
    });
    const soma = (k) => Math.round(linhas.reduce((t, l) => t + l[k], 0) * 10) / 10;
    // O total é a soma das linhas mostradas (acima de 10 g, sem casa decimal).
    const gramas = (v) => (v < 10 ? v : Math.round(v));
    return { slug, titulo, tem, linhas, texto, total: { kcal: soma('kcal'), p: gramas(soma('p')), c: gramas(soma('c')), f: gramas(soma('f')) } };
  });
  const minuscula = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const migalhas = (itens) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: itens.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
  });
  const cabeca = (path, ...ld) => `<link rel="canonical" href="${SITE}${path}">\n${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}`;
  const base = [['Início', '/'], ['Calorias dos alimentos', '/calorias/'], ['Refeições', '/calorias/refeicoes/']];

  for (const [i, d] of dados.entries()) {
    const path = `/calorias/refeicoes/${d.slug}/`;
    const nome = minuscula(d.titulo);
    const pergunta = `Quantas calorias ${d.tem} ${nome}?`;
    const resposta = `${d.titulo} ${d.tem} cerca de ${fmt(d.total.kcal)} kcal, ${fmt(d.total.p)} g de proteína, ${fmt(d.total.c)} g de carboidrato e ${fmt(d.total.f)} g de gordura, nas porções da tabela.`;
    const curto = `${d.titulo}: cerca de ${fmt(d.total.kcal)} kcal`;
    const longo = `${d.titulo}: quantas calorias? Cerca de ${fmt(d.total.kcal)} kcal`;
    const linha = (l) => `<tr><th scope="row">${l.pagina ? `<a href="/calorias/${l.pagina}/">${esc(maiuscula(l.nome))}</a>` : esc(maiuscula(l.nome))}<br><small>${esc(l.porcao)}</small></th><td>${fmt(l.kcal)}</td><td>${fmt(l.p)} g</td><td>${fmt(l.c)} g</td><td>${fmt(l.f)} g</td></tr>`;
    page({
      file: `calorias/refeicoes/${d.slug}/index.html`,
      title: longo.length <= 70 ? longo : curto,
      description: `${d.titulo}: cerca de ${fmt(d.total.kcal)} kcal, item por item, com base na tabela TACO. Calorias estimadas para porções caseiras.`,
      head: cabeca(
        path,
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: pergunta, acceptedAnswer: { '@type': 'Answer', text: resposta } }] },
        migalhas([...base, [d.titulo, path]]),
      ),
      body: `
<div class="doc calorias">
  <div class="wrap">
    <nav class="migalhas mono" aria-label="Você está em"><a href="/">Início</a> / <a href="/calorias/">Calorias</a> / <a href="/calorias/refeicoes/">Refeições</a> / <span aria-current="page">${esc(d.titulo)}</span></nav>
    <h1>${esc(pergunta)}</h1>
    <p class="resposta">${esc(resposta)}</p>
    ${d.texto.map((p) => `<p>${esc(p)}</p>`).join('\n    ')}
    <h2>Item por item</h2>
    <div class="tabela-wrap">
      <table class="tabela-nutri">
        <thead><tr><th scope="col">Item</th><th scope="col">kcal</th><th scope="col">Proteína</th><th scope="col">Carboidrato</th><th scope="col">Gordura</th></tr></thead>
        <tbody>
          ${d.linhas.map(linha).join('\n          ')}
          <tr><th scope="row"><strong>Total estimado</strong></th><td><strong>${fmt(d.total.kcal)}</strong></td><td><strong>${fmt(d.total.p)} g</strong></td><td><strong>${fmt(d.total.c)} g</strong></td><td><strong>${fmt(d.total.f)} g</strong></td></tr>
        </tbody>
      </table>
    </div>
    <p>Calorias estimadas: a sua porção e o seu preparo mudam o total.</p>
    <p class="fonte">${esc(FONTE)} Atualizado em ${ATUALIZADO}.</p>
${baixar(d.slug, { origem: 'refeicoes', titulo: 'Anote esta refeição no UniHealth.' })}

    <h2>Veja também</h2>
    <ul class="relacionados">
      ${[1, 2, 3].map((n) => dados[(i + n) % dados.length]).map((o) => `<li><a href="/calorias/refeicoes/${o.slug}/">Calorias: ${esc(minuscula(o.titulo))}</a></li>`).join('\n      ')}
      <li><a href="/calorias/refeicoes/">Todas as refeições</a></li>
      <li><a href="/calorias/calculadora/">Calculadora: some o seu prato</a></li>
    </ul>
  </div>
</div>`,
    });
  }

  page({
    file: 'calorias/refeicoes/index.html',
    title: 'Calorias de refeições brasileiras, item por item · UniHealth',
    description: 'Quantas calorias têm pão com ovo, arroz, feijão e bife, tapioca, misto-quente e outras refeições do dia a dia, com base na tabela TACO.',
    head: cabeca('/calorias/refeicoes/', migalhas(base)),
    body: `
<div class="doc calorias">
  <div class="wrap">
    <nav class="migalhas mono" aria-label="Você está em"><a href="/">Início</a> / <a href="/calorias/">Calorias</a> / <span aria-current="page">Refeições</span></nav>
    <h1>Calorias de refeições do dia a dia</h1>
    <p class="updated">Item por item, com base na tabela TACO</p>
    <div class="tabela-wrap">
      <table class="tabela-nutri indice">
        <thead><tr><th scope="col">Refeição</th><th scope="col">Total estimado</th></tr></thead>
        <tbody>
          ${dados.map((d) => `<tr><th scope="row"><a href="/calorias/refeicoes/${d.slug}/">${esc(d.titulo)}</a></th><td>${fmt(d.total.kcal)} kcal</td></tr>`).join('\n          ')}
        </tbody>
      </table>
    </div>
${baixar('indice', { origem: 'refeicoes', titulo: 'Anote suas refeições no UniHealth.' })}
    <p class="fonte">${esc(FONTE)} Atualizado em ${ATUALIZADO}.</p>
  </div>
</div>`,
  });
}

const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Refeições que usam o alimento (até 3), para a página dele apontar para elas. */
export const refeicoesCom = (slug) =>
  REFEICOES.filter(([, , , itens]) => itens.some((i) => i[4] === slug)).slice(0, 3).map(([s, titulo]) => ({ slug: s, titulo }));
