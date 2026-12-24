# AI Motion Library

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

[![AI Motion Library: you record, the AI edits in your style](guia/assets/banner-en.jpg)](https://inematds.github.io/biblioteca-motion-ia/guia/en/)

## What it is

You want videos with animated graphics that look like you, without spending the night editing. This free kit is for
anyone who records videos, teaches, or edits for others. It includes a library of 13 animated graphics built as
web pages (which the AI knows how to fill in), a styles tab so you can choose your look, the renderer that
turns everything into video, and a cutter that removes pauses and mistakes from the recording. To use it, all you need is a computer and a
Claude or Codex subscription: you paste a request and the AI does the rest, asking permission before making changes.

## 📖 User guide

Full guide (landing page + step by step): **https://inematds.github.io/biblioteca-motion-ia/guia/en/** ·
want to see it without installing? [open the styles tab](https://inematds.github.io/biblioteca-motion-ia/estilos.html) ·
build from scratch: [PLAYBOOK.md](PLAYBOOK.md) (in Portuguese)

You record yourself talking. The AI cuts, picks the right graphic for each idea, and assembles it all, **in your style**.
The secret isn't an editing program: it's a **library of animated graphics in HTML** that the AI knows how to read,
fill in, and render. This kit includes the ready-made library (13 templates), a **styles tab** so you can
choose your look from 30 font pairings, 8 palettes, 5 backgrounds, and 5 cards, the **renderer** that outputs
MP4, a speech-based **cutter**, and the 6 prompts for the AI to do all of this on your video.

> Sister kit: [claude-edita-seu-video](https://github.com/inematds/claude-edita-seu-video) covers cutting,
> b-roll, and sound in detail. This one covers the graphics library and taste.

## Start by pasting this into Claude Code (or Codex), opened in this folder

```text
Leia o README e a pasta prompts/ deste kit. Abra a estilos.html para eu escolher o meu visual.
Depois que eu colar o meu estilo em biblioteca/estilo.js, renderize os 13 modelos em saida/ com
node ferramentas/renderizar.mjs biblioteca/modelos/*.html --saida saida --paralelo 4
e me mostre uma folha com um quadro de cada.
```

## The method in 6 steps (`prompts/`)

| Step | File | What happens |
|---|---|---|
| 1 | `01-recriar-um-estilo.md` | The AI recreates 3–4 graphics from a video you admire (the anchor) |
| 2 | `02-variar-e-escolher.md` | It generates dozens of variations; you just choose (`estilos.html`) |
| 3 | `03-expandir-a-biblioteca.md` | 30 more templates in your style, using parallel subagents |
| 4 | `04-editar-o-video.md` | Cuts based on speech and fits a graphic to each idea |
| 5 | `05-virar-skill.md` | What worked becomes a skill; every correction becomes a rule |
| 6 | `06-otimizar-em-loop.md` | The AI measures and tests until the workflow gets faster |

More: [`docs/ONDE-RENDERIZAR.md`](docs/ONDE-RENDERIZAR.md) (your computer × per-second cloud × rented
server) and [`docs/GANHAR-DINHEIRO.md`](docs/GANHAR-DINHEIRO.md) (what's fleeting and what lasts).

## What's included

```
estilos.html                 aba de estilos: escolha e copie o seu visual
biblioteca/
  motor.js                   tempo controlado: quadro(t), dados e estilo pelo endereço
  estilo.css  estilo.js      o visual (tudo por variável) e a sua escolha
  modelos/*.html             13 modelos: titulo, numero, barras, funil, antes-depois, mito-fato, passos,
                             linha-tempo, arvore, regua, prompt, citacao, grafico-linha
ferramentas/
  renderizar.mjs             HTML → MP4 1920x1080, quadro a quadro, em paralelo (ou --previa em PNG)
  cortar.py                  removes silence, the mistake line ("errei", "I messed up", "again"…) and the repeated take
prompts/  docs/
```

Each template accepts your text and numbers without touching the code:
`biblioteca/modelos/numero.html#dados={"numero":48,"unidade":"vídeos","sub":"por mês"}`
or, at render time, `--dados dados.json`.

## Proof (measured on 12/07/2026, local 20-core computer)

| What | Result |
|---|---|
| 13 templates, 2,232 frames (74.4 s of 1920×1080 video, 30 fps), 1 at a time | 117.3 s |
| the same 13, 4 in parallel | **37.1 s** (3.2× faster, faster than real time) |
| the same 13, 8 in parallel | 44.0 s (worse: more isn't always better, which is why we measure) |
| cutter, controlled test | the phrase "errei, de novo" and the previous take were removed; the last take was kept |

## How much it costs

The guide and the kit are free. You need a computer and a Claude or Codex subscription; check the price on the official website. The kit doesn't use a paid API: the AI uses up your plan's limit, and cutting and rendering the videos on your computer has no usage charges.

- **🧠 AI:** Recreates styles, creates new graphics, fills in the text, assembles the video and saves the method. All of this uses up your plan's limit.
- **⚙️ Software, no AI:** The styles tab, the cutter and the renderer run on your computer, without using AI. The suggested transcription is also local.
- **🔌 External service:** No paid API. The fonts come from Google Fonts, with no key in the kit. Rendering the videos in the cloud or on a rented server is optional and paid.

## What’s in the kit

This kit helps you add animated graphics that look like you to your videos and cut pauses and mistakes you flag out loud, with help from the AI you already use. Here’s what you get:

**The main pieces**

- **[13 animated graphics](biblioteca/modelos)**: show numbers, bars, steps, timelines, before and after comparisons, and more, with your text in place of the examples.
- **[Styles tab](estilos.html)**: changes the colors, backgrounds, cards, and fonts across all graphics at once and copies your choices so you can paste them into the kit.
- **[Graphics engine](biblioteca/motor.js)**: calculates how the animation looks at each moment and applies your style and data to every template.
- **[Renderer](ferramentas/renderizar.mjs)**: turns several graphics into Full HD videos at once or exports still images for review. It uses Node and FFmpeg.
- **[Recording cutter](ferramentas/cortar.py)**: removes pauses and uses captions to cut takes you flag by saying “I messed up” and some repeated lines. It cannot detect other mistakes. It uses Python and FFmpeg.
- **[6 ready-made prompts for the AI](prompts)**: guide the AI through recreating a style, showing variations, creating more graphics, editing the video, saving the method, and speeding up the process.

**What else is included**

- **[Build guide (in Portuguese)](PLAYBOOK.md)**: shows you how to build the kit from an empty folder, with prompts for the AI, tests to check your work, and common mistakes.
- **[Where to render your videos (in Portuguese)](docs/ONDE-RENDERIZAR.md)**: compares your computer, cloud computing billed by the second, and a rented server, and includes a prompt the AI can use to estimate costs.
- **[How to turn editing into paid work (in Portuguese)](docs/GANHAR-DINHEIRO.md)**: lays out three ways to work in video editing and explains which opportunities tend to last, without promising earnings.

## Technical installation

- Node 18+ and Playwright: `npm i -g playwright && npx playwright install chromium`
- ffmpeg (with ffprobe) and Python 3.9+
- Internet access the first time (fonts come from Google Fonts)

## The process, start to finish

| # | Step | Command | Who does it |
|---|---|---|---|
| 1 | Choose your look | open `estilos.html`, click, "Copiar meu estilo" → paste into `biblioteca/estilo.js` | 🧠 you |
| 2 | Check the templates | `node ferramentas/renderizar.mjs biblioteca/modelos/*.html --saida previa --previa` | ⚙️ script |
| 3 | Create more templates | `prompts/03-expandir-a-biblioteca.md` | 🤖 AI (subagents) |
| 4 | Transcribe the recording | local Whisper → `.srt` | ⚙️ script |
| 5 | Cut | `python3 ferramentas/cortar.py bruto.mp4 --legenda bruto.srt --saida cortado.mp4` | ⚙️ script |
| 6 | Fill in and render the graphics | `node ferramentas/renderizar.mjs <modelos> --dados dados.json --saida saida --paralelo 4` | 🤖 AI + ⚙️ |
| 7 | Assemble and review | `prompts/04-editar-o-video.md` (a contact sheet every 3 s before exporting) | 🤖 AI + 🧠 you |
| 8 | Save as a skill | `prompts/05-virar-skill.md` | 🤖 AI |
| 9 | Make it faster | `prompts/06-otimizar-em-loop.md` | 🤖 AI |

## License

MIT. Open and free content — [INEMA.CLUB](https://inema.club).
