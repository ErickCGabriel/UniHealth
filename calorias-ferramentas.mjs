// /calorias/calculadora/ e /calorias/proteina/ (01/01/2027; regras do Jurídico: sem meta, sem avaliação do prato, sem ranking;
// a tabela de proteína sai em ordem alfabética). Números: os mesmos das páginas de alimento, vindos do código do app.
const ATUALIZADO = '1º de janeiro de 2027';

export function buildFerramentasCalorias({ page, esc, SITE, dados, byName, measuresFor, macro, fmt, medida, tipica, baixar, FONTE }) {
  const migalhas = (itens) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: itens.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
  });
  const cabeca = (path, ...ld) => `<link rel="canonical" href="${SITE}${path}">\n${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}`;
  const base = [['Início', '/'], ['Calorias dos alimentos', '/calorias/']];
  const porNome = [...dados].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));

  // ---------- Calculadora ----------
  // Um item por alimento da TACO: [nome, kcal, proteína, carboidrato e gordura por 100 g, medidas [[rótulo, g]...]].
  // Com um item só na página, usa o nome curto; com vários, o nome da TACO.
  const itens = porNome.flatMap((d) =>
    d.itens
      .filter((it) => !it.comparar)
      .map((it) => {
        const f = byName.get(it.nome);
        const todas = measuresFor(f);
        const medidas = todas.map((m) => [medida(m).replace(/^1 /, ''), m.g]);
        return [d.itens.length === 1 ? d.titulo : it.rotulo, f.k, f.p ?? 0, f.cb ?? 0, f.f ?? 0, medidas];
      }),
  );
  const calc = '/calorias/calculadora/';
  page({
    file: 'calorias/calculadora/index.html',
    title: 'Calculadora de calorias do prato, com a tabela TACO · UniHealth',
    description: 'Escolha os alimentos e as quantidades e veja a soma de calorias, proteína, carboidrato e gordura do prato. Grátis, sem cadastro.',
    head: cabeca(calc, migalhas([...base, ['Calculadora', calc]])),
    body: `
<div class="doc calorias">
  <div class="wrap">
    <nav class="migalhas mono" aria-label="Você está em"><a href="/">Início</a> / <a href="/calorias/">Calorias</a> / <span aria-current="page">Calculadora</span></nav>
    <h1>Calculadora de calorias do prato</h1>
    <p class="resposta">Procure os alimentos, ajuste a quantidade e veja a soma.</p>
    <div class="calc-busca">
      <label for="calc-q">Procurar alimento</label>
      <input id="calc-q" type="search" autocomplete="off" placeholder="arroz, feijão, ovo..." aria-controls="calc-lista">
      <ul class="calc-lista" id="calc-lista" hidden></ul>
    </div>
    <p id="calc-vazio">Ou comece por um prato pronto: <button class="btn btn-ghost" type="button" id="calc-exemplo">Arroz, feijão e ovo</button></p>
    <ul class="calc-itens" id="calc-itens"></ul>
    <div class="calc-total" id="calc-total" aria-live="polite" hidden>
      <p class="mono">Total estimado</p>
      <p class="num" id="calc-kcal"></p>
      <p id="calc-macros"></p>
    </div>
    <p>Valores estimados, com base na TACO e em medidas caseiras estimadas pelo UniHealth.</p>
${baixar('calculadora', { titulo: 'Quer guardar o que comeu? Anote no UniHealth.' })}
    <h2>Como a conta é feita</h2>
    <p>Cada alimento tem os valores por 100 g da tabela TACO. A calculadora multiplica pelo peso da medida que você escolheu e soma tudo. O jeito de preparar e o tamanho da porção mudam o total.</p>
    <p class="fonte">${esc(FONTE)} O que você escolhe fica só nesta página: nada é enviado nem guardado. Atualizado em ${ATUALIZADO}.</p>
    <h2>Veja também</h2>
    <ul class="relacionados">
      <li><a href="/calorias/refeicoes/">Calorias de refeições prontas</a></li>
      <li><a href="/calorias/proteina/">Tabela de proteína dos alimentos</a></li>
      <li><a href="/calorias/">Todos os alimentos</a></li>
    </ul>
  </div>
</div>`,
    script: `(function () {
  var A = ${JSON.stringify(itens)};
  var $ = function (id) { return document.getElementById(id); };
  var limpa = function (s) { return s.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase(); };
  var nomes = A.map(function (a) { return limpa(a[0]); });
  var prato = [];
  var n = function (v) { return (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)).toLocaleString('pt-BR'); };
  var el = function (tag, texto, cls) { var e = document.createElement(tag); if (texto) e.textContent = texto; if (cls) e.className = cls; return e; };
  var botao = function (texto, rotulo, fn, cls) { var b = el('button', texto, cls); b.type = 'button'; b.setAttribute('aria-label', rotulo); b.onclick = fn; return b; };
  function soma() {
    var t = [0, 0, 0, 0];
    prato.forEach(function (p) { var g = A[p.a][5][p.m][1] * p.q; for (var i = 0; i < 4; i++) t[i] += A[p.a][i + 1] * g / 100; });
    $('calc-total').hidden = !prato.length;
    $('calc-vazio').hidden = prato.length > 0;
    $('calc-kcal').textContent = Math.round(t[0]).toLocaleString('pt-BR') + ' kcal';
    $('calc-macros').textContent = n(t[1]) + ' g de proteína, ' + n(t[2]) + ' g de carboidrato e ' + n(t[3]) + ' g de gordura';
  }
  function desenha() {
    var ul = $('calc-itens'); ul.textContent = '';
    prato.forEach(function (p, i) {
      var a = A[p.a], li = el('li'), kcal = el('span', '', 'kcal'), q = el('output', String(p.q));
      var conta = function () { kcal.textContent = Math.round(a[1] * a[5][p.m][1] * p.q / 100).toLocaleString('pt-BR') + ' kcal'; q.textContent = String(p.q); soma(); };
      var ctrl = el('div', '', 'calc-ctrl'), sel = el('select');
      sel.setAttribute('aria-label', 'Medida de ' + a[0]);
      a[5].forEach(function (m, k) { var o = el('option', m[0]); o.value = k; o.selected = k === p.m; sel.appendChild(o); });
      sel.onchange = function () { p.m = Number(sel.value); conta(); };
      ctrl.appendChild(botao('\\u2212', 'Menos ' + a[0], function () { p.q = Math.max(0.5, p.q > 1 ? p.q - 1 : 0.5); conta(); }));
      ctrl.appendChild(q);
      ctrl.appendChild(botao('+', 'Mais ' + a[0], function () { p.q = p.q < 1 ? 1 : Math.min(30, p.q + 1); conta(); }));
      ctrl.appendChild(sel);
      li.appendChild(el('strong', a[0])); li.appendChild(kcal); li.appendChild(ctrl);
      li.appendChild(botao('Tirar', 'Tirar ' + a[0], function () { prato.splice(i, 1); desenha(); }, 'calc-tira'));
      ul.appendChild(li); conta();
    });
    soma();
  }
  function poe(k) { prato.push({ a: k, m: 0, q: 1 }); $('calc-q').value = ''; $('calc-lista').hidden = true; desenha(); }
  $('calc-q').addEventListener('input', function () {
    var termos = limpa(this.value).split(/\\s+/).filter(Boolean), ul = $('calc-lista'); ul.textContent = '';
    if (!termos.length) { ul.hidden = true; return; }
    var achou = nomes.map(function (nome, k) { return k; }).filter(function (k) { return termos.every(function (x) { return nomes[k].indexOf(x) >= 0; }); });
    achou.sort(function (x, y) { return (nomes[x].indexOf(termos[0]) > 0) - (nomes[y].indexOf(termos[0]) > 0); });
    achou.slice(0, 8).forEach(function (k) { var li = el('li'), b = el('button', A[k][0]); b.type = 'button'; b.onclick = function () { poe(k); }; li.appendChild(b); ul.appendChild(li); });
    if (!achou.length) { var li = el('li', 'Não temos esse alimento aqui.'); li.style.padding = '12px 16px'; ul.appendChild(li); }
    ul.hidden = false;
  });
  $('calc-exemplo').onclick = function () {
    [['arroz, tipo 1', 4], ['feijao, carioca', 1], ['ovo, de galinha, inteiro, frito', 1]].forEach(function (x) {
      var k = nomes.findIndex(function (nome) { return nome.indexOf(x[0]) === 0; });
      if (k >= 0) prato.push({ a: k, m: 0, q: x[1] });
    });
    desenha();
  };
})();`,
  });

  // ---------- Proteína ----------
  const prot = '/calorias/proteina/';
  page({
    file: 'calorias/proteina/index.html',
    title: 'Tabela de proteína dos alimentos, por medida caseira · UniHealth',
    description: 'Quantas gramas de proteína tem cada alimento, por medida caseira e por 100 g, com base na tabela TACO. Em ordem alfabética.',
    head: cabeca(prot, migalhas([...base, ['Proteína', prot]])),
    body: `
<div class="doc calorias">
  <div class="wrap">
    <nav class="migalhas mono" aria-label="Você está em"><a href="/">Início</a> / <a href="/calorias/">Calorias</a> / <span aria-current="page">Proteína</span></nav>
    <h1>Tabela de proteína dos alimentos</h1>
    <p class="resposta">Cerca de quantas gramas de proteína tem cada alimento, por medida caseira e por 100 g, em ordem alfabética.</p>
    <div class="tabela-wrap">
      <table class="tabela-nutri indice">
        <thead><tr><th scope="col">Alimento</th><th scope="col">Na medida</th><th scope="col">Em 100 g</th></tr></thead>
        <tbody>
          ${porNome
            .map((d) => {
              const t = tipica(d);
              const f = byName.get(t.item);
              return `<tr><th scope="row"><a href="/calorias/${d.slug}/">${esc(d.titulo)}</a><br><small>${esc(t.medida)}</small></th><td>${fmt(t.protein)} g</td><td>${fmt(macro(f.p, 100))} g</td></tr>`;
            })
            .join('\n          ')}
        </tbody>
      </table>
    </div>
${baixar('proteina', { titulo: 'Acompanhe a proteína do dia no UniHealth.' })}
    <p class="fonte">${esc(FONTE)} Quando o alimento tem mais de um preparo, a tabela usa o primeiro da página dele. Atualizado em ${ATUALIZADO}.</p>
    <h2>Veja também</h2>
    <ul class="relacionados">
      <li><a href="/calorias/calculadora/">Calculadora de calorias do prato</a></li>
      <li><a href="/calorias/refeicoes/">Calorias de refeições prontas</a></li>
      <li><a href="/calorias/">Todos os alimentos</a></li>
    </ul>
  </div>
</div>`,
  });
}
