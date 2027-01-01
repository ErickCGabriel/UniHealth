// Gera as páginas do site (unihealthapp.com.br) com o mesmo topo e rodapé.
// A Política de Privacidade e os Termos vêm do texto do app (../unihealth/src/data/legal.json),
// para o site e o app dizerem sempre a mesma coisa.
// Uso: node build.mjs
import { createHash } from 'node:crypto';
import { buildCalorias } from './calorias.mjs';
import { buildTreino } from './treino.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const legal = JSON.parse(readFileSync(new URL('../unihealth/src/data/legal.json', import.meta.url), 'utf8'));
const EMAIL = legal.email;
const SITE = 'https://unihealthapp.com.br';
// Versão atual do app, só os dois primeiros números, que cabem no selo (aparece girada no canto do topo da página inicial).
const VERSION = JSON.parse(readFileSync(new URL('../unihealth/app.json', import.meta.url), 'utf8')).expo.version.split('.').slice(0, 2).join('.');
// Versão do CSS no link, para quem já visitou não ficar com o estilo antigo em cache.
// Páginas de conteúdo: contagem agregada, botão da loja certa e faixa da App Store no Safari do iPhone.
const MEDIR_V = createHash('sha1').update(readFileSync(new URL('./assets/medir.js', import.meta.url))).digest('hex').slice(0, 8);
const CSS_V = createHash('sha1').update(readFileSync(new URL('./assets/style.css', import.meta.url))).digest('hex').slice(0, 8);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fill = (s) => esc(s.replaceAll('{{controller}}', legal.controller).replaceAll('{{email}}', legal.email));


// Páginas que entram no sitemap.xml (gerado no fim).
const SITEMAP = [];
// Endereço público da página: "calorias/ovo/index.html" vira "/calorias/ovo/".
const urlOf = (file) => `${SITE}/${file.replace(/(^|\/)index\.html$/, '$1')}`;

function page({ file, title, description, body, current, script = '', image = 'icon.png', head = '', noindex = false, sitemap = true, medir = '', banner = false }) {
  if (sitemap) SITEMAP.push(urlOf(file));
  const link = (href, label, cls = '') =>
    `<a href="${href}"${cls ? ` class="${cls}"` : ''}${current === href ? ' aria-current="page"' : ''}>${label}</a>`;
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#e8e8e5">
<link rel="icon" type="image/png" href="/assets/favicon.png">
<link rel="apple-touch-icon" href="/assets/icon.png">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}/assets/${image}">${image === 'icon.png' ? '' : '\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">'}
<meta property="og:url" content="${urlOf(file)}">${noindex ? `\n<meta name="robots" content="${noindex === 'seguir' ? 'noindex' : 'noindex, nofollow'}">` : ''}${banner ? '\n<meta name="apple-itunes-app" content="app-id=6821770645">' : ''}${head ? `\n${head}` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,700..900&family=JetBrains+Mono:wght@500&family=Manrope:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css?v=${CSS_V}">
</head>
<body>
<header class="nav">
  <div class="wrap">
    <a class="brand" href="/"><img src="/assets/icon.png" alt="">UniHealth</a>
    <nav class="nav-links" aria-label="Principal">
      ${link('/#recursos', 'Recursos', 'hide-sm')}
      ${link('/#planos', 'Planos', 'hide-sm')}
      ${link('/calorias/', 'Calorias')}
      ${link('/treino/', 'Treino')}
      ${link('/baixar/', 'Baixar', 'nav-baixar')}
    </nav>
  </div>
</header>
<main>
${body}
</main>
<footer>
  <div class="wrap">
    <span>© 2026–2027 ${esc(legal.controller)} · UniHealth ${VERSION}</span>
    <nav aria-label="Rodapé">
      <a href="/baixar/">Baixar o app</a>
      <a href="/calorias/">Calorias dos alimentos</a>
      <a href="/calorias/refeicoes/">Calorias de refeições</a>
      <a href="/treino/">Exercícios</a>
      <a href="/treino/calculadora-1rm/">Calculadora de 1RM</a>
      <a href="/suporte.html">Suporte</a>
      <a href="/excluir-conta.html">Excluir conta</a>
      <a href="/privacidade.html">Política de Privacidade</a>
      <a href="/termos.html">Termos de Uso</a>
      <a href="mailto:${EMAIL}">${EMAIL}</a>
    </nav>
  </div>
</footer>
${script ? `<script>${script}</script>\n` : ''}${medir ? `<script src="/assets/medir.js?v=${MEDIR_V}"${medir === true ? '' : ` data-origem="${medir}"`}></script>\n` : ''}</body>
</html>
`;
  const out = new URL(`./${file}`, import.meta.url);
  mkdirSync(new URL('./', out), { recursive: true });
  writeFileSync(out, html);
  console.log(file);
}

// ---------- Início ----------
// Visual editorial (29/10), só preto, branco e cinza: manchete larga por cima do celular, bloco cinza, texto na vertical e a versão girada.
const shot = (name, alt, lazy = true) =>
  `<div class="phone"><img src="/assets/app/${name}.png" alt="${alt}" width="390" height="844"${lazy ? ' loading="lazy"' : ''}></div>`;
const tela = (name, title, text, alt) => `<figure class="tela">${shot(name, alt)}<h3>${title}</h3><p>${text}</p></figure>`;
const recurso = (title, text) => `<li><h3>${title}</h3><p>${text}</p></li>`;
// Botões por celular (o script marca <html> com plat-ios ou plat-android; sem script, aparecem os dois).
// No computador aparecem os dois. Lançado nas duas lojas em 15 e 16/11/2026.
const APP_STORE = 'https://apps.apple.com/br/app/unihealth/id6821770645';
const PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.erickgabriel.unihealth';
const CTA = `<div class="cta">
        <a class="btn so-ios" href="${APP_STORE}" data-ev="loja" data-loja="ios">Baixar para iPhone</a>
        <a class="btn so-android" href="${PLAY_STORE}" data-ev="loja" data-loja="android">Baixar para Android</a>
      </div>`;
const plano = (nome, preco, itens, destaque = false) =>
  `<li${destaque ? ' class="destaque"' : ''}><h3>${nome}</h3><p class="preco mono">${preco}</p><ul>${itens.map((i) => `<li>${i}</li>`).join('')}</ul></li>`;

// Medição própria (tabelas site_events e site_signups no Supabase, sem cookies e sem terceiros) e título A/B
// pela URL (?t=b). A origem vem do utm_source do link (instagram, tiktok, personal, grupo, indicacao).
const SITE_SCRIPT = readFileSync(new URL('./assets/site.js', import.meta.url), 'utf8').replaceAll('{{email}}', EMAIL);

page({
  file: 'index.html',
  title: 'UniHealth: app de treino e contador de calorias',
  description: 'App grátis de treino, calorias, água e sono, em português. Anote séries e cargas, conte calorias com a tabela TACO e treine com os amigos.',
  current: '/',
  banner: true,
  head: `<link rel="canonical" href="${SITE}/">
<script type="application/ld+json">${JSON.stringify([
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'UniHealth', url: `${SITE}/`, inLanguage: 'pt-BR' },
    {
      '@context': 'https://schema.org',
      '@type': 'MobileApplication',
      name: 'UniHealth',
      url: `${SITE}/`,
      image: `${SITE}/assets/icon.png`,
      applicationCategory: 'HealthApplication',
      operatingSystem: 'iOS, Android',
      inLanguage: 'pt-BR',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
      installUrl: [APP_STORE, PLAY_STORE],
    },
  ])}</script>`,
  body: `
