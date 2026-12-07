#!/bin/bash
# Imagens do guia (Codex image_gen, assinatura). 07/12/2026.
cd "$(dirname "$0")/.."
ESTILO="Horizontal 3:2 (1536x1024), fotografia publicitária de impacto, herói nítido, luz de estúdio limpa com contraluz, cores vivas (magenta, ciano, azul elétrico), amarelo #FACC15 só como pequeno acento. NUNCA banho âmbar, sépia ou laranja. Sem nenhum texto legível, sem logotipos, sem marcas, sem marca d'água."
declare -A P=(
 [quem-criador]="Uma criadora de conteúdo brasileira de uns 30 anos num pequeno estúdio caseiro com microfone e ring light, olhando sorridente um monitor onde aparecem cartões gráficos coloridos e animados (barras, números grandes) no mesmo estilo visual, sem texto legível."
 [quem-professor]="Um professor brasileiro de uns 50 anos com camisa social, gravando uma aula diante de uma câmera numa sala com estante de livros, com um notebook ao lado mostrando uma grade de pequenos gráficos animados coloridos, sem texto legível."
 [quem-editor]="Um editor de vídeo freelancer de uns 35 anos numa mesa com dois monitores: num, uma linha do tempo de edição; no outro, uma grade de dezenas de miniaturas de gráficos animados em estilos diferentes. Clima de produtividade, noite, luz de tela."
 [q-estilo]="Mãos de uma pessoa apontando para uma tela grande com uma grade de dezenas de miniaturas do mesmo gráfico em estilos diferentes (cores, fontes, fundos variados); uma das miniaturas está destacada com moldura luminosa. Sensação de escolher, não de criar do zero."
 [q-render]="Um computador de mesa potente e aberto com luzes, e saindo da tela uma fita de quadros de filme coloridos (pequenos gráficos animados) se transformando num rolo de vídeo. Sensação de velocidade e de fábrica de quadros, fundo escuro."
)
gera() {
  k=$1; [ -s assets/$k.jpg ] && { echo "$k já existe"; return; }
  d=$(mktemp -d)
  prompt="Use sua ferramenta de geração de imagem (image_gen) para criar UMA imagem e salve como arte.png neste diretório. Não crie nem edite nenhum outro arquivo.
Cena: ${P[$k]}
Estilo: $ESTILO
Ao terminar, responda só com o caminho do arquivo e o tamanho em pixels."
  (cd $d && timeout 900 codex exec --skip-git-repo-check --dangerously-bypass-approvals-and-sandbox "$prompt" < /dev/null > "$OLDPWD/gera/$k.log" 2>&1 || true)
  if [ -s $d/arte.png ]; then ffmpeg -v error -y -i $d/arte.png -vf scale=900:-2 -q:v 4 assets/$k.jpg && echo "$k OK"; else echo "$k FALHOU"; fi
}
[ $# -eq 0 ] && set -- "${!P[@]}"
for k in "$@"; do gera $k & done; wait; echo FIM
