# PLAYBOOK — Biblioteca de motion com IA, da pasta vazia ao kit funcionando

> Roadmap (o que entender): [guia](https://inematds.github.io/biblioteca-motion-ia/guia/) ·
> Kit (pronto para usar): este repositório · Playbook (como construir): este arquivo.

## 1. O que você vai construir

Um kit em que a IA edita os seus vídeos **no seu estilo**: gráficos animados feitos como página da web
(HTML), que a IA preenche com os seus textos e números e um programa transforma em vídeo MP4, mais um cortador
que tira pausas e erros da gravação pela transcrição.

No fim você terá, rodando no seu computador:
- uma biblioteca de modelos HTML com **tempo controlado** (cada quadro é calculado, nada depende do relógio);
- uma aba de estilos que troca fonte, cor, fundo e cartão de todos os modelos ao mesmo tempo;
- `renderizar.mjs`: HTML → MP4 1920×1080, quadro a quadro, vários em paralelo;
- `cortar.py`: gravação bruta + legenda → gravação limpa, com a lista do que saiu e por quê;
- 6 pedidos prontos (`prompts/`) para a IA usar tudo isso no seu vídeo.

```mermaid
flowchart LR
  E[estilos.html<br/>você escolhe] -->|estilo.js| M[modelos/*.html<br/>motor.js]
  D[dados.json<br/>a IA preenche] --> M
  M -->|renderizar.mjs| V[gráficos .mp4]
  G[gravação + .srt] -->|cortar.py| C[gravação limpa]
  V --> F[vídeo final<br/>a IA monta, você revisa]
  C --> F
```

## 2. Antes de começar

| Precisa | Versão testada | Para quê |
|---|---|---|
| Node.js | 18+ (testado no 24.22) | rodar o renderizador |
| Playwright + Chromium | `npm i -g playwright && npx playwright install chromium` | abrir os modelos e fotografar os quadros |
| ffmpeg (com ffprobe) | testado no 6.1 | juntar os quadros em MP4 e cortar a gravação |
| Python | 3.9+ (testado no 3.12) | o cortador (só biblioteca padrão) |
| Claude Code ou Codex | assinatura | passos 6–9 (a IA cria modelos, edita e vira skill) |

- **Custo:** zero além da sua assinatura da IA (conferido em 07/12/2026). Nenhuma API paga.
- **Testado em:** Linux (Ubuntu), 07/12/2026. As ferramentas existem para Windows e macOS.
- Internet na primeira vez: as fontes vêm do Google Fonts.

## 3. A árvore final

```
meu-kit/
├── estilos.html              aba de estilos: escolha e "Copiar meu estilo"
├── biblioteca/
│   ├── motor.js              tempo controlado: window.__seek(t); dados e estilo pelo endereço (#dados=…&estilo=…)
│   ├── estilo.css            o visual, todo por variável CSS (fundos, cartões, área da câmera)
│   ├── estilo.js             a SUA escolha (gerada pela aba de estilos)
│   └── modelos/*.html        um gráfico por arquivo: { duracao, dados, montar(), quadro(t) }
├── ferramentas/
│   ├── renderizar.mjs        HTML → MP4 (ou --previa em PNG), em paralelo
│   └── cortar.py             silêncio + "errei/de novo" + tomada repetida → MP4 limpo + .cortes.json
├── prompts/01…06-*.md        os 6 pedidos do método
└── docs/                     onde renderizar; como transformar isso em trabalho
```

## 4. Passos

> Atalho: `git clone https://github.com/inematds/biblioteca-motion-ia meu-kit` traz tudo pronto. Os passos abaixo
> mostram como cada peça é construída e conferida, para você entender, adaptar ou refazer com a sua IA.

### Passo 1 — Pastas e ferramentas · 🧠 você

```bash
mkdir -p meu-kit/{biblioteca/modelos,ferramentas,prompts,docs} && cd meu-kit
npm i -g playwright && npx playwright install chromium
node --version && ffmpeg -version | head -1 && python3 --version
```
Conferência: `node --version` → `v18` ou mais; `ffmpeg version 6…`; `Python 3.9` ou mais.

### Passo 2 — O motor de tempo · 🤖 IA (ou copie `biblioteca/motor.js`, 113 linhas)

A ideia que faz tudo funcionar: **nenhuma animação usa o relógio**. Cada modelo diz como a tela fica no
instante `t`, e o renderizador pede `t = 0, 1/30, 2/30…`. Assim o vídeo sai igual toda vez, sem quadro pulado.

Prompt:
```text
Crie biblioteca/motor.js (JavaScript puro, sem dependências). Cada modelo HTML define
window.MODELO = { duracao, dados, montar(raiz, dados), quadro(t, dados) }.
O motor: (1) lê do endereço #dados=<json>&estilo=<json> e mistura com os padrões; (2) aplica o estilo
(paleta → variáveis CSS, fundo/cartão/webcam → atributos data- no body, carrega as fontes do Google Fonts);
(3) expõe window.__duracao, window.__seek(t) e window.__pronto (promessa das fontes carregadas);
(4) escala o palco 1920x1080 para caber na janela; (5) toca em loop no navegador, mas com ?render=1 não toca:
fica parado esperando __seek; (6) recarrega a página quando o # muda.
Inclua ajudantes de animação: clamp, prog(t,ini,dur), easeOut, back, lerp, entra(el,t,ini,dur), escala(el,t,ini,dur),
contar(t,ini,dur,de,ate,casas) com número em pt-BR, digitar(texto,t,ini,cps) e h(tag,classe,html).
```
O trecho que importa (do arquivo real):
```js
window.__duracao = dur;
window.__seek = (t) => { mod.quadro(t, dados); };
window.__pronto = document.fonts.ready.then(() => true);
if (new URLSearchParams(location.search).has('render')) { mod.quadro(0, dados); return; }
```

### Passo 3 — O visual por variável · 🤖 IA (ou copie `biblioteca/estilo.css`, 52 linhas)

Todo o visual sai de variáveis (`--bg`, `--tinta`, `--acento`, `--fonte-titulo`…) e de atributos no `<body>`
(`data-fundo="liso|gradiente|grao|luz|grade"`, `data-cartao="nenhum|liso|elevado|filete|borda"`,
`data-webcam="sim"` reserva 520 px à direita para a câmera). Por isso um estilo novo troca tudo sem mexer em modelo.

`biblioteca/estilo.js` (conteúdo completo):
```js
// estilo.js — o seu estilo. Gere um novo na aba estilos.html ("Copiar meu estilo") e cole aqui.
window.ESTILO = { paleta: 'inema', fundo: 'grao', cartao: 'elevado', fonteTitulo: 'Sora', fonteTexto: 'Inter', webcam: false };
```

### Passo 4 — O primeiro modelo · 🤖 IA

`biblioteca/modelos/numero.html` (conteúdo completo, 21 linhas):
```html
<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Número grande</title>
<link rel="stylesheet" href="../estilo.css"><script src="../estilo.js"></script><script src="../motor.js"></script>
<style>
.cena{align-items:center;text-align:center}.n{font-family:var(--fonte-titulo);font-weight:800;font-size:300px;line-height:1;color:var(--acento);font-variant-numeric:tabular-nums}
body[data-claro="sim"] .n{color:var(--tinta)}.u{font:700 64px var(--fonte-titulo);margin-left:16px;color:var(--tinta)}.sub{margin-top:30px}
</style></head>
<body><div id="palco"><div class="cena"></div></div>
<script>
window.MODELO = {
  duracao: 4,
  dados: { rotulo: "Exemplo", numero: 312, casas: 0, unidade: "horas", sub: "economizadas quando a edição vira sistema" },
  montar(r, d) {
    this.a = r.appendChild(M.h("div", "rotulo", d.rotulo));
    const l = r.appendChild(M.h("div")); this.l = l;
    this.n = l.appendChild(M.h("span", "n", "0")); this.u = l.appendChild(M.h("span", "u", d.unidade));
    this.c = r.appendChild(M.h("div", "sub", d.sub));
  },
  quadro(t, d) { M.entra(this.a, t, 0, .4); M.escala(this.l, t, .2, .6); this.n.textContent = M.contar(t, .2, 1.8, 0, d.numero, d.casas); M.entra(this.c, t, 1.6, .6); }
};
</script></body></html>
```
Regra dos números de exemplo: o padrão do modelo diz "Exemplo". Número de verdade só entra por `dados`.

Conferência: abra o arquivo no navegador → o número conta de 0 a 312 e repete.

### Passo 5 — O renderizador · 🤖 IA (ou copie `ferramentas/renderizar.mjs`, 98 linhas)

Prompt:
```text
Crie ferramentas/renderizar.mjs (Node 18+, Playwright e ffmpeg). Uso:
node ferramentas/renderizar.mjs <modelos.html…> --saida D [--fps 30] [--paralelo 4] [--dados json] [--estilo json] [--previa]
Para cada modelo: abra file://…?render=1#dados=…&estilo=… numa página 1920x1080, espere window.__pronto,
leia window.__duracao e, para cada quadro f, chame __seek(f/fps), tire um JPEG e mande por pipe ao ffmpeg
(image2pipe → libx264 yuv420p). Segure 0,8 s parado no fim. --previa = só um PNG do último instante.
Rode N modelos em paralelo num navegador só. Imprima uma linha por modelo e um JSON final com os tempos;
saia com código 1 se alguma página der erro de JavaScript.
```
Conferência (saídas reais da execução do zero, 07/12/2026):
```bash
node ferramentas/renderizar.mjs biblioteca/modelos/numero.html --saida previa --previa
# → ✓ numero  1.9 s      (previa/numero.png)
echo '{"rotulo":"Medido","numero":37,"unidade":"segundos","sub":"para 13 gráficos, 4 em paralelo"}' > dados.json
node ferramentas/renderizar.mjs biblioteca/modelos/numero.html --dados dados.json --saida saida
ffprobe -v error -show_entries stream=width,height,r_frame_rate -show_entries format=duration -of csv=p=0 saida/numero.mp4
# → 1920,1080,30/1   e   4.800000   (4 s de animação + 0,8 s parado)
```
Estilo pela linha de comando, sem mexer no `estilo.js`:
```bash
echo '{"paleta":"papel","fundo":"grade","cartao":"filete","fonteTitulo":"Fraunces","fonteTexto":"Inter","webcam":true}' > estilo-teste.json
node ferramentas/renderizar.mjs biblioteca/modelos/numero.html --dados dados.json --estilo estilo-teste.json --saida previa-estilo --previa
# → fundo claro, número em Fraunces e a área "sua câmera" à direita
```

### Passo 6 — A biblioteca inteira · 🤖 IA (subagentes) — `prompts/03-expandir-a-biblioteca.md`

Os outros 12 modelos seguem o mesmo contrato do passo 4 (título, barras, funil, antes-depois, mito-fato, passos,
linha-tempo, árvore, régua, prompt, citação, gráfico de linha). Peça à IA um modelo por subagente e exija para
cada um: prévia sem erro (`--previa`), número de exemplo marcado como "Exemplo", texto que não estoura a tela.

Conferência:
```bash
node ferramentas/renderizar.mjs biblioteca/modelos/*.html --saida previa --previa   # → 13 linhas com ✓, código de saída 0
```

### Passo 7 — A aba de estilos · 🤖 IA (ou copie `estilos.html`, 102 linhas) — `prompts/02-variar-e-escolher.md`

Uma página com os controles (30 pares de fontes, 8 paletas, 5 fundos, 5 cartões, câmera liga/desliga) e uma grade de
`<iframe>` com os modelos. Cada clique reescreve o `#estilo=…` de todos os iframes; o motor recarrega com o estilo
novo (passo 2, item 6). O botão "Copiar meu estilo" entrega a linha do `estilo.js`.

Conferência: abra `estilos.html`, troque a paleta → todos os gráficos mudam juntos. Clique em "Copiar meu estilo",
cole em `biblioteca/estilo.js` e rode a prévia do passo 6 → os PNG saem no estilo novo.

### Passo 8 — O cortador · 🤖 IA (ou copie `ferramentas/cortar.py`, 146 linhas)

Prompt:
```text
Crie ferramentas/cortar.py (Python, só ffmpeg/ffprobe). Uso: cortar.py bruto.mp4 --saida cortado.mp4 [--legenda bruto.srt]
[--silencio -35] [--min-pausa 0.45] [--folga 0.12] [--so-plano]. (1) silencedetect marca as pausas; cada trecho com fala
vira um pedaço, com folga antes e depois. (2) Pela legenda: a frase com "errei", "de novo", "corta isso", "vou repetir" (ou "I messed up", "again", "cut that", "me equivoqué", "otra vez", "corta eso"; comparadas como palavras inteiras, então "against" não conta)
sai, junto com a frase anterior. (3) Se duas frases seguidas começam com as mesmas 4 palavras, fica a última.
Ignore blocos de legenda menores que 0,3 s e frases repetidas (legenda automática "rolante").
Grave <saida>.cortes.json com o que ficou, o que saiu e por quê, e renderize com trim/atrim + concat.
```
Teste controlado (o mesmo da execução do zero): 4 falas de 2 s com 1 s de silêncio; a 3ª diz "ah, errei, de novo".
```bash
ffmpeg -v error -y -f lavfi -i "sine=f=440:d=2" -f lavfi -i "anullsrc=r=44100:cl=mono:d=1" \
  -filter_complex "[0][1][0][1][0][1][0]concat=n=7:v=0:a=1[a]" -map "[a]" -ar 44100 tom.wav
ffmpeg -v error -y -f lavfi -i color=c=black:s=640x360:d=11 -i tom.wav -shortest -c:v libx264 -c:a aac bruto.mp4
# bruto.srt: 00:00-00:02 "Hoje eu vou mostrar a biblioteca." · 00:03-00:05 "Ela tem treze modelos prontos."
#            00:06-00:08 "ah, errei, de novo." · 00:09-00:11 "Ela tem treze modelos prontos e uma aba de estilos."
python3 ferramentas/cortar.py bruto.mp4 --legenda bruto.srt --saida cortado.mp4
# → {"duracao_bruto_s": 11.0, "duracao_final_s": 4.24, "cortado_pct": 61.5, ...}
# → 2 trechos saíram por regra: "erro marcado" (ah, errei, de novo.) e "tomada antes do erro"
```

### Passo 9 — Editar um vídeo de verdade · 🧠 você + 🤖 IA — `prompts/04-editar-o-video.md`

1. 🧠 Grave falando. 2. ⚙️ Transcreva para `.srt` (Whisper local ou a legenda que você tiver).
3. ⚙️ `python3 ferramentas/cortar.py bruto.mp4 --legenda bruto.srt --saida cortado.mp4`.
4. 🤖 A IA escolhe um modelo por ideia, escreve `dados.json` e renderiza com `--dados`.
5. 🤖 A IA monta (gravação limpa + gráficos no tempo da fala) e faz uma folha com um quadro a cada 3 s.
6. 🧠 Você revisa a folha antes de exportar.

Conferência: `cortado.mp4.cortes.json` lista cada corte com motivo; a folha de quadros mostra cada gráfico na hora certa.

### Passo 10 — Virar skill e ficar mais rápido · 🤖 IA — `prompts/05-virar-skill.md`, `prompts/06-otimizar-em-loop.md`

A IA guarda o fluxo como skill (cada correção sua vira regra) e mede o render com `--paralelo 1, 4, 8`.
Medição real deste kit (computador de 20 núcleos, 13 modelos, 2.232 quadros): 117,3 s com 1; **37,1 s com 4**;
44,0 s com 8. Mais paralelo nem sempre é melhor: fique com o número que a medição mostrar no seu computador.

## 5. Agendamento e monitoramento

O kit roda sob demanda: não tem timer. Para uma fila de vídeos (equipe, volume diário), ver
[`docs/ONDE-RENDERIZAR.md`](docs/ONDE-RENDERIZAR.md): servidor dedicado com um vigia que pega o próximo da fila.
- Saber se rodou: o renderizador imprime `✓`/`✗` por modelo e sai com código 1 se algum falhou; o JSON final traz os tempos.
- Parar: Ctrl+C (o navegador fecha junto). Limite de memória, se rodar em servidor:
  `systemd-run --user --scope -p MemoryMax=8G node ferramentas/renderizar.mjs …`.

## 6. Quando der errado (do `FALHAS.md`)

| Sintoma | Causa | Correção |
|---|---|---|
| A aba de estilos não muda os gráficos | trocar só o `#` do iframe não recarrega a página | `motor.js` recarrega no `hashchange` |
| Linhas da árvore não chegam aos cartões | tracejado com comprimento fixo | medir cada caminho com `getTotalLength()` |
| O cortador marca centenas de "tomadas repetidas" | legenda automática "rolante" repete a linha anterior | ignorar blocos < 0,3 s e frases contidas uma na outra |
| `✗ … ERRO:` no render | erro de JavaScript no modelo | abra o modelo no navegador e veja o console |
| Fonte errada no vídeo | sem internet, a fonte não carrega | renderize com internet; o motor espera `document.fonts.ready` |

## 7. Próximos passos

- Troque `estilo.js` pelo estilo da sua marca (ou de cada cliente) e mantenha uma pasta de modelos por marca.
- Para vertical (9:16), crie um palco 1080×1920 numa cópia do `estilo.css` e ajuste o `viewport` do renderizador.
- Junte com o kit irmão [claude-edita-seu-video](https://github.com/inematds/claude-edita-seu-video) para b-roll e som.