<div class="hero">
  <div class="wrap">
    <div class="hero-text">
      <p class="selo mono"><span aria-hidden="true"></span>Agora na App Store e no Google Play</p>
      <h1 class="manchete" id="manchete"><span>Escolha</span><span>o shape.</span></h1>
      <div class="hero-cols mono">
        <p><b>Treino e prato</b>Programas de 8 semanas, cargas, descanso e calorias da refeição por foto.</p>
        <p><b>Água e sono</b>Metas calculadas para o seu corpo, no mesmo quadro do dia.</p>
      </div>
      <p class="lead">A gente monta o caminho: programa de 8 semanas pelo seu objetivo e metas calculadas para o seu corpo. Para quem nunca treinou e para quem treina todo dia.</p>
      ${CTA}
      <p class="note">Grátis para baixar, com anúncios e planos pagos opcionais.</p>
    </div>
    <div class="hero-art">
      <div class="bloco" aria-hidden="true"></div>
      ${shot('hoje', 'Tela Hoje do UniHealth: treinos da semana, botões Treinar e Refeição', false)}
      <a class="seta" href="#dia" aria-label="Ver o app por dentro"><span aria-hidden="true">↓</span></a>
      <p class="vertical" aria-hidden="true">A gente monta<br>o caminho.</p>
    </div>
    <p class="versao" aria-label="Versão ${VERSION}">${VERSION}<small>versão</small></p>
  </div>
</div>

<section class="dia" id="dia">
  <p class="fantasma" aria-hidden="true">SEU DIA</p>
  <div class="wrap">
    <h2 class="titulo">O dia inteiro<br>num lugar só</h2>
    <p class="intro">Abra o app e veja o que falta: o treino da semana, as calorias que restam, a água e como você dormiu.</p>
    <div class="telas">
      ${tela('treinos', 'Treinos', 'Rotinas suas, treino livre e programas prontos.', 'Tela Treinos: iniciar treino vazio, nova rotina e rotinas salvas')}
      ${tela('prato', 'Prato', 'Anel das calorias e macros. Fotografe o prato.', 'Tela Prato: calorias restantes num anel, proteína, carbo e gordura')}
      ${tela('sono', 'Sono', 'A noite em destaque e a média da semana.', 'Tela Sono: 8 horas na última noite e barras dos últimos 7 dias')}
      ${tela('atividade', 'Passos e cardio', 'Passos do relógio e cardio entram no gasto do dia.', 'Tela Passos e cardio: 6.900 passos de 8.000')}
    </div>
  </div>
