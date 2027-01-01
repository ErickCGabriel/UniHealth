// Páginas /treino/<exercicio>/, o índice /treino/ e /treino/ficha-para-iniciante/ (pedido do marketing, 24/12/2026).
//
// Publicado com o ok do Erick (24/12/2026). Modelo liberado pelo Jurídico em 24/12/2026.
// Grupo e músculos vêm do catálogo do app (unihealth/src/data/exercise-catalog.json), pelo id do exercício.
// Regras do texto: só execução. Nada de carga em kg, séries, diagnóstico, promessa de corpo ou prazo. Sem fotos do catálogo.
import { readFileSync } from 'node:fs';
import { baixar } from './calorias.mjs';
import { ATUALIZADO as HOJE, buildFerramentas } from './treino-ferramentas.mjs';
import { PROGRAMAS, buildProgramas } from './treino-programas.mjs';
import { NOVOS } from './treino-novos.mjs';

const ATUALIZADO = '24 de dezembro de 2026';
const catalogo = new Map(
  JSON.parse(readFileSync(new URL('../unihealth/src/data/exercise-catalog.json', import.meta.url), 'utf8')).map((e) => [e.i, e]),
);

const MUSCULOS = {
  peito: 'peito',
  ombros: 'ombros',
  triceps: 'tríceps',
  biceps: 'bíceps',
  antebracos: 'antebraços',
  costas: 'meio das costas',
  dorsais: 'dorsais',
  trapezio: 'trapézio',
  lombar: 'lombar',
  quadriceps: 'quadríceps',
  gluteos: 'glúteos',
  posteriores: 'posteriores de coxa',
  panturrilhas: 'panturrilhas',
  abdomen: 'abdômen',
};

