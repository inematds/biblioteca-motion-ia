#!/usr/bin/env node
// renderizar.mjs — transforma modelos HTML da biblioteca em MP4 (1920x1080), quadro a quadro.
//
// Uso:
//   node ferramentas/renderizar.mjs biblioteca/modelos/*.html --saida saida/ [--fps 30] [--paralelo 4]
//        [--dados dados.json] [--estilo estilo.json] [--previa]
//   --dados  : JSON com os textos/números do modelo (um objeto) ou { "<modelo>": {...} } para vários
//   --estilo : JSON gerado pela aba estilos.html (paleta, fundo, cartao, fontes, webcam)
//   --previa : só uma imagem PNG no fim de cada animação (rápido, para conferir)
// Precisa: node 18+, playwright (npm i -g playwright && npx playwright install chromium) e ffmpeg.
import { spawn } from 'node:child_process';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, basename, join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
function carregaPlaywright() {
  try { return require('playwright'); } catch {}
  const global = require('node:child_process').execSync('npm root -g').toString().trim();
  return require(join(global, 'playwright'));
}

const args = process.argv.slice(2);
const opt = { saida: 'saida', fps: 30, paralelo: 4, dados: null, estilo: null, previa: false };
const modelos = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--previa') opt.previa = true;
  else if (a.startsWith('--')) opt[a.slice(2)] = args[++i];
  else modelos.push(resolve(a));
}
if (!modelos.length) { console.error('uso: renderizar.mjs <modelo.html…> --saida <pasta>'); process.exit(2); }
opt.fps = Number(opt.fps); opt.paralelo = Number(opt.paralelo);
mkdirSync(opt.saida, { recursive: true });
const dadosTodos = opt.dados ? JSON.parse(readFileSync(opt.dados, 'utf8')) : null;
const estilo = opt.estilo ? JSON.parse(readFileSync(opt.estilo, 'utf8')) : null;

function urlDe(arq) {
  const nome = basename(arq, '.html');
  let dados = null;
  if (dadosTodos) dados = dadosTodos[nome] && typeof dadosTodos[nome] === 'object' ? dadosTodos[nome] : dadosTodos;
  const h = [];
  if (dados) h.push('dados=' + encodeURIComponent(JSON.stringify(dados)));
  if (estilo) h.push('estilo=' + encodeURIComponent(JSON.stringify(estilo)));
  return 'file://' + arq + '?render=1' + (h.length ? '#' + h.join('&') : '');
}

async function renderUm(browser, arq) {
  const nome = basename(arq, '.html');
  const ini = Date.now();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto(urlDe(arq), { waitUntil: 'networkidle' });
  await page.evaluate(() => window.__pronto);
  await page.waitForTimeout(150);
  const dur = await page.evaluate(() => window.__duracao);
  if (opt.previa) {
    await page.evaluate((t) => window.__seek(t), dur);
    await page.screenshot({ path: join(opt.saida, nome + '.png') });
    await page.close();
    return { nome, s: (Date.now() - ini) / 1000, erros };
  }
  const total = Math.round(dur * opt.fps) + Math.round(0.8 * opt.fps); // 0,8 s parado no fim
  const mp4 = join(opt.saida, nome + '.mp4');
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(opt.fps), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'veryfast', mp4], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < total; f++) {
    const t = Math.min(f / opt.fps, dur);
    await page.evaluate((x) => window.__seek(x), t);
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await page.close();
  return { nome, s: (Date.now() - ini) / 1000, quadros: total, erros, arquivo: mp4 };
}

const { chromium } = carregaPlaywright();
const t0 = Date.now();
const browser = await chromium.launch();
const fila = [...modelos];
const res = [];
await Promise.all(Array.from({ length: Math.min(opt.paralelo, fila.length) }, async () => {
  while (fila.length) {
    const arq = fila.shift();
    if (!existsSync(arq)) { res.push({ nome: arq, erros: ['arquivo não existe'] }); continue; }
    const r = await renderUm(browser, arq);
    res.push(r);
    console.log(`${r.erros.length ? '✗' : '✓'} ${r.nome}  ${r.s.toFixed(1)} s${r.erros.length ? '  ERRO: ' + r.erros[0] : ''}`);
  }
}));
await browser.close();
const totalS = (Date.now() - t0) / 1000;
console.log(`\n${res.length} modelos em ${totalS.toFixed(1)} s (paralelo ${opt.paralelo})`);
console.log(JSON.stringify({ total_s: Number(totalS.toFixed(1)), paralelo: opt.paralelo, fps: opt.fps, itens: res.map(({ nome, s, quadros, erros }) => ({ nome, s: Number((s || 0).toFixed(1)), quadros, erros })) }));
process.exit(res.some((r) => r.erros.length) ? 1 : 0);