</section>

<section class="recursos" id="recursos">
  <div class="wrap">
    <div class="cabeca">
      <h2 class="titulo">Tudo que<br>ajuda no hábito</h2>
      <p>Sem planilha e sem cinco apps diferentes. O UniHealth calcula as suas metas e lembra você na hora certa.</p>
    </div>
    <ul class="lista">
      ${recurso('Treinos que se adaptam', 'Programas de 8 semanas pelo seu objetivo, experiência e dias livres. Cargas, descanso cronometrado e recordes.')}
      ${recurso('Cardio também conta', 'Corrida do zero aos 10 km, pedal, caminhada e natação. Adultos: 150 a 300 min/semana de atividade moderada (OMS, 2020). Adolescentes: média de 60 min/dia.')}
      ${recurso('Prato por foto', 'Fotografe a refeição e receba uma estimativa de calorias e macros por IA, com os valores da tabela TACO.')}
      ${recurso('Água e lembretes', 'Meta de água pelo seu peso e lembretes de água, treino, refeições e pesagem no horário que você escolher.')}
      ${recurso('Sono e recuperação', 'Registre a noite ou traga do relógio, com as fases do sono, para saber quando ir com tudo.')}
      ${recurso('Ciclo menstrual', 'Acompanhe o ciclo junto do treino e da alimentação. Opcional e só para quem quiser.')}
      ${recurso('Amigos e grupos', 'Desafios de dias treinados, passos, cardio ou Uni Pontos, com pódio, reações e cutucadas.')}
      ${recurso('876 exercícios', 'Biblioteca com fotos do movimento, separada por músculo, para montar o treino do seu jeito.')}
    </ul>
  </div>
</section>

<section class="poster">
  <div class="wrap">
    <div class="palco">
      <p class="letras" aria-hidden="true"><span>Todo</span><span>dia.</span></p>
      ${shot('hoje-claro', 'Tela Hoje do UniHealth no tema claro')}
    </div>
    <div class="publico">
      <p class="eyebrow">Para quem é</p>
      <h2 class="titulo">Do primeiro treino<br>ao de todo dia.</h2>
      <dl>
        <dt>Nunca treinou?</dt><dd>Primeiros Passos: duas sessões de 20 minutos por semana, em casa, sem equipamento.</dd>
        <dt>Ama academia?</dt><dd>Programas de até 6 dias, sugestão de aumento de carga e o histórico de cada exercício.</dd>
        <dt>Prefere cardio?</dt><dd>Corrida, pedal, natação e caminhada entram direto na meta da semana.</dd>
        <dt>Tem 50 anos ou mais?</dt><dd>Vida Ativa 50+: força, equilíbrio e mobilidade, adaptados às limitações que você informar.</dd>
      </dl>
    </div>
  </div>
</section>

<section class="planos" id="planos">
  <div class="wrap">
    <div class="cabeca">
      <h2 class="titulo">Grátis para<br>começar</h2>
      <p>Tudo o que é de saúde funciona no plano grátis. Os planos pagos tiram os anúncios e liberam mais. O preço aparece no app antes de assinar, e dá para cancelar pela loja quando quiser.</p>
    </div>
    <ul class="lista-planos">
      ${plano('Base', 'Grátis, com anúncios', [
        'Treinos, rotinas, treino livre e recordes',
        'Busca de alimentos (TACO), água, sono e ciclo',
        'Foto do prato com IA: 5 por semana',
        'Amigos, desafios e 1 grupo de até 15 pessoas',
        'Importar do Hevy e do MyFitnessPal',
      ])}
      ${plano('Plus', 'Mensal ou anual', [
        'Sem anúncios',
        'Foto do prato com IA: 3 por dia',
        'Todos os programas e personagens',
        'Receitas ilimitadas e evolução em fotos',
        'Até 5 grupos de até 30 pessoas',
      ], true)}
      ${plano('Pro', 'Mensal ou anual', [
        'Tudo do Plus',
        'Foto do prato com IA: 5 por dia',
        'Modo turma, para personal e professores',
        'Até 10 grupos de até 100 pessoas',
      ])}
    </ul>
  </div>
</section>

