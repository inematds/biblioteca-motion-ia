# CLAUDE.md — biblioteca-motion-ia

- Kit aberto INEMA. Commits: autor `inematds <inematds@gmail.com>`. Nunca commitar MP4/PNG gerados (`saida/`, `previa/`).
- Modelo novo segue o contrato de `biblioteca/motor.js`: `window.MODELO = {duracao, dados, montar(raiz,dados), quadro(t,dados)}`;
  nada pode depender do relógio. Testar com `node ferramentas/renderizar.mjs <arquivo> --saida previa --previa` (sai ✓ sem erro).
- Cor só por variável CSS (`estilo.css`); fundo claro: o acento nunca é letra, só preenchimento/marca-texto.
- Ao mudar o fluxo, atualizar "O processo, do início ao fim" no README (PT/EN/ES) e o guia.
