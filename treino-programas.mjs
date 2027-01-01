// /treino/<programa>/: a estrutura de 4 programas do app (01/01/2027).
// Regras do Jurídico (01/01/2027): dias, músculos e lista de exercícios; sem séries, repetições, carga ou "ideal para você".
// Os exercícios e minutos vêm do app (unihealth/src/data/programs.ts).
import { readFileSync } from 'node:fs';
import { ATUALIZADO } from './treino-ferramentas.mjs';

const fonte = readFileSync(new URL('../unihealth/src/data/programs.ts', import.meta.url), 'utf8');
const trecho = fonte.match(/const basePrograms: Character\[\] = (\[[\s\S]*?\n\]);/)?.[1];
if (!trecho) throw new Error('Não achei basePrograms no app');
const doApp = new Map(new Function('neutral', `return ${trecho}`)({}).map((p) => [p.id, p]));

// Só liga quando a página do site é do mesmo exercício.
const LINKS = {
  'Supino reto': 'supino-reto',
  'Agachamento livre': 'agachamento-livre',
  'Leg press': 'leg-press',
  'Rosca direta': 'rosca-direta',
  'Puxada aberta': 'puxada-frontal',
  'Remada curvada': 'remada-curvada',
  'Levantamento terra': 'levantamento-terra',
  'Desenvolvimento com halteres': 'desenvolvimento-com-halteres',
  'Tríceps corda': 'triceps-corda',
  'Elevação lateral': 'elevacao-lateral',
  'Supino inclinado com halteres': 'supino-inclinado-com-halteres',
  'Tríceps francês': 'triceps-frances',
  'Rosca martelo': 'rosca-martelo',
  'Remada baixa no cabo': 'remada-baixa',
  Stiff: 'stiff',
  'Panturrilha em pé': 'panturrilha-em-pe',
  'Elevação pélvica': 'elevacao-pelvica',
  Prancha: 'prancha',
};

export const PROGRAMAS = [
  {
    slug: 'treino-full-body',
    id: 'base',
    nome: 'Treino full body',
    h1: 'Treino full body: corpo inteiro em 3 dias',
    title: 'Treino full body (corpo inteiro) 3 vezes por semana · UniHealth',
    intro: 'Full body é o treino que passa pelo corpo inteiro em cada sessão. Aqui são dois treinos, A e B, que se alternam em 3 dias da semana.',
    semana: 'Exemplo: segunda A, quarta B e sexta A. Na semana seguinte, começa pelo B.',
    dias: ['Pernas, glúteos, peito, costas e abdômen', 'Pernas, costas, ombros e abdômen'],
  },
  {
    slug: 'treino-superior-inferior',
    id: 'upper-lower',
    nome: 'Treino superior e inferior',
    h1: 'Treino superior e inferior em 4 dias',
    title: 'Treino superior e inferior (upper lower) em 4 dias · UniHealth',
    intro: 'Nessa divisão, também chamada de upper lower, um dia é para a parte de cima do corpo e o outro é para a parte de baixo. São quatro treinos diferentes por semana.',
    semana: 'Exemplo: segunda Superior A, terça Inferior A, quinta Superior B e sexta Inferior B.',
    dias: ['Peito, costas, ombros, bíceps e tríceps', 'Quadríceps, posteriores de coxa, glúteos e panturrilhas', 'Peito, costas, ombros, bíceps e tríceps', 'Costas, pernas, glúteos e abdômen'],
  },
  {
    slug: 'treino-push-pull-legs',
    id: 'ppl',
    nome: 'Treino push pull legs (PPL)',
    h1: 'Treino push pull legs (PPL)',
    title: 'Treino push pull legs (PPL): divisão e exercícios · UniHealth',
    intro: 'Push pull legs quer dizer empurrar, puxar e pernas. Cada dia junta os músculos que fazem o mesmo tipo de movimento. Nesta versão são 5 dias por semana.',
    semana: 'Exemplo: segunda Push, terça Pull, quarta Legs, sexta Push e sábado Pull. Na semana seguinte, começa pelo Legs.',
    dias: ['Peito, ombros e tríceps', 'Costas e bíceps', 'Quadríceps, posteriores de coxa, glúteos e panturrilhas'],
    nomesDia: ['Push (empurrar)', 'Pull (puxar)', 'Legs (pernas)'],
  },
  {
    slug: 'treino-em-casa',
    id: 'casa',
    nome: 'Treino em casa',
    h1: 'Treino em casa com halteres e peso do corpo',
    title: 'Treino em casa: exercícios com halteres e peso do corpo · UniHealth',
    intro: 'São três treinos para fazer em casa, em 3 dias da semana, com o peso do corpo e um par de halteres. Dois exercícios pedem barra baixa e corda de pular.',
    semana: 'Exemplo: segunda A, quarta B e sexta C.',
    dias: ['Pernas, peito, ombros, tríceps e abdômen', 'Costas, posteriores de coxa, glúteos, bíceps e abdômen', 'Pernas, peito, tríceps e abdômen, em circuito'],
    semLink: ['Elevação pélvica'],
  },
];

