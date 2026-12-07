# 1. Recriar um estilo que você admira (a âncora)

Começar de um estilo que já funciona economiza horas de ajuste fino: margem, peso da fonte, tempo de entrada.
A cópia é só o ponto de partida. No passo 2 ela vira sua.

Abra o Claude Code (ou o Codex) numa pasta vazia e cole:

```text
Este é um vídeo cujo visual eu admiro: <LINK OU ARQUIVO>.
Quero recriar os gráficos animados que aparecem por cima da fala (números, listas, comparações, diagramas),
não o vídeo inteiro.

1. Baixe o vídeo e faça folhas de contato (1 quadro por segundo). Ache 3 ou 4 gráficos diferentes entre si.
2. Para cada um, meça quadro a quadro: posição, tamanho, fonte (ou a mais parecida), cores e tempo de entrada.
3. Recrie cada gráfico como uma página HTML de 1920x1080, animada em CSS/JS, com o tempo controlado por uma
   função quadro(t) (nada pode depender do relógio, para dar para renderizar quadro a quadro).
4. Monte uma página de comparação: o quadro original de um lado, a sua cópia do outro, e uma cortina que
   passa de um para o outro. Me mostre e diga onde ainda está diferente.
Não use nenhuma skill externa: faça do zero, para eu ver o processo.
```

O que você recebe: 3–4 páginas HTML e uma página de comparação. Se usar este kit, os gráficos já seguem o
contrato de `biblioteca/motor.js` (ver `biblioteca/modelos/titulo.html`).
