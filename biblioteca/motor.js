// motor.js — tempo controlado para motion graphics em HTML.
// Cada modelo define:  window.MODELO = { duracao: s, dados: {...}, montar(raiz, dados), quadro(t, dados) }
// - No navegador: toca em loop (requestAnimationFrame).
// - No render: o renderizador chama window.__seek(t) quadro a quadro (nada depende do relógio).
// Dados e estilo podem vir do endereço:  modelo.html#dados=<json>&estilo=<json>
(function () {
  const M = (window.M = {});

  // ---------- curvas ----------
  M.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  M.prog = (t, ini, dur) => M.clamp((t - ini) / dur);           // 0→1 entre ini e ini+dur
  M.easeOut = (x) => 1 - Math.pow(1 - x, 3);
  M.easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  M.back = (x) => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  M.lerp = (a, b, x) => a + (b - a) * x;
  // entra (sobe + aparece) entre ini e ini+dur
  M.entra = (el, t, ini, dur = 0.5, dist = 28) => {
    const p = M.easeOut(M.prog(t, ini, dur));
    el.style.opacity = p;
    el.style.transform = `translateY(${(1 - p) * dist}px)`;
    return p;
  };
  M.escala = (el, t, ini, dur = 0.5) => {
    const p = M.back(M.prog(t, ini, dur));
    el.style.opacity = M.prog(t, ini, dur * 0.6);
    el.style.transform = `scale(${0.6 + 0.4 * p})`;
    return p;
  };
  M.contar = (t, ini, dur, de, ate, casas = 0) => {
    const v = M.lerp(de, ate, M.easeOut(M.prog(t, ini, dur)));
    return v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
  };
  M.digitar = (texto, t, ini, cps = 28) => texto.slice(0, Math.max(0, Math.floor((t - ini) * cps)));
  M.h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  // ---------- estilo ----------
  // Estilo padrão = INEMA (escuro, Sora/Inter, amarelo). A aba estilos.html gera um estilo.js novo.
  const PADRAO = {
    paleta: 'inema', fundo: 'grao', cartao: 'elevado', fonteTitulo: 'Sora', fonteTexto: 'Inter', webcam: false,
  };
  M.PALETAS = {
    inema:   { bg: '#0c0c10', bg2: '#17171f', tinta: '#f5f5f4', suave: '#a8a29e', acento: '#FACC15', acentoTinta: '#1a1206', bom: '#22c55e', ruim: '#ef4444', claro: false },
    papel:   { bg: '#f4efe6', bg2: '#e9e2d4', tinta: '#1c1917', suave: '#57534e', acento: '#ea580c', acentoTinta: '#fff7ed', bom: '#15803d', ruim: '#b91c1c', claro: true },
    oceano:  { bg: '#06131f', bg2: '#0c2233', tinta: '#e0f2fe', suave: '#7dd3fc', acento: '#22D3EE', acentoTinta: '#03222b', bom: '#34d399', ruim: '#f87171', claro: false },
    menta:   { bg: '#07140f', bg2: '#0f241b', tinta: '#ecfdf5', suave: '#86efac', acento: '#10B981', acentoTinta: '#03140d', bom: '#4ade80', ruim: '#fb7185', claro: false },
    coral:   { bg: '#160b0d', bg2: '#2a1418', tinta: '#fff1f2', suave: '#fda4af', acento: '#FB7185', acentoTinta: '#2a0a10', bom: '#4ade80', ruim: '#f97316', claro: false },
    eletrico:{ bg: '#070b1a', bg2: '#101a3a', tinta: '#eef2ff', suave: '#a5b4fc', acento: '#2563EB', acentoTinta: '#ffffff', bom: '#22c55e', ruim: '#f43f5e', claro: false },
    sinal:   { bg: '#111111', bg2: '#1d1d1d', tinta: '#fafafa', suave: '#a3a3a3', acento: '#EF4444', acentoTinta: '#ffffff', bom: '#22c55e', ruim: '#f59e0b', claro: false },
    giz:     { bg: '#fafaf9', bg2: '#ececea', tinta: '#0c0a09', suave: '#57534e', acento: '#2563EB', acentoTinta: '#ffffff', bom: '#15803d', ruim: '#b91c1c', claro: true },
  };

  function lerHash() {
    const out = {};
    const h = location.hash.replace(/^#/, '');
    for (const par of h.split('&')) {
      const [k, v] = par.split('=');
      if (!k || v == null) continue;
      try { out[k] = JSON.parse(decodeURIComponent(v)); } catch (e) { /* ignora */ }
    }
    return out;
  }

  M.aplicarEstilo = (est) => {
    const e = Object.assign({}, PADRAO, window.ESTILO || {}, est || {});
    const p = M.PALETAS[e.paleta] || M.PALETAS.inema;
    const r = document.documentElement.style;
    for (const [k, v] of Object.entries(p)) if (typeof v === 'string') r.setProperty('--' + k, v);
    r.setProperty('--fonte-titulo', `'${e.fonteTitulo}', system-ui, sans-serif`);
    r.setProperty('--fonte-texto', `'${e.fonteTexto}', system-ui, sans-serif`);
    document.body.dataset.fundo = e.fundo;
    document.body.dataset.cartao = e.cartao;
    document.body.dataset.webcam = e.webcam ? 'sim' : 'nao';
    document.body.dataset.claro = p.claro ? 'sim' : 'nao';
    // carrega as fontes do Google Fonts (uma vez)
    const fams = [...new Set([e.fonteTitulo, e.fonteTexto])].map((f) => 'family=' + f.replace(/ /g, '+') + ':wght@400;600;700;800').join('&');
    let link = document.getElementById('m-fontes');
    if (!link) { link = document.createElement('link'); link.id = 'm-fontes'; link.rel = 'stylesheet'; document.head.appendChild(link); }
    link.href = 'https://fonts.googleapis.com/css2?' + fams + '&display=block';
    return e;
  };

  // ---------- ciclo ----------
  M.iniciar = () => {
    const mod = window.MODELO;
    if (!mod) return;
    const h = lerHash();
    const dados = Object.assign({}, mod.dados, h.dados || {});
    M.aplicarEstilo(h.estilo);
    const palco = document.getElementById('palco');
    const raiz = palco.querySelector('.cena');
    mod.montar(raiz, dados);
    const dur = dados.duracao || mod.duracao;
    window.__duracao = dur;
    window.__seek = (t) => { mod.quadro(t, dados); };
    window.__pronto = document.fonts.ready.then(() => true);
    // escala o palco 1920x1080 para caber na janela (no render a janela já é 1920x1080)
    const ajustar = () => {
      const s = Math.min(innerWidth / 1920, innerHeight / 1080);
      palco.style.transform = `scale(${s})`;
    };
    addEventListener('resize', ajustar); ajustar();
    if (new URLSearchParams(location.search).has('render')) { mod.quadro(0, dados); return; }
    const t0 = performance.now();
    const loop = (agora) => {
      const t = ((agora - t0) / 1000) % (dur + 1.2);   // 1,2 s parado no fim antes de repetir
      mod.quadro(Math.min(t, dur), dados);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };
  addEventListener('DOMContentLoaded', () => M.iniciar());
  addEventListener('hashchange', () => location.reload());   // a aba de estilos troca o estilo pelo endereço
})();