<section class="consulta" id="consulta">
  <div class="wrap">
    <div class="cabeca">
      <h2 class="titulo">Consulte<br>de graça</h2>
      <p>Sem baixar nada e sem cadastro: calorias por medida caseira, com base na tabela TACO, e o passo a passo dos exercícios.</p>
    </div>
    <div class="consulta-cols">
      <div>
        <h3><a href="/calorias/">Calorias dos alimentos</a></h3>
        <ul>${[['ovo', 'Ovo'], ['arroz', 'Arroz'], ['pao-frances', 'Pão francês'], ['banana', 'Banana'], ['frango', 'Frango'], ['tapioca', 'Tapioca']].map(([s, n]) => `<li><a href="/calorias/${s}/">${n}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h3><a href="/calorias/refeicoes/">Refeições do dia a dia</a></h3>
        <ul>${[['pao-com-ovo', 'Pão com ovo'], ['arroz-feijao-e-bife', 'Arroz, feijão e bife'], ['prato-feito', 'Prato feito'], ['misto-quente', 'Misto-quente'], ['cuscuz-com-ovo', 'Cuscuz com ovo'], ['tapioca-com-queijo', 'Tapioca com queijo']].map(([s, n]) => `<li><a href="/calorias/refeicoes/${s}/">${n}</a></li>`).join('')}<li><a href="/calorias/calculadora/">Calculadora do prato</a></li></ul>
      </div>
      <div>
        <h3><a href="/treino/">Como fazer os exercícios</a></h3>
        <ul>${[['supino-reto', 'Supino reto'], ['agachamento-livre', 'Agachamento livre'], ['elevacao-pelvica', 'Elevação pélvica'], ['treino-push-pull-legs', 'Treino push pull legs'], ['treino-em-casa', 'Treino em casa'], ['calculadora-1rm', 'Calculadora de 1RM']].map(([s, n]) => `<li><a href="/treino/${s}/">${n}</a></li>`).join('')}</ul>
      </div>
    </div>
  </div>
</section>

<section class="dados">
  <div class="wrap">
    <div>
      <p class="eyebrow">Privacidade</p>
      <h2 class="titulo">Seus<br>dados.</h2>
    </div>
    <ul>
      <li>Sem conta, seus dados ficam só no aparelho. Com conta, o app faz backup na nuvem. A foto do prato é enviada para análise por IA. Peso e saúde não são exibidos a outros usuários, a menos que você compartilhe.</li>
      <li>Não vendemos seus dados. Os anúncios do plano grátis são feitos pelo Google AdMob, que pode receber identificadores do aparelho. Para menores de 18, não há anúncios personalizados.</li>
      <li>Na parte social, só o resumo que você permitir.</li>
      <li>Excluir a conta pelo próprio app apaga seus dados da nuvem.</li>
    </ul>
  </div>
  <div class="wrap rodape-bloco">
    <a class="seta" href="/privacidade.html" aria-label="Ler a Política de Privacidade"><span aria-hidden="true">↓</span></a>
  </div>
</section>

<section class="final" id="baixar">
  <div class="wrap">
    <h2 class="titulo">Bora<br>começar.</h2>
    <div class="aside">
      <p>Baixe, responda algumas perguntas sobre você e o app monta suas metas. Não precisa criar conta para começar.</p>
      <div class="cta">
        <a class="btn so-ios" href="${APP_STORE}" data-ev="loja" data-loja="ios">Baixar para iPhone</a>
        <a class="btn so-android" href="${PLAY_STORE}" data-ev="loja" data-loja="android">Baixar para Android</a>
        <a class="btn btn-ghost" href="/suporte.html">Dúvidas</a>
      </div>
    </div>
  </div>
</section>`,
  image: 'og.png',
  script: SITE_SCRIPT,
});

// ---------- Baixar (link da bio) ----------
// /baixar/ é a página de quem chega das redes. /instagram/ e /tiktok/ são a mesma página com a origem já marcada,
// para o link da bio ser curto. Pensada para o navegador de dentro dos apps: botão no alto, pouco texto.
const celular = (ios, android, alt, lazy = true) => {
  const img = (src, cls) => `<div class="phone ${cls}"><img src="/assets/app/${src}" alt="${alt}" width="390" height="844"${lazy ? ' loading="lazy"' : ''}></div>`;
  return img(ios, 'so-ios') + img(android, 'so-android');
};
const botoes = `<div class="cta">
        <a class="btn so-ios" href="${APP_STORE}" data-loja="ios">Baixar na App Store</a>
        <a class="btn so-android" href="${PLAY_STORE}" data-loja="android">Baixar no Google Play</a>
      </div>`;