const AVISO = [
  'Programa geral do UniHealth, não é prescrição individual. Se você tem alguma condição de saúde, está grávida ou voltando de lesão, fale com um médico antes de começar.',
  'Se sentir dor, pare. Para um treino feito para você, procure um profissional de educação física.',
];

export function buildProgramas({ page, esc, cabeca, migalhas, chamada }) {
  for (const d of PROGRAMAS) {
    const p = doApp.get(d.id);
    if (!p || p.workouts.length !== d.dias.length) throw new Error(`Programa mudou no app: ${d.id}`);
    const path = `/treino/${d.slug}/`;
    const item = (nome) => {
      const slug = d.semLink?.includes(nome) ? null : LINKS[nome];
      return `<li>${slug ? `<a href="/treino/${slug}/">${esc(nome)}</a>` : esc(nome)}</li>`;
    };
    const min = [...new Set(p.workouts.map((w) => w.minutes))].sort((a, b) => a - b);
    page({
      file: `treino/${d.slug}/index.html`,
      title: d.title,
      description: `${d.nome}: como dividir os dias, os músculos de cada treino e a lista de exercícios, com o passo a passo. ${p.daysPerWeek} dias por semana.`,
      head: cabeca(path, migalhas([['Início', '/'], ['Treino', '/treino/'], [d.nome, path]])),
      body: `
<div class="doc calorias">
  <div class="wrap">
    <nav class="migalhas mono" aria-label="Você está em"><a href="/">Início</a> / <a href="/treino/">Treino</a> / <span aria-current="page">${esc(d.nome)}</span></nav>
    <h1>${esc(d.h1)}</h1>
    <p class="resposta">${esc(d.intro)}</p>
    <div class="tabela-wrap">
      <table class="tabela-nutri programa">
        <thead><tr><th scope="col">Treino</th><th scope="col">Músculos</th></tr></thead>
        <tbody>
          ${p.workouts.map((w, i) => `<tr><th scope="row">${esc(d.nomesDia?.[i] ?? w.title)}</th><td>${esc(d.dias[i])}</td></tr>`).join('\n          ')}
        </tbody>
      </table>
    </div>
    <p>${p.daysPerWeek} dias por semana, com cerca de ${min.join(' a ')} minutos por treino. ${esc(d.semana)}</p>
${chamada(d.slug.replace('treino-', ''), 'Faça este programa no UniHealth e anote cada treino.')}
    ${p.workouts
      .map(
        (w, i) => `<h2>${esc(d.nomesDia?.[i] ?? w.title)}</h2>
    <ul class="exercicios">
      ${w.exercises.map((e) => item(e.name)).join('\n      ')}
    </ul>`,
      )
      .join('\n    ')}
    <div class="box">${AVISO.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
    <p class="fonte">Programa “${esc(p.name)}” do catálogo do UniHealth. Atualizado em ${ATUALIZADO}.</p>
    <h2>Outros programas</h2>
    <ul class="relacionados">
      ${PROGRAMAS.filter((o) => o !== d).map((o) => `<li><a href="/treino/${o.slug}/">${esc(o.nome)}</a></li>`).join('\n      ')}
      <li><a href="/treino/ficha-em-branco/">Ficha em branco para imprimir (PDF)</a></li>
      <li><a href="/treino/">Todos os exercícios</a></li>
    </ul>
  </div>
</div>`,
    });
  }
}