const EXERCICIOS = [
  {
    slug: 'supino-reto',
    id: 'Barbell_Bench_Press_-_Medium_Grip',
    nome: 'supino reto',
    intro: 'O supino reto é feito deitado no banco, empurrando a barra para cima.',
    passos: [
      'Antes de tirar a barra do suporte: olhos embaixo da barra, pés no chão, costas apoiadas e mãos um pouco mais abertas que os ombros.',
      'Desça a barra com controle até a altura do peito e suba, sem quicar e sem tirar o quadril do banco.',
      'Use uma carga que você controla. Em carga pesada, treine com alguém dando apoio.',
    ],
    erros: ['Quicar a barra no peito.', 'Tirar o quadril do banco para subir.', 'Deixar os pés soltos, sem apoio no chão.'],
  },
  {
    slug: 'agachamento-livre',
    id: 'Barbell_Squat',
    nome: 'agachamento livre',
    intro: 'O agachamento livre é feito em pé, com a barra apoiada na parte de cima das costas.',
    passos: [
      'Antes de descer: barra apoiada no alto das costas, não no pescoço. Pés mais ou menos na largura dos ombros, com as pontas um pouco para fora.',
      'Desça com controle: quadril para trás e para baixo, joelhos na direção dos pés. Vá até onde as costas continuam firmes e suba sem pressa.',
      'Use uma carga que você controla. Se os joelhos fecham para dentro ou as costas arredondam, a carga está alta. Ajuste as travas de segurança do rack na altura certa.',
    ],
    erros: ['Joelhos fechando para dentro.', 'Calcanhares saindo do chão.', 'Costas arredondando na parte de baixo.'],
  },
  {
    slug: 'leg-press',
    id: 'Leg_Press',
    nome: 'leg press',
    intro: 'No leg press, você empurra a plataforma com os pés, com as costas apoiadas no encosto.',
    passos: [
      'Ajuste antes de começar: costas e quadril apoiados, pés na plataforma mais ou menos na largura do quadril.',
      'Desça com controle, só até onde o quadril continua no encosto, com os joelhos na direção dos pés.',
      'Suba sem travar os joelhos no fim do movimento.',
    ],
    erros: ['Quadril saindo do encosto na descida.', 'Travar os joelhos lá em cima.', 'Joelhos fechando para dentro.'],
  },
  {
    slug: 'rosca-direta',
    id: 'Barbell_Curl',
    nome: 'rosca direta',
    intro: 'A rosca direta é feita em pé, dobrando os cotovelos para levar a barra para cima.',
    passos: [
      'Em pé, pés na largura do quadril, joelhos soltos e palmas para a frente.',
      'Mova só o antebraço: cotovelos perto do corpo, sem jogar o tronco para trás.',
      'Desça devagar. Se precisa balançar, a carga está alta.',
    ],
    erros: ['Balançar o tronco para subir a barra.', 'Levar os cotovelos para a frente.', 'Soltar a barra na descida.'],
  },
  {
    slug: 'puxada-frontal',
    id: 'Wide-Grip_Lat_Pulldown',
    nome: 'puxada frontal',
    intro: 'A puxada frontal, ou pulley, é feita sentado, puxando a barra do aparelho para baixo.',
    passos: [
      'Ajuste o apoio das coxas para o corpo não subir. Segure a barra com as mãos mais abertas que os ombros.',
      'Puxe a barra até perto da parte de cima do peito, levando os cotovelos para baixo.',
      'Volte devagar, até quase esticar os braços, sem deixar o peso bater.',
    ],
    erros: ['Jogar o tronco para trás para puxar.', 'Subir os ombros em direção às orelhas.', 'Soltar a barra na volta.'],
  },
  {
    slug: 'remada-curvada',
    id: 'Bent_Over_Barbell_Row',
    nome: 'remada curvada',
    intro: 'A remada curvada é feita com o tronco inclinado, puxando a barra em direção à barriga.',
    passos: [
      'Joelhos levemente dobrados, quadril para trás e tronco inclinado, com as costas retas.',
      'Puxe a barra em direção à barriga, com os cotovelos passando perto do corpo.',
      'Desça com controle, sem mudar a inclinação do tronco.',
    ],
    erros: ['Costas arredondando.', 'Levantar o tronco a cada repetição.', 'Usar impulso para puxar a barra.'],
  },
  {
    slug: 'levantamento-terra',
    id: 'Barbell_Deadlift',
    nome: 'levantamento terra',
    // O app corrige à mão os músculos deste (exercises.ts e tabela exercises, nome "Levantamento terra").
    m: ['posteriores', 'gluteos', 'lombar'],
    s: ['quadriceps', 'trapezio', 'antebracos', 'dorsais'],
    intro: 'No levantamento terra, você tira a barra do chão e fica em pé com ela.',
    aviso: 'Comece com carga leve e peça para o profissional de educação física acompanhar as primeiras vezes.',
    passos: [
      'Pés na largura do quadril, barra perto das canelas. Dobre quadril e joelhos para segurar a barra, com as costas retas.',
      'Empurre o chão com os pés e suba com a barra perto das pernas, estendendo quadril e joelhos juntos.',
      'Termine em pé, sem inclinar o tronco para trás, e desça levando primeiro o quadril para trás.',
    ],
    erros: ['Costas arredondando ao tirar a barra do chão.', 'Barra longe das pernas.', 'Puxar com os braços dobrados.'],
  },
  {
    slug: 'desenvolvimento-com-halteres',
    id: 'Dumbbell_Shoulder_Press',
    nome: 'desenvolvimento com halteres',
    intro: 'No desenvolvimento, você empurra os halteres da altura dos ombros para cima da cabeça.',
    passos: [
      'Halteres na altura dos ombros e pés firmes no chão. Se fizer sentado, apoie as costas no banco.',
      'Empurre para cima até quase esticar os braços, sem bater um halter no outro.',
      'Desça com controle até a altura dos ombros.',
    ],
    erros: ['Arquear as costas para empurrar.', 'Descer rápido, sem controle.', 'Subir um braço bem antes do outro.'],
  },
  {
    slug: 'triceps-corda',
    id: 'Triceps_Pushdown_-_Rope_Attachment',
    nome: 'tríceps na polia com corda',
    intro: 'O tríceps na polia é feito em pé, empurrando a corda para baixo.',
    passos: [
      'De frente para a polia alta, segure a corda com os cotovelos dobrados e perto do corpo.',
      'Empurre para baixo até esticar os braços, movendo só o antebraço.',
      'Volte devagar, sem deixar os cotovelos subirem.',
    ],
    erros: ['Abrir os cotovelos.', 'Jogar o peso do corpo sobre a corda.', 'Soltar a corda na volta.'],
  },
  {
    slug: 'elevacao-lateral',
    id: 'Side_Lateral_Raise',
    nome: 'elevação lateral',
    intro: 'A elevação lateral é feita em pé, abrindo os braços para os lados com um halter em cada mão.',
    passos: [
      'Em pé, halteres ao lado do corpo e cotovelos levemente dobrados.',
      'Suba os braços para os lados até perto da altura dos ombros.',
      'Desça devagar, sem encostar os halteres no corpo com força.',
    ],
    erros: ['Balançar o tronco para subir.', 'Encolher os ombros em direção às orelhas.', 'Deixar os braços caírem na descida.'],
  },
];

