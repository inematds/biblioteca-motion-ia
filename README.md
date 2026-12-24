# Biblioteca de motion com IA

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

[![Biblioteca de motion com IA: você grava, a IA edita no seu estilo](guia/assets/banner.jpg)](https://inematds.github.io/biblioteca-motion-ia/guia/)

## O que é

Você quer vídeos com gráficos animados que tenham a sua cara, sem passar a noite editando. Este kit gratuito é para
quem grava vídeo, dá aula ou edita para outras pessoas: traz uma biblioteca de 13 gráficos animados feitos como
página da web (que a IA sabe preencher), uma aba de estilos para você escolher o seu visual, o renderizador que
transforma tudo em vídeo e um cortador que tira pausas e erros da gravação. Para usar, basta um computador e a
assinatura do Claude ou do Codex: você cola um pedido e a IA faz o resto, pedindo licença antes de mexer.

## 📖 Guia de uso

Guia completo (landing + passo a passo): **https://inematds.github.io/biblioteca-motion-ia/guia/** ·
quer ver sem instalar? [abra a aba de estilos](https://inematds.github.io/biblioteca-motion-ia/estilos.html) ·
construir do zero: [PLAYBOOK.md](PLAYBOOK.md)

Você grava falando. A IA corta, escolhe o gráfico certo para cada ideia e monta, **no seu estilo**.
O segredo não é um programa de edição: é uma **biblioteca de gráficos animados em HTML** que a IA sabe ler,
preencher e renderizar. Este kit traz a biblioteca pronta (13 modelos), uma **aba de estilos** para você
escolher o seu visual entre 30 pares de fontes, 8 paletas, 5 fundos e 5 cartões, o **renderizador** que vira
MP4, um **cortador** pela fala e os 6 pedidos para a IA fazer tudo isso no seu vídeo.

> Kit irmão: [claude-edita-seu-video](https://github.com/inematds/claude-edita-seu-video) cobre o corte, o
> b-roll e o som em detalhe. Este aqui cobre a biblioteca de gráficos e o gosto.

## Comece colando isto no Claude Code (ou no Codex), aberto nesta pasta

```text
Leia o README e a pasta prompts/ deste kit. Abra a estilos.html para eu escolher o meu visual.
Depois que eu colar o meu estilo em biblioteca/estilo.js, renderize os 13 modelos em saida/ com
node ferramentas/renderizar.mjs biblioteca/modelos/*.html --saida saida --paralelo 4
e me mostre uma folha com um quadro de cada.
```

## O método em 6 passos (`prompts/`)

| Passo | Arquivo | O que acontece |
|---|---|---|
| 1 | `01-recriar-um-estilo.md` | A IA recria 3–4 gráficos de um vídeo que você admira (a âncora) |
| 2 | `02-variar-e-escolher.md` | Ela gera dezenas de variações; você só escolhe (`estilos.html`) |
| 3 | `03-expandir-a-biblioteca.md` | Mais 30 modelos no seu estilo, com subagentes em paralelo |
| 4 | `04-editar-o-video.md` | Corta pela fala e encaixa um gráfico em cada ideia |
| 5 | `05-virar-skill.md` | O que funcionou vira skill; cada correção vira regra |
| 6 | `06-otimizar-em-loop.md` | A IA mede e testa até o fluxo ficar mais rápido |

Mais: [`docs/ONDE-RENDERIZAR.md`](docs/ONDE-RENDERIZAR.md) (seu computador × nuvem por segundo × servidor
alugado) e [`docs/GANHAR-DINHEIRO.md`](docs/GANHAR-DINHEIRO.md) (o que é passageiro e o que dura).

## O que tem aqui

```
estilos.html                 aba de estilos: escolha e copie o seu visual
biblioteca/
  motor.js                   tempo controlado: quadro(t), dados e estilo pelo endereço
  estilo.css  estilo.js      o visual (tudo por variável) e a sua escolha
  modelos/*.html             13 modelos: titulo, numero, barras, funil, antes-depois, mito-fato, passos,
                             linha-tempo, arvore, regua, prompt, citacao, grafico-linha
ferramentas/
  renderizar.mjs             HTML → MP4 1920x1080, quadro a quadro, em paralelo (ou --previa em PNG)
  cortar.py                  tira silêncio, frase de erro ("errei", "de novo"; também em inglês e espanhol) e tomada repetida
prompts/  docs/
```

Cada modelo aceita seus textos e números sem mexer no código:
`biblioteca/modelos/numero.html#dados={"numero":48,"unidade":"vídeos","sub":"por mês"}`
ou, no render, `--dados dados.json`.

## Prova (medida em 07/12/2026, computador local de 20 núcleos)

| O quê | Resultado |
|---|---|
| 13 modelos, 2.232 quadros (74,4 s de vídeo 1920×1080, 30 q/s), 1 por vez | 117,3 s |
| os mesmos 13, 4 em paralelo | **37,1 s** (3,2× mais rápido, mais rápido que o tempo real) |
| os mesmos 13, 8 em paralelo | 44,0 s (piorou: mais nem sempre é melhor, por isso se mede) |
| cortador, teste controlado | saíram a frase "errei, de novo" e a tomada anterior; ficou a última tomada |

## Quanto custa

O guia e o kit são gratuitos. Você precisa de um computador e da assinatura do Claude ou do Codex; confira o preço no site oficial. O kit não usa API paga: a IA gasta o limite do seu plano, e cortar e gerar os vídeos no seu computador não tem cobrança por uso.

- **🧠 IA:** Recria estilos, cria gráficos novos, preenche os textos, monta o vídeo e guarda o método. Tudo isso gasta o limite do seu plano.
- **⚙️ Programa, sem IA:** A aba de estilos, o cortador e o renderizador rodam no seu computador, sem gastar IA. A transcrição sugerida também é local.
- **🔌 Serviço externo:** Nenhuma API paga. As fontes vêm do Google Fonts, sem chave no kit. Gerar os vídeos na nuvem ou em servidor alugado é opcional e pago.

## O que vem no kit

Este kit serve para você colocar gráficos animados com a sua cara nos vídeos e tirar pausas e erros que você avisou na fala, com a ajuda da IA que você já usa. Para isso, você recebe:

**As peças principais**

- **[13 gráficos animados](biblioteca/modelos)**: mostram números, barras, passos, linha do tempo, antes e depois e mais, com os seus textos no lugar dos exemplos.
- **[Aba de estilos](estilos.html)**: muda cor, fundo, cartão e fonte de todos os gráficos juntos e copia a sua escolha para você colar no kit.
- **[Motor dos gráficos](biblioteca/motor.js)**: calcula cada instante da animação e aplica o seu estilo e os seus dados em todos os modelos.
- **[Renderizador](ferramentas/renderizar.mjs)**: transforma os gráficos em vídeos Full HD, vários ao mesmo tempo, ou só em imagens para conferir. Usa Node e ffmpeg.
- **[Cortador de gravação](ferramentas/cortar.py)**: tira pausas e, com legenda, falas marcadas por “errei” e algumas repetições. Não acha outros erros. Usa Python e ffmpeg.
- **[6 pedidos prontos para a IA](prompts)**: guiam a IA: recriar um estilo, variar, criar mais gráficos, editar o vídeo, guardar o método e ganhar tempo.

**O que vem junto**

- **[Manual de construção](PLAYBOOK.md)**: ensina a montar o kit da pasta vazia, com pedidos para a IA, testes de conferência e erros comuns.
- **[Onde gerar os vídeos](docs/ONDE-RENDERIZAR.md)**: compara seu computador, nuvem paga por segundo e servidor alugado, e traz um pedido para a IA estimar os custos.
- **[Como virar trabalho](docs/GANHAR-DINHEIRO.md)**: apresenta três caminhos para trabalhar com edição e explica o que tende a durar, sem prometer ganho.

## Instalação técnica

- Node 18+ e Playwright: `npm i -g playwright && npx playwright install chromium`
- ffmpeg (com ffprobe) e Python 3.9+
- Internet na primeira vez (as fontes vêm do Google Fonts)

## O processo, do início ao fim

| # | Passo | Comando | Quem faz |
|---|---|---|---|
| 1 | Escolher o visual | abrir `estilos.html`, clicar, "Copiar meu estilo" → colar em `biblioteca/estilo.js` | 🧠 você |
| 2 | Conferir os modelos | `node ferramentas/renderizar.mjs biblioteca/modelos/*.html --saida previa --previa` | ⚙️ script |
| 3 | Criar mais modelos | `prompts/03-expandir-a-biblioteca.md` | 🤖 IA (subagentes) |
| 4 | Transcrever a gravação | Whisper local → `.srt` | ⚙️ script |
| 5 | Cortar | `python3 ferramentas/cortar.py bruto.mp4 --legenda bruto.srt --saida cortado.mp4` | ⚙️ script |
| 6 | Preencher e renderizar os gráficos | `node ferramentas/renderizar.mjs <modelos> --dados dados.json --saida saida --paralelo 4` | 🤖 IA + ⚙️ |
| 7 | Montar e revisar | `prompts/04-editar-o-video.md` (folha a cada 3 s antes de exportar) | 🤖 IA + 🧠 você |
| 8 | Guardar como skill | `prompts/05-virar-skill.md` | 🤖 IA |
| 9 | Deixar mais rápido | `prompts/06-otimizar-em-loop.md` | 🤖 IA |

## Licença

MIT. Conteúdo aberto e gratuito — [INEMA.CLUB](https://inema.club).
