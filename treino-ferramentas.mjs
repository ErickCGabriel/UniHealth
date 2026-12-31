// /treino/calculadora-1rm/ e /treino/ficha-em-branco/ (pedido do marketing, 31/12/2026; textos do Jurídico).
export const ATUALIZADO = '31 de dezembro de 2026';

export function buildFerramentas({ page, esc, cabeca, migalhas, chamada, aviso }) {
  const calc = '/treino/calculadora-1rm/';
  page({
    file: 'treino/calculadora-1rm/index.html',
    title: 'Calculadora de 1RM: carga máxima estimada · UniHealth',
    description: 'Digite a carga e as repetições e veja a carga máxima estimada (1RM) pela fórmula de Epley. Grátis, sem cadastro.',
    head: `${cabeca(calc, migalhas([['Início', '/'], ['Treino', '/treino/'], ['Calculadora de 1RM', calc]]))}
<style>
.rm-campos{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin:24px 0}
.rm-campos label{display:grid;gap:6px;font-weight:600}
.rm-campos input{font:inherit;font-size:22px;padding:12px 14px;min-height:52px;width:100%;border:1px solid var(--tinta);background:var(--branco);color:var(--tinta);border-radius:0}
.rm-valor{font-size:clamp(34px,8vw,56px);font-weight:800;line-height:1.1;margin:0}
</style>`,
    body: `
<div class="doc calorias">
  <div class="wrap">
    <nav class="migalhas mono" aria-label="Você está em"><a href="/">Início</a> / <a href="/treino/">Treino</a> / <span aria-current="page">Calculadora de 1RM</span></nav>
    <h1>Calculadora de carga máxima estimada (1RM)</h1>
    <p class="updated">1RM é a maior carga que você levantaria uma única vez. Aqui ela é estimada, sem precisar tentar.</p>
    <p><strong>Estimativa, não é teste de carga máxima.</strong> Não indicado para menores de 18 anos.</p>
    <div class="rm-campos">
      <label for="rm-kg">Carga usada (kg)<input id="rm-kg" inputmode="decimal" autocomplete="off" placeholder="60"></label>
      <label for="rm-reps">Repetições completas (1 a 12)<input id="rm-reps" inputmode="numeric" autocomplete="off" placeholder="8"></label>
    </div>
    <div class="box" aria-live="polite">
      <p id="rm-texto">Preencha a carga e as repetições da sua última série.</p>
      <p class="rm-valor" id="rm-valor" hidden></p>
    </div>
    <div id="rm-tabela" hidden>
      <h2>Porcentagens da carga estimada</h2>
      <p>Referência, não é prescrição.</p>
      <table class="tabela-nutri indice">
        <thead><tr><th scope="col">Porcentagem</th><th scope="col">Carga estimada</th></tr></thead>
        <tbody id="rm-linhas"></tbody>
      </table>
    </div>
    <div class="box"><p>Não tente a carga máxima sem alguém dando apoio e sem orientação de um profissional de educação física. Se sentir dor, pare.</p></div>
${chamada('calculadora-1rm')}
    <h2>Como a conta é feita</h2>
    <p>A calculadora usa a fórmula de Epley: carga × (1 + repetições ÷ 30). Com 60 kg e 8 repetições, dá 60 × (1 + 8 ÷ 30) = 76 kg.</p>
    <p>Quanto mais repetições, menos precisa fica a estimativa. Por isso a página aceita até 12. O resultado também muda com o exercício, o descanso e a execução.</p>
    <p class="fonte">Conteúdo geral, não é prescrição individual. O que você digita fica só nesta página: nada é enviado. Atualizado em ${ATUALIZADO}.</p>
    <h2>Veja também</h2>
    <ul class="relacionados">
      <li><a href="/treino/supino-reto/">Como fazer supino reto</a></li>
      <li><a href="/treino/agachamento-livre/">Como fazer agachamento livre</a></li>
      <li><a href="/treino/ficha-em-branco/">Ficha de treino em branco para imprimir</a></li>
      <li><a href="/treino/">Todos os exercícios</a></li>
    </ul>
  </div>
</div>`,
    script: `(function () {
  var $ = function (id) { return document.getElementById(id); };
  var kg = $('rm-kg'), reps = $('rm-reps');
  var fmt = function (n) { return (Math.round(n * 2) / 2).toLocaleString('pt-BR') + ' kg'; };
  var calc = function () {
    var c = parseFloat(kg.value.replace(',', '.')), r = Number(reps.value.trim());
    var ok = c > 0 && c <= 600 && r >= 1 && r <= 12 && r % 1 === 0;
    $('rm-valor').hidden = $('rm-tabela').hidden = !ok;
    if (!ok) {
      $('rm-texto').textContent = kg.value && reps.value
        ? 'Confira os números: carga de até 600 kg e de 1 a 12 repetições.'
        : 'Preencha a carga e as repetições da sua última série.';
      return;
    }
    var max = r === 1 ? c : c * (1 + r / 30);
    $('rm-texto').textContent = 'Carga máxima estimada:';
    $('rm-valor').textContent = fmt(max);
    $('rm-linhas').innerHTML = [95, 90, 85, 80, 75, 70, 65, 60].map(function (p) {
      return '<tr><th scope="row">' + p + '%</th><td>' + fmt(max * p / 100) + '</td></tr>';
    }).join('');
  };
  kg.addEventListener('input', calc);
  reps.addEventListener('input', calc);
})();`,
  });

  const ficha = '/treino/ficha-em-branco/';
  page({
    file: 'treino/ficha-em-branco/index.html',
    title: 'Ficha de treino em branco para imprimir (PDF) · UniHealth',
    description: 'Folha em branco para anotar exercício, séries, repetições e carga. PDF grátis em A4, sem cadastro.',
    head: cabeca(ficha, migalhas([['Início', '/'], ['Treino', '/treino/'], ['Ficha em branco', ficha]])),
    body: `
<div class="doc calorias">
  <div class="wrap">
    <nav class="migalhas mono" aria-label="Você está em"><a href="/">Início</a> / <a href="/treino/">Treino</a> / <span aria-current="page">Ficha em branco</span></nav>
    <h1>Ficha de treino em branco para imprimir</h1>
    <p class="updated">PDF em A4, grátis e sem cadastro</p>
    <p>É só a folha, para você anotar o exercício, as séries, as repetições e a carga de cada dia. Não é um treino pronto.</p>
    <div class="cta"><a class="btn" href="/assets/ficha-de-treino-em-branco.pdf" download>Baixar a ficha em PDF</a></div>
    <h2>Como usar</h2>
    <ol class="steps">
      <li>Escreva o nome do treino e os exercícios, na ordem em que você faz.</li>
      <li>Anote as séries e as repetições de cada exercício.</li>
      <li>Depois de cada treino, escreva a carga na coluna da data, para lembrar na próxima vez.</li>
    </ol>
${chamada('ficha-em-branco', 'Prefere não carregar papel? Anote no UniHealth.')}
    ${aviso}
    <p class="fonte">Conteúdo geral, não é prescrição individual. Atualizado em ${ATUALIZADO}.</p>
    <h2>Veja também</h2>
    <ul class="relacionados">
      <li><a href="/treino/ficha-para-iniciante/">Ficha de treino para iniciante</a></li>
      <li><a href="${calc}">Calculadora de 1RM</a></li>
      <li><a href="/treino/">Todos os exercícios</a></li>
    </ul>
  </div>
</div>`,
  });
}
