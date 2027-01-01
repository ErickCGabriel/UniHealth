// Páginas do site (menos a inicial, que usa site.js): contagem agregada de visitas e toques, sem cookies, sem IP e sem
// identificador. Guarda só a origem (instagram, tiktok, google...) e qual página foi, nunca o endereço de onde a pessoa veio.
// Também deixa só o botão da loja do aparelho e ajuda quem abriu pelo navegador do Instagram ou do TikTok.
(() => {
  const me = document.currentScript;
  const API = 'https://hdscvrkwrqewswkdbyjh.supabase.co/rest/v1/rpc/site_track';
  const KEY = 'sb_publishable_0wr3NWqLTdw-lPA1n9FIlw_wOVLeqxK';
  const PLAY_ID = 'com.erickgabriel.unihealth';
  const q = new URLSearchParams(location.search);
  const ss = (k, v) => {
    try {
      if (v === undefined) return JSON.parse(sessionStorage.getItem(k) || 'null');
      sessionStorage.setItem(k, JSON.stringify(v));
    } catch {
      return null;
    }
  };

  const ua = navigator.userAgent;
  const plat = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(ua) ? 'android' : 'outro';
  const dentro = /Instagram/.test(ua) ? 'instagram' : /musical_ly|TikTok|BytedanceWebview|trill/i.test(ua) ? 'tiktok' : '';
  document.documentElement.classList.add('plat-' + plat);

  let ref = '';
  try {
    ref = document.referrer ? new URL(document.referrer).hostname : '';
  } catch {}
  const site = (/instagram|tiktok|google|facebook|bing|youtube|whatsapp/.exec(ref) || [''])[0];
  const pagina = me && me.dataset.origem ? 'bio' : location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).join('-').slice(0, 60);
  // A página inicial usa a mesma chave: a origem da primeira página vale para a sessão inteira.
  let utm = ss('uh-utm');
  const s = q.get('utm_source') || (me && me.dataset.origem) || '';
  if (s || !utm || !utm.s) utm = { s: s || dentro || site, m: q.get('utm_medium') || '', c: q.get('utm_campaign') || '' };
  ss('uh-utm', utm);

  const track = (kind) =>
    fetch(API, {
      method: 'POST',
      keepalive: true,
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_kind: kind, p_variant: 'a', p_platform: plat, p_source: utm.s, p_medium: utm.m, p_campaign: utm.c || pagina }),
    }).catch(() => {});
  if (!ss('uh-visita')) {
    ss('uh-visita', 1);
    track('visita');
  }

  // Campanha nas lojas: App Store por pt + ct (até 30 letras) e Google Play pelo referrer.
  const origem = utm.s || 'site';
  const ct = encodeURIComponent((origem + '-' + (utm.c || pagina)).slice(0, 30));
  const APPLE = 'https://apps.apple.com/app/apple-store/id6821770645?pt=129599074&ct=' + ct + '&mt=8';
  const refPlay = encodeURIComponent('utm_source=' + origem.slice(0, 40) + '&utm_medium=' + (utm.m || 'site').slice(0, 40) + '&utm_campaign=' + (utm.c || pagina).slice(0, 60));
  const PLAY = 'https://play.google.com/store/apps/details?id=' + PLAY_ID + '&referrer=' + refPlay;
  const ajuda = document.getElementById('ajuda-loja');

  document.querySelectorAll('[data-loja]').forEach((a) => {
    const ios = a.dataset.loja === 'ios';
    a.href = ios ? APPLE : PLAY;
    // No iPhone, o navegador do Instagram às vezes ignora links da App Store: pedimos para abrir fora dele.
    if (ios && plat === 'ios' && dentro === 'instagram' && !a.dataset.direto) a.href = 'instagram://extbrowser/?url=' + encodeURIComponent(APPLE);
    a.addEventListener('click', () => {
      track('loja');
      if (!ajuda || !dentro) return;
      // Se a loja abriu, esta página some da tela. Se continua à vista, mostra o outro caminho.
      let saiu = false;
      const some = () => (saiu = saiu || document.hidden);
      document.addEventListener('visibilitychange', some);
      setTimeout(() => {
        document.removeEventListener('visibilitychange', some);
        if (saiu || document.hidden) return;
        ajuda.hidden = false;
        ajuda.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }, 1800);
    });
  });

  const copiar = document.getElementById('copiar-link');
  if (copiar)
    copiar.addEventListener('click', () => {
      const campo = document.getElementById('link-copia');
      const ok = () => (copiar.textContent = 'Link copiado');
      const mao = () => {
        campo.focus();
        campo.select();
        try {
          if (document.execCommand('copy')) ok();
        } catch {}
      };
      if (navigator.clipboard) navigator.clipboard.writeText(campo.value).then(ok, mao);
      else mao();
    });
})();
