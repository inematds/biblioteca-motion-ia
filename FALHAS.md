# Falhas (mais recente no topo)

| data | o que quebrou | menor correção | prompt \| infra |
|---|---|---|---|
| 2026-12-07 | guia EN/ES prometia cortar "I messed up/again", mas o cortador só tinha marcas em PT; pedido e mensagens ficaram em PT nas cópias | marcas EN/ES por palavra inteira no cortar.py + `guia/gera/pos-traducao.py` após cada tradução | prompt |
| 2026-12-07 | Aba de estilos não mudava os gráficos (trocar só o # do iframe não recarrega) | motor.js recarrega no hashchange | prompt |
| 2026-12-07 | Árvore: linhas de fora não chegavam aos cartões (tracejado com comprimento fixo) | getTotalLength() por caminho | prompt |
| 2026-12-07 | cortar.py: legenda automática "rolante" disparou 1.947 falsas tomadas repetidas | ignorar blocos < 0,3 s e frases contidas uma na outra | prompt |