for (const [file, origem] of [['baixar/index.html', true], ['instagram/index.html', 'instagram'], ['tiktok/index.html', 'tiktok']]) {
  page({
    file,
    sitemap: origem === true,
    noindex: origem === true ? false : 'seguir',
    title: 'Baixar o UniHealth: grátis para iPhone e Android',
    description: 'Baixe o UniHealth, app de treino, calorias, água e sono. Grátis na App Store e no Google Play.',
    current: '/baixar/',
    image: 'og.png',
    medir: origem,
    head: `<link rel="canonical" href="${SITE}/baixar/">`,
    body: `
<div class="baixar">
  <div class="wrap">
    <div class="baixar-topo">
      <img class="baixar-icone" src="/assets/icon.png" alt="Ícone do UniHealth" width="64" height="64">
      <h1 class="titulo">Escolha<br>o shape.</h1>
      <p class="baixar-sub">Treino, comida, água e sono num app só.</p>
      ${botoes}
      <p class="note">Grátis para baixar, com anúncios e planos pagos opcionais. Não precisa criar conta para começar.</p>
      <div class="box accent" id="ajuda-loja" role="status" hidden>
        <p><strong>A loja não abriu?</strong> Alguns apps seguram o link. Dá para ir por outro caminho:</p>
        <ol class="steps">
          <li>Abra a <span class="so-ios">App Store</span><span class="so-android">Play Store</span> e procure <strong>UniHealth</strong>.</li>
          <li>Ou toque em <strong>⋯</strong> (ou ⋮) no alto desta tela e escolha <strong>Abrir no navegador</strong>.</li>
        </ol>
        <div class="cta">
          <a class="btn btn-ghost so-ios" href="${APP_STORE}" data-loja="ios" data-direto="1">Tentar de novo</a>
          <button class="btn btn-ghost" type="button" id="copiar-link">Copiar link</button>
        </div>
        <input class="sr" id="link-copia" value="${SITE}/baixar/" readonly tabindex="-1" aria-label="Link para baixar">
      </div>
      <div class="baixar-qr">
        <img src="/assets/qr-baixar.svg" alt="Código QR que abre esta página no celular" width="148" height="148">
        <p>No computador? Aponte a câmera do celular para o código.</p>
      </div>
    </div>
    <div class="baixar-telas">
      <figure>${celular('treinos-16.webp', 'treinos.png', 'Tela Treinos do UniHealth', false)}<figcaption><b>Saiba o que treinar</b>O app sugere um programa conforme as suas respostas.</figcaption></figure>
      <figure>${celular('prato-16.webp', 'prato.png', 'Tela Prato do UniHealth')}<figcaption><b>Anote o que comeu</b>Busque o alimento ou fotografe o prato. As calorias são estimadas.</figcaption></figure>
      <figure>${celular('hoje-16.webp', 'hoje.png', 'Tela Hoje do UniHealth')}<figcaption><b>Veja seu dia</b>Treino, prato, água e sono na mesma tela.</figcaption></figure>
    </div>
    <div class="baixar-fim">
      ${botoes}
      <p class="note">A foto do prato precisa de conta e tem limite conforme o plano. <a href="/">Conheça o app por dentro</a>.</p>
    </div>
  </div>
</div>`,
  });
}

// ---------- Suporte ----------
const faq = (q, a) => `<details><summary>${q}</summary>${a.map((p) => `<p>${p}</p>`).join('')}</details>`;
page({
  file: 'suporte.html',
  title: 'Suporte · UniHealth',
  description: 'Dúvidas frequentes, contato e como excluir sua conta do UniHealth.',
  current: '/suporte.html',
  body: `
<div class="doc">
  <div class="wrap">
    <h1>Suporte</h1>
    <p class="updated">Respondemos em até 15 dias, normalmente bem antes.</p>
    <div class="box accent">
      <strong>Fale com a gente</strong>
      <p>Dentro do app: <strong>Perfil → Configurações → Ajuda → Enviar feedback</strong> (dá para anexar print).<br>Por e-mail: <a href="mailto:${EMAIL}">${EMAIL}</a></p>
    </div>

    <h2>Dúvidas frequentes</h2>
    ${faq('Onde baixo o UniHealth?', [`É grátis na <a href="${APP_STORE}">App Store</a> (iPhone) e no <a href="${PLAY_STORE}">Google Play</a> (Android). Basta procurar por UniHealth.`])}
    ${faq('Quanto custa?', ['O plano Base é grátis, com anúncios, e tudo o que é de saúde funciona nele. Os planos Plus e Pro tiram os anúncios e liberam mais análises do prato por foto, programas e grupos. O preço aparece na tela Planos, no app, antes de assinar.', 'A assinatura é cobrada pela App Store ou pelo Google Play, e você cancela por lá quando quiser.'])}
    ${faq('Preciso criar uma conta?', ['Não. O UniHealth funciona sem conta e os dados ficam só no seu celular. Com conta, você ganha backup na nuvem, acesso em outros aparelhos, a análise de fotos por IA e a parte social.'])}
    ${faq('Posso entrar com @usuário em vez do e-mail?', ['Sim. Na tela de entrar, digite seu e-mail ou seu @usuário e a senha. Também dá para entrar com o Google e, no iPhone, com a Apple.'])}
    ${faq('Troquei de celular. Como recupero meus dados?', ['Instale o app no celular novo e entre com a mesma conta (Perfil → Configurações → Conta e backup). Treinos, refeições, sono e fotos voltam sozinhos.'])}
    ${faq('O app lê os dados do meu relógio?', ['Sim. Em Treinos → Cardio e passos, conecte o Health Connect (Android) ou o Apple Saúde (iPhone) para trazer passos, sono, batimentos e exercícios. O app só lê esses dados.'])}
    ${faq('A análise do prato por foto é exata?', ['É uma estimativa feita por inteligência artificial e pode errar. Confira e ajuste os valores antes de salvar. Ela precisa de conta e tem um limite diário de análises.'])}
    ${faq('Os outros veem meu peso ou o que eu como?', ['Não. Na parte social, que é opcional, só aparece o resumo que você permitir: se treinou, passos, minutos de cardio e Uni Pontos. Peso, refeições, sono, ciclo e batimentos nunca são compartilhados.'])}
    ${faq('Os lembretes não chegam. O que faço?', ['Confira se as notificações do UniHealth estão permitidas nos ajustes do celular. No Android 12 ou mais novo, ligue também "Alarmes e lembretes" para o app (Perfil → Configurações → Lembretes mostra o atalho).'])}
    ${faq('O UniHealth substitui um profissional?', ['Não. O app dá informações gerais e estimativas. Procure um médico, nutricionista ou profissional de educação física antes de mudar sua rotina, principalmente se tiver alguma condição de saúde.'])}

    <h2 id="excluir-conta">Excluir sua conta</h2>
    <p>Você pode excluir a conta e todos os dados da nuvem quando quiser. Veja o passo a passo em <a href="/excluir-conta.html">Excluir conta</a>.</p>

    <h2>Documentos</h2>
    <p><a href="/privacidade.html">Política de Privacidade</a> · <a href="/termos.html">Termos de Uso</a></p>
  </div>
</div>`,
});