const AVISO = [
  'Se sentir dor, pare. Na dúvida, fale com o profissional de educação física da sua academia. Cada pessoa usa a carga adequada para ela.',
  'Se você tem alguma condição de saúde, está grávida ou voltando de lesão, fale com um médico antes de começar.',
];

const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function buildTreino({ page, esc, SITE }) {
  const musculos = (ids) =>
    ids
      .map((m) => {
        if (!MUSCULOS[m]) throw new Error(`Músculo sem nome: ${m}`);
        return MUSCULOS[m];
      })
      .join(', ');
  const dados = [...EXERCICIOS, ...NOVOS.map((e) => ({ ...e, data: HOJE }))].map((e) => {
    const c = catalogo.get(e.id);
    if (!c) throw new Error(`Não achei no catálogo do app: ${e.id}`);
    return { ...e, titulo: maiuscula(e.nome), grupo: c.g, principais: musculos(e.m ?? c.m), auxiliares: musculos(e.s ?? c.s ?? []) };
  });

  const migalhas = (itens) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: itens.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
  });
  const cabeca = (path, ld) => `<link rel="canonical" href="${SITE}${path}">\n<script type="application/ld+json">${JSON.stringify(ld)}</script>`;
  const chamada = (slug, titulo = 'Anote séries e cargas no UniHealth.') => baixar(slug, { origem: 'treino', titulo });
  const aviso = `<div class="box">${AVISO.map((t) => `<p>${esc(t)}</p>`).join('')}</div>`;

  for (const [i, d] of dados.entries()) {
    const path = `/treino/${d.slug}/`;
    const outros = [1, 2, 3].map((n) => dados[(i + n) % dados.length]);
    page({
      file: `treino/${d.slug}/index.html`,
      title: `Como fazer ${d.nome}: passo a passo · UniHealth`,
      description: `Como fazer ${d.nome} em 3 passos, os erros comuns e os músculos trabalhados: ${d.principais}${d.auxiliares ? `. Também participam: ${d.auxiliares}` : ''}.`,
      head: cabeca(path, migalhas([['Início', '/'], ['Treino', '/treino/'], [d.titulo, path]])),
      body: `
<div class="doc calorias">
  <div class="wrap">
    <nav class="migalhas mono" aria-label="Você está em"><a href="/">Início</a> / <a href="/treino/">Treino</a> / <span aria-current="page">${esc(d.titulo)}</span></nav>
    <h1>Como fazer ${esc(d.nome)}</h1>
    <p class="updated">Passo a passo, erros comuns e músculos</p>
    <p>${esc(d.intro)}</p>
    ${d.aviso ? `<p><strong>${esc(d.aviso)}</strong></p>` : ''}
    <h2>Passo a passo</h2>
    <ol class="steps">
      ${d.passos.map((p) => `<li>${esc(p)}</li>`).join('\n      ')}
    </ol>
    <h2>Músculos trabalhados</h2>
    <table class="tabela-nutri indice">
      <tbody>
        <tr><th scope="row">Grupo</th><td>${esc(d.grupo)}</td></tr>
        <tr><th scope="row">${d.principais.includes(',') ? 'Principais' : 'Principal'}</th><td>${esc(maiuscula(d.principais))}</td></tr>
        ${d.auxiliares ? `<tr><th scope="row">Também participam</th><td>${esc(maiuscula(d.auxiliares))}</td></tr>` : ''}
      </tbody>
    </table>
    <h2>Erros comuns</h2>
    <ul>
      ${d.erros.map((p) => `<li>${esc(p)}</li>`).join('\n      ')}
    </ul>
    ${aviso}
    <p class="fonte">Grupo e músculos do catálogo de exercícios do UniHealth. Conteúdo geral, não é prescrição individual. Atualizado em ${d.data ?? ATUALIZADO}.</p>
${chamada(d.slug)}

    <h2>Veja também</h2>
    <ul class="relacionados">
      ${outros.map((o) => `<li><a href="/treino/${o.slug}/">Como fazer ${esc(o.nome)}</a></li>`).join('\n      ')}
      <li><a href="/treino/">Todos os exercícios</a></li>
    </ul>
  </div>
</div>`,
    });
  }

  page({
    file: 'treino/index.html',
    title: 'Treinos e exercícios da academia, passo a passo · UniHealth',
    description: 'Programas de treino (full body, superior e inferior, PPL e em casa) e o passo a passo dos exercícios mais conhecidos da academia.',
    head: cabeca('/treino/', migalhas([['Início', '/'], ['Treino', '/treino/']])),
    body: `
<div class="doc calorias">
  <div class="wrap">
    <nav class="migalhas mono" aria-label="Você está em"><a href="/">Início</a> / <span aria-current="page">Treino</span></nav>
    <h1>Como fazer os exercícios</h1>
    <p class="updated">Passo a passo, erros comuns e músculos</p>
${chamada('indice')}
    <h2>Programas de treino</h2>
    <ul class="relacionados">
      ${PROGRAMAS.map((p) => `<li><a href="/treino/${p.slug}/">${esc(p.nome)}</a></li>`).join('\n      ')}
    </ul>
    ${[...new Set(dados.map((d) => d.grupo))]
      .map(
        (g) => `<h2>${esc(g)}</h2>
    <ul class="relacionados">
      ${dados.filter((d) => d.grupo === g).map((d) => `<li><a href="/treino/${d.slug}/">${esc(d.titulo)}</a></li>`).join('\n      ')}
    </ul>`,
      )
      .join('\n    ')}
    <h2>Para começar</h2>
    <ul class="relacionados">
      <li><a href="/treino/ficha-para-iniciante/">Ficha de treino para iniciante</a></li>
      <li><a href="/treino/calculadora-1rm/">Calculadora de 1RM (carga máxima estimada)</a></li>
      <li><a href="/treino/ficha-em-branco/">Ficha em branco para imprimir (PDF)</a></li>
    </ul>
    ${aviso}
    <p class="fonte">Atualizado em ${HOJE}.</p>
  </div>
</div>`,
  });

  buildProgramas({ page, esc, cabeca, migalhas, chamada });
  buildFerramentas({ page, esc, cabeca, migalhas, chamada, aviso });

  page({
    file: 'treino/ficha-para-iniciante/index.html',
    title: 'Ficha de treino para iniciante: por onde começar · UniHealth',
    description: 'Como o UniHealth sugere um programa pronto de 8 semanas para quem está começando na academia.',
    head: cabeca('/treino/ficha-para-iniciante/', migalhas([['Início', '/'], ['Treino', '/treino/'], ['Ficha para iniciante', '/treino/ficha-para-iniciante/']])),
    body: `
<div class="doc calorias">
  <div class="wrap">
    <nav class="migalhas mono" aria-label="Você está em"><a href="/">Início</a> / <a href="/treino/">Treino</a> / <span aria-current="page">Ficha para iniciante</span></nav>
    <h1>Ficha de treino para iniciante</h1>
    <p class="updated">Por onde começar</p>
    <p>A ficha é a lista dos exercícios de cada dia de treino. Ela evita chegar à academia sem saber o que fazer.</p>
    <h2>Como o app ajuda</h2>
    <ol class="steps">
      <li>Ao entrar, você conta a sua experiência, quantos dias pode treinar e o seu objetivo.</li>
      <li>O app sugere um programa pronto de 8 semanas conforme as suas respostas no cadastro. Você pode trocar por outro ou montar o seu.</li>
      <li>Durante o treino, você marca o que fez, e o app guarda as cargas para a próxima vez.</li>
    </ol>
    <p>É um programa geral, não uma prescrição individual. Para um treino feito para você, procure um profissional de educação física.</p>
    ${aviso}
    <p class="fonte">Atualizado em ${ATUALIZADO}.</p>
${chamada('iniciante')}
    <h2>Exemplos de programa</h2>
    <ul class="relacionados">
      ${PROGRAMAS.map((p) => `<li><a href="/treino/${p.slug}/">${esc(p.nome)}</a></li>`).join('\n      ')}
    </ul>
    <h2>Aprenda os movimentos</h2>
    <ul class="relacionados">
      ${dados.slice(0, 5).map((d) => `<li><a href="/treino/${d.slug}/">Como fazer ${esc(d.nome)}</a></li>`).join('\n      ')}
      <li><a href="/treino/">Todos os exercícios</a></li>
    </ul>
  </div>
</div>`,
  });
}
