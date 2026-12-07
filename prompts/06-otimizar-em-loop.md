# 6. Otimizar em loop (deixar a máquina achar o caminho mais rápido)

```text
Quanto tempo esse fluxo levou de ponta a ponta? Meça cada etapa (corte, render dos gráficos, montagem).
Depois liste 5 ideias para cair pela metade (paralelizar, renderizar só o que mudou, reaproveitar prévia,
baixar a qualidade da prévia…). Teste uma de cada vez, meça de novo e fique com a que ganhou.
Pare quando chegar à metade do tempo ou depois de 5 tentativas, e me mostre a tabela antes × depois.
Não mude o resultado visual: compare um quadro de antes e de depois.
```

No nosso teste, só trocar 1 render por vez por 4 em paralelo já fez o tempo cair (ver README, "Prova").
Cuidado: loop longo esquenta a máquina e gasta o seu limite. Ponha um teto de tentativas.
