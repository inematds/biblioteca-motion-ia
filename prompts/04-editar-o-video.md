# 4. Editar o vídeo com a biblioteca

```text
Edite a abertura do meu vídeo <ARQUIVO> (os primeiros 30 a 60 segundos) usando a biblioteca de gráficos.
1. Transcreva com tempos (Whisper local) e gere a legenda .srt.
2. Corte com `python3 ferramentas/cortar.py <ARQUIVO> --legenda <SRT> --saida cortado.mp4`
   (sai silêncio, frase com "errei/de novo" (ou "I messed up/again", "me equivoqué/otra vez") e tomada repetida; fica a última tomada).
3. Para cada ideia importante da fala, escolha um modelo da biblioteca, preencha os dados (textos e números
   ditos) e renderize com `node ferramentas/renderizar.mjs`.
4. Monte: rosto em tela cheia no começo, gráfico por cima quando a fala pedir, volta ao rosto.
   Nos 3 primeiros segundos, a imagem mais forte que você tiver.
5. Me mostre uma folha com 1 quadro a cada 3 s antes de exportar.
Se a minha fala tiver várias tomadas, use a última.
```
