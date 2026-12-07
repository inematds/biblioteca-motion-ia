# Onde renderizar: no seu computador, na nuvem por segundo ou num servidor alugado

Editar com IA ainda é renderizar: 30 quadros por segundo, camadas por cima e um arquivo de vídeo no fim.
Isso pesa. São três lugares para rodar, cada um com seu uso.

| Onde | Como cobra | Bom para | Cuidado |
|---|---|---|---|
| **Seu computador** | nada a mais | começar, testar, quem não tem pressa | trava a máquina enquanto renderiza; não grave vídeo ao mesmo tempo |
| **Nuvem por segundo** (serviços que sobem uma máquina só durante o render) | por segundo de uso | quem está começando e quer liberar o computador; volume pequeno e irregular | tem custo para ligar e desligar; ponha limite de gasto |
| **Servidor dedicado** (aluguel mensal, de preferência com placa de vídeo) | mensalidade fixa | equipe, volume diário, fila de edições | paga mesmo parado; vale quando a fila nunca esvazia |

## Como escolher em 3 perguntas

1. **Quantos vídeos por semana?** Até uns 5: o seu computador resolve.
2. **Você precisa do computador livre enquanto renderiza?** Sim: nuvem por segundo.
3. **Tem uma fila todo dia, de mais de uma pessoa?** Sim: servidor dedicado com um "vigia" que pega o próximo da fila.

## Pedido para a IA montar o render fora da sua máquina

```text
Quero que o render dos meus gráficos (node ferramentas/renderizar.mjs) rode fora do meu computador.
Compare duas opções de nuvem cobrada por segundo e uma de servidor mensal para o meu volume: <N> vídeos por semana,
cada um com uns <M> gráficos de 5 s. Diga o custo estimado de cada uma, o que eu preciso criar de conta,
e só depois de eu escolher, monte o script que envia, espera e baixa o resultado.
Não crie conta nem gaste nada sem eu confirmar.
```

## O que medimos aqui

Os 13 modelos da biblioteca (cerca de 74 s de animação em 1920×1080, 30 quadros/s) num computador de 20 núcleos:
ver a tabela "Prova" no README. Renderizar mais rápido que o tempo real já é possível no próprio computador.
