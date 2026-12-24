# Biblioteca de motion con IA

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

[![Biblioteca de motion con IA: tú grabas, la IA edita a tu estilo](guia/assets/banner-es.jpg)](https://inematds.github.io/biblioteca-motion-ia/guia/es/)

## Qué es

Quieres videos con gráficos animados que tengan tu sello, sin pasarte la noche editando. Este kit gratuito es para
quien graba videos, da clases o edita para otras personas: incluye una biblioteca de 13 gráficos animados hechos como
página web (que la IA sabe completar), una pestaña de estilos para que elijas tu look, el renderizador que
convierte todo en video y un recortador que quita pausas y errores de la grabación. Para usarlo, basta con una computadora y la
suscripción a Claude o a Codex: pegas una solicitud y la IA hace el resto, pidiendo permiso antes de tocar nada.

## 📖 Guía de uso

Guía completa (landing + paso a paso): **https://inematds.github.io/biblioteca-motion-ia/guia/es/** ·
¿quieres verlo sin instalar? [abre la pestaña de estilos](https://inematds.github.io/biblioteca-motion-ia/estilos.html) ·
construir desde cero: [PLAYBOOK.md](PLAYBOOK.md) (en portugués)

Tú grabas hablando. La IA recorta, elige el gráfico adecuado para cada idea y arma, **a tu estilo**.
El secreto no es un programa de edición: es una **biblioteca de gráficos animados en HTML** que la IA sabe leer,
completar y renderizar. Este kit trae la biblioteca lista (13 plantillas), una **pestaña de estilos** para que
elijas tu look entre 30 pares de fuentes, 8 paletas, 5 fondos y 5 tarjetas, el **renderizador** que genera
MP4, un **recortador** basado en el habla y las 6 solicitudes para que la IA haga todo esto en tu video.

> Kit hermano: [claude-edita-seu-video](https://github.com/inematds/claude-edita-seu-video) cubre el recorte, el
> b-roll y el sonido en detalle. Este cubre la biblioteca de gráficos y el gusto.

## Empieza pegando esto en Claude Code (o en Codex), abierto en esta carpeta

```text
Leia o README e a pasta prompts/ deste kit. Abra a estilos.html para eu escolher o meu visual.
Depois que eu colar o meu estilo em biblioteca/estilo.js, renderize os 13 modelos em saida/ com
node ferramentas/renderizar.mjs biblioteca/modelos/*.html --saida saida --paralelo 4
e me mostre uma folha com um quadro de cada.
```

## El método en 6 pasos (`prompts/`)

| Paso | Archivo | Qué sucede |
|---|---|---|
| 1 | `01-recriar-um-estilo.md` | La IA recrea 3–4 gráficos de un video que admiras (el ancla) |
| 2 | `02-variar-e-escolher.md` | Genera decenas de variaciones; tú solo eliges (`estilos.html`) |
| 3 | `03-expandir-a-biblioteca.md` | 30 plantillas más a tu estilo, con subagentes en paralelo |
| 4 | `04-editar-o-video.md` | Recorta según el habla y encaja un gráfico en cada idea |
| 5 | `05-virar-skill.md` | Lo que funcionó se convierte en skill; cada corrección se vuelve regla |
| 6 | `06-otimizar-em-loop.md` | La IA mide y prueba hasta que el flujo sea más rápido |

Más: [`docs/ONDE-RENDERIZAR.md`](docs/ONDE-RENDERIZAR.md) (tu computadora × nube por segundo × servidor
alquilado) y [`docs/GANHAR-DINHEIRO.md`](docs/GANHAR-DINHEIRO.md) (qué es pasajero y qué perdura).

## Qué hay aquí

```
estilos.html                 aba de estilos: escolha e copie o seu visual
biblioteca/
  motor.js                   tempo controlado: quadro(t), dados e estilo pelo endereço
  estilo.css  estilo.js      o visual (tudo por variável) e a sua escolha
  modelos/*.html             13 modelos: titulo, numero, barras, funil, antes-depois, mito-fato, passos,
                             linha-tempo, arvore, regua, prompt, citacao, grafico-linha
ferramentas/
  renderizar.mjs             HTML → MP4 1920x1080, quadro a quadro, em paralelo (ou --previa em PNG)
  cortar.py                  quita silencio, la frase de error ("errei", "me equivoqué", "otra vez"…) y la toma repetida
prompts/  docs/
```

Cada plantilla acepta tus textos y números sin tocar el código:
`biblioteca/modelos/numero.html#dados={"numero":48,"unidade":"vídeos","sub":"por mês"}`
o, en el render, `--dados dados.json`.

## Prueba (medida el 07/12/2026, computadora local de 20 núcleos)

| Qué | Resultado |
|---|---|
| 13 plantillas, 2.232 cuadros (74,4 s de video 1920×1080, 30 c/s), 1 a la vez | 117,3 s |
| las mismas 13, 4 en paralelo | **37,1 s** (3,2× más rápido, más rápido que el tiempo real) |
| las mismas 13, 8 en paralelo | 44,0 s (empeoró: más no siempre es mejor, por eso se mide) |
| recortador, prueba controlada | se eliminaron la frase "errei, de novo" y la toma anterior; quedó la última toma |

## Cuánto cuesta

La guía y el kit son gratuitos. Necesitas una computadora y la suscripción de Claude o de Codex; revisa el precio en el sitio oficial. El kit no usa API de pago: la IA gasta el límite de tu plan, y cortar y generar los videos en tu computadora no tiene cobro por uso.

- **🧠 IA:** Recrea estilos, crea gráficos nuevos, llena los textos, arma el video y guarda el método. Todo eso gasta el límite de tu plan.
- **⚙️ Programa, sin IA:** La pestaña de estilos, el cortador y el renderizador se ejecutan en tu computadora, sin gastar IA. La transcripción sugerida también es local.
- **🔌 Servicio externo:** Ninguna API de pago. Las fuentes vienen de Google Fonts, sin clave en el kit. Generar los videos en la nube o en un servidor alquilado es opcional y de pago.

## Qué incluye el kit

Este kit te ayuda a poner gráficos animados que tengan tu sello en tus videos y a quitar las pausas y los errores que señalaste al hablar, con la ayuda de la IA que ya usas. Para eso, recibes lo siguiente:

**Las piezas principales**

- **[13 gráficos animados](biblioteca/modelos)**: muestran números, barras, pasos, líneas de tiempo, comparaciones de antes y después y más, con tus propios textos en lugar de los ejemplos.
- **[Pestaña de estilos](estilos.html)**: cambia el color, el fondo, la tarjeta y la fuente de todos los gráficos al mismo tiempo y copia tu elección para que la pegues en el kit.
- **[Motor de los gráficos](biblioteca/motor.js)**: calcula cada instante de la animación y aplica tu estilo y tus datos a todos los modelos.
- **[Renderizador](ferramentas/renderizar.mjs)**: convierte los gráficos en videos Full HD, varios al mismo tiempo, o genera imágenes para que los revises. Usa Node y ffmpeg.
- **[Cortador de grabaciones](ferramentas/cortar.py)**: quita las pausas y, si hay subtítulos, los fragmentos que marcaste con «me equivoqué» y algunas repeticiones. No detecta otros errores. Usa Python y ffmpeg.
- **[6 pedidos listos para la IA](prompts)**: guían a la IA para recrear un estilo, probar variantes, crear más gráficos, editar el video, guardar el método y ahorrar tiempo.

**Qué más incluye**

- **[Manual para armar el kit (en portugués)](PLAYBOOK.md)**: te enseña a armar el kit desde una carpeta vacía, con pedidos para la IA, pruebas para revisar que todo funcione y una lista de errores comunes.
- **[Dónde generar los videos (en portugués)](docs/ONDE-RENDERIZAR.md)**: compara tres opciones, tu computadora, un servicio en la nube que cobra por segundo y un servidor alquilado, e incluye un pedido para que la IA estime los costos.
- **[Cómo dedicarte a la edición (en portugués)](docs/GANHAR-DINHEIRO.md)**: presenta tres formas de trabajar en edición y explica cuáles suelen sostenerse con el tiempo, sin prometer ingresos.

## Instalación técnica

- Node 18+ y Playwright: `npm i -g playwright && npx playwright install chromium`
- ffmpeg (con ffprobe) y Python 3.9+
- Internet la primera vez (las fuentes vienen de Google Fonts)

## El proceso, de principio a fin

| # | Paso | Comando | Quién lo hace |
|---|---|---|---|
| 1 | Elegir el look | abrir `estilos.html`, hacer clic, "Copiar meu estilo" → pegar en `biblioteca/estilo.js` | 🧠 tú |
| 2 | Revisar las plantillas | `node ferramentas/renderizar.mjs biblioteca/modelos/*.html --saida previa --previa` | ⚙️ script |
| 3 | Crear más plantillas | `prompts/03-expandir-a-biblioteca.md` | 🤖 IA (subagentes) |
| 4 | Transcribir la grabación | Whisper local → `.srt` | ⚙️ script |
| 5 | Recortar | `python3 ferramentas/cortar.py bruto.mp4 --legenda bruto.srt --saida cortado.mp4` | ⚙️ script |
| 6 | Completar y renderizar los gráficos | `node ferramentas/renderizar.mjs <modelos> --dados dados.json --saida saida --paralelo 4` | 🤖 IA + ⚙️ |
| 7 | Armar y revisar | `prompts/04-editar-o-video.md` (hoja cada 3 s antes de exportar) | 🤖 IA + 🧠 tú |
| 8 | Guardar como skill | `prompts/05-virar-skill.md` | 🤖 IA |
| 9 | Hacerlo más rápido | `prompts/06-otimizar-em-loop.md` | 🤖 IA |

## Licencia

MIT. Contenido abierto y gratuito — [INEMA.CLUB](https://inema.club).