// ---------- Excluir conta (link pedido pela Google Play) ----------
page({
  file: 'excluir-conta.html',
  title: 'Excluir conta · UniHealth',
  description: 'Como excluir sua conta do UniHealth e os dados guardados na nuvem.',
  current: '/excluir-conta.html',
  body: `
<div class="doc">
  <div class="wrap">
    <h1>Excluir sua conta</h1>
    <p class="updated">UniHealth, por ${esc(legal.controller)}</p>

    <h2>Pelo app (na hora)</h2>
    <ol class="steps">
      <li>Abra o UniHealth e entre na sua conta.</li>
      <li>Vá em <strong>Perfil → Configurações → Conta e backup</strong>.</li>
      <li>Toque em <strong>Excluir conta</strong> e confirme.</li>
    </ol>
    <p>No fim, o app pergunta se você também quer apagar os dados guardados no celular.</p>

    <h2>Sem acesso ao app</h2>
    <p>Envie um e-mail para <a href="mailto:${EMAIL}?subject=Excluir%20minha%20conta">${EMAIL}</a> com o assunto <strong>"Excluir minha conta"</strong>, a partir do e-mail cadastrado. Fazemos a exclusão em até 30 dias.</p>

    <h2>O que é apagado</h2>
    <div class="box">
      <ul>
        <li>A conta (e-mail, @usuário e login com Google).</li>
        <li>O backup na nuvem: perfil, treinos, refeições, sono, água, passos, cardio, ciclo e testes.</li>
        <li>As fotos das refeições.</li>
        <li>A parte social: perfil social, amizades, participação em grupos, resumos diários, eventos do feed, reações e cutucadas. Grupos que você criou passam para outro membro.</li>
        <li>As estatísticas de uso ligadas à sua conta também são apagadas. As que foram geradas sem conta no aparelho podem ser apagadas em Perfil &gt; Configurações &gt; Ajuda &gt; Privacidade &gt; Estatísticas de uso &gt; "Apagar minhas estatísticas".</li>
      </ul>
    </div>
    <h2>O que pode ficar</h2>
    <p>Mensagens de feedback e relatórios de erro que você enviou ficam guardados por até 12 meses, sem ligação com a conta. Mantemos só o que a lei obrigar.</p>
    <p>Se você assinou algum plano, guardamos apenas o plano, o valor, a data, a loja, eventuais reembolsos e o número da transação de cada pagamento, sem ligação com a sua conta, por até 5 anos, para cumprir obrigações fiscais. O parceiro que te indicou só continua ligado a esses registros enquanto houver comissão a acertar com ele. Depois disso, tudo é apagado.</p>
    <p>Mais detalhes na <a href="/privacidade.html">Política de Privacidade</a>.</p>
  </div>
</div>`,
});

// ---------- Política e Termos (do texto do app) ----------
const paras = (ps) => {
  let out = '';
  let list = false;
  for (const p of ps) {
    const bullet = p.startsWith('•');
    if (bullet && !list) { out += '<ul>'; list = true; }
    if (!bullet && list) { out += '</ul>'; list = false; }
    out += bullet ? `<li>${fill(p.slice(1).trim())}</li>` : `<p>${fill(p)}</p>`;
  }
  return list ? `${out}</ul>` : out;
};
for (const [id, doc] of Object.entries(legal.docs)) {
  page({
    file: `${id}.html`,
    title: `${doc.title} · UniHealth`,
    description: `${doc.title} do aplicativo UniHealth.`,
    current: `/${id}.html`,
    body: `
<div class="doc">
  <div class="wrap">
    <h1>${esc(doc.title)}</h1>
    <p class="updated">Última atualização: ${esc(legal.updated)}</p>
    ${paras(doc.intro)}
    ${doc.sections.map((s) => `<h2>${esc(s.h)}</h2>\n${paras(s.p)}`).join('\n')}
  </div>
</div>`,
  });
}

// ---------- Convite (link clicável no WhatsApp que abre o app) ----------
// /convite?g=CODIGO -> entrar no grupo   |   /convite?u=usuario -> adicionar amigo   |   /convite?t=CODIGO -> treino compartilhado
// /convite?i=CODIGO -> indicação de amigo (1.1)   |   /convite?p=CODIGO -> código de parceiro (nutricionista, personal...)
// O WhatsApp não deixa tocar em links "unihealth://", então o app compartilha este endereço
// e a página abre o app (ou mostra o código e como conseguir o app).
page({
  file: 'convite.html',
  sitemap: false,
  title: 'Convite · UniHealth',
  description: 'Você recebeu um convite para treinar junto no UniHealth.',
  body: `
<div class="doc invite">
  <div class="wrap">
    <p class="eyebrow" id="inv-kind">Convite</p>
    <h1 id="inv-title">Bora treinar junto?</h1>
    <p class="lead" id="inv-text">Abra este convite no celular com o UniHealth instalado.</p>
    <div class="box accent" id="inv-box" hidden>
      <p class="invite-label" id="inv-label"></p>
      <p class="invite-code" id="inv-code"></p>
      <button class="btn btn-ghost" type="button" id="inv-copy">Copiar código</button>
    </div>
    <div class="cta">
      <a class="btn btn-primary" id="inv-open" href="/">Abrir no UniHealth</a>
    </div>
    <h2>Ainda não tem o app?</h2>
    <p>O UniHealth é grátis no iPhone e no Android. Depois de instalar, toque de novo no link do convite<span id="inv-hint"></span>.</p>
    <div class="cta">
      <a class="btn btn-ghost" id="inv-ios" href="${APP_STORE}">Baixar para iPhone</a>
      <a class="btn btn-ghost" id="inv-android" href="${PLAY_STORE}">Baixar para Android</a>
    </div>
  </div>
</div>`,
  script: `(function () {
  var q = new URLSearchParams(location.search);
  var g = (q.get('g') || '').trim().toUpperCase();
  var u = (q.get('u') || '').trim().toLowerCase().replace(/^@/, '');
  var tr = (q.get('t') || '').trim().toUpperCase();
  var ind = (q.get('i') || '').trim().toUpperCase();
  var par = (q.get('p') || '').trim().toUpperCase();
  var $ = function (id) { return document.getElementById(id); };
  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/i.test(ua);
  // Só o botão da loja do aparelho (no computador, os dois).
  if (ios) $('inv-android').style.display = 'none';
  if (android) $('inv-ios').style.display = 'none';
  var path = '';
  if (/^[A-Z0-9]{4,12}$/.test(g)) {
    path = 'social/convite/' + g;
    $('inv-kind').textContent = 'Convite para grupo';
    $('inv-title').textContent = 'Entre no grupo';
    $('inv-text').textContent = 'Toque no botão para abrir o grupo no UniHealth.';
    $('inv-label').textContent = 'Código do grupo';
    $('inv-code').textContent = g;
    $('inv-hint').textContent = ' ou use o código acima em Social, Entrar com código';
  } else if (/^[A-Z0-9]{8}$/.test(tr)) {
    path = 'rotina/recebida/' + tr;
    $('inv-kind').textContent = 'Treino compartilhado';
    $('inv-title').textContent = 'Te mandaram um treino';
    $('inv-text').textContent = 'Toque no botão para ver o treino no UniHealth e salvar nas suas rotinas.';
    $('inv-label').textContent = 'Código do treino';
    $('inv-code').textContent = tr;
    $('inv-hint').textContent = '';
  } else if (/^[A-Z0-9]{6,10}$/.test(par)) {
    // Parceiro: o código entra no mesmo lugar da indicação de amigo. A visita é contada (sem cookies,
    // uma vez por sessão) e a página mostra o nome do parceiro. No iPhone a indicação não dá Plus (regra da Apple).
    path = 'indicar/' + par;
    $('inv-kind').textContent = 'Indicação';
    $('inv-title').textContent = ios ? 'Comece no UniHealth' : 'Ganhe 7 dias de Plus';
    $('inv-text').textContent = ios
      ? 'Crie sua conta no UniHealth e use este código de indicação nos primeiros dias.'
      : 'Crie sua conta no UniHealth com este código e use o app em 3 dias diferentes: você ganha 7 dias de Plus.';
    $('inv-label').textContent = 'Código de indicação';
    $('inv-code').textContent = par;
    $('inv-hint').textContent = ' ou digite o código em Perfil, Indicar';
    var showName = function (name) { if (typeof name === 'string' && name) $('inv-kind').textContent = 'Indicação de ' + name; };
    var seen = null;
    try { seen = sessionStorage.getItem('uh-p-' + par); } catch (e) {}
    if (seen !== null) showName(seen);
    else fetch('https://hdscvrkwrqewswkdbyjh.supabase.co/rest/v1/rpc/partner_visit', {
      method: 'POST', keepalive: true,
      headers: { apikey: 'sb_publishable_0wr3NWqLTdw-lPA1n9FIlw_wOVLeqxK', 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_code: par, p_platform: ios ? 'ios' : /Android/i.test(ua) ? 'android' : 'outro' }),
    }).then(function (r) { return r.json(); }).then(function (name) {
      try { sessionStorage.setItem('uh-p-' + par, typeof name === 'string' ? name : ''); } catch (e) {}
      showName(name);
    }).catch(function () {});
  } else if (/^[A-Z0-9]{6,10}$/.test(ind)) {
    // No iPhone a indicação não dá Plus (regra da Apple): a página não promete nada lá.
    path = 'indicar/' + ind;
    $('inv-kind').textContent = 'Indicação';
    $('inv-title').textContent = ios ? 'Bora treinar junto?' : 'Ganhe 7 dias de Plus';
    $('inv-text').textContent = ios
      ? 'Crie sua conta no UniHealth e use este código para avisar quem te convidou.'
      : 'Crie sua conta no UniHealth com este código e use o app em 3 dias diferentes: você e quem te indicou ganham 7 dias de Plus.';
    $('inv-label').textContent = 'Código de indicação';
    $('inv-code').textContent = ind;
    $('inv-hint').textContent = ' ou digite o código em Perfil, Indicar';
  } else if (/^[a-z0-9_.]{3,20}$/.test(u)) {
    path = 'social/amigo/' + u;
    $('inv-kind').textContent = 'Convite de amizade';
    $('inv-title').textContent = 'Treine junto com @' + u;
    $('inv-text').textContent = 'Toque no botão para adicionar @' + u + ' no UniHealth.';
    $('inv-label').textContent = 'Usuário';
    $('inv-code').textContent = '@' + u;
    $('inv-hint').textContent = ' ou adicione @' + u + ' em Social, Amigos';
  }
  if (!path) return;
  $('inv-box').hidden = false;
  $('inv-copy').onclick = function () {
    var btn = this, code = $('inv-code').textContent;
    var done = function () { btn.textContent = 'Código copiado'; };
    var pick = function () { // navegador sem acesso: deixa o código selecionado para copiar
      var r = document.createRange(); r.selectNodeContents($('inv-code'));
      var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, pick); else pick();
  };
  // Android sem o app: a Play Store entrega o código ao app na primeira abertura (1.6.1 em diante).
  var kind = path.indexOf('social/convite/') === 0 ? 'g' : path === 'indicar/' + par ? 'p' : path.indexOf('indicar/') === 0 ? 'i' : '';
  var ref = kind ? 'uh_' + kind + '%3D' + path.split('/').pop() : '';
  if (ref) $('inv-android').href += '&referrer=' + ref;
  var href = android
    ? 'intent://' + path + '#Intent;scheme=unihealth;package=com.erickgabriel.unihealth;' + (ref ? 'S.market_referrer=' + ref + ';' : '') + 'end'
    : 'unihealth://' + path;
  $('inv-open').href = href;
  // No iPhone com o app 1.5 o link já abre o app sozinho; sem o app, tentar abrir daria uma tela de erro do Safari.
  if (android) setTimeout(function () { location.href = href; }, 300);
})();`,
});

// 404 simples
page({
  file: '404.html',
  sitemap: false,
  title: 'Página não encontrada · UniHealth',
  description: 'Página não encontrada.',
  body: `<div class="doc"><div class="wrap"><h1>Página não encontrada</h1><p class="updated">O endereço pode ter mudado.</p><p><a class="btn btn-primary" href="/">Voltar ao início</a></p></div></div>`,
});

// ---------- Calorias dos alimentos (/calorias/), em calorias.mjs ----------
const conteudo = (p) => page({ medir: true, banner: true, ...p });
await buildCalorias({ page: conteudo, esc, SITE });
buildTreino({ page: conteudo, esc, SITE });

// ---------- sitemap.xml ----------
writeFileSync(
  new URL('./sitemap.xml', import.meta.url),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${SITEMAP.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`,
);
console.log('sitemap.xml');
