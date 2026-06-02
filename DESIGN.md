# Salto — Duas palavras. Uma letra por vez.

## Product

Jogo diário de palavras em português brasileiro, solo e gratuito. Na tela principal, o jogador troca uma letra por vez até chegar ao destino no menor número de turnos possível. Cada palavra intermediária precisa existir.

Um desafio por dia para todos, renovado à meia-noite de Brasília. Cada par tem uma relação de significado e palavras de mesmo tamanho, com 4 a 6 letras. A seleção inicial prioriza soluções de 4 a 8 turnos.

## Audience and voice

Para quem gosta de resolver um desafio em uma pausa do dia, principalmente no celular. Usar português brasileiro, mensagens curtas e amigáveis e instruções que indiquem a próxima ação. Exemplo de erro — “Essa palavra não vale. Tente outra.”

## Mood

Calmo, elegante e preciso. Usar espaço livre e tipografia para destacar as palavras. Evitar neon, excesso de cores, aparência infantil e painéis cheios de indicadores.

## Brand

Símbolo ao lado do nome SALTO, em caixa alta. O símbolo é o Salto. A Ponte nova fica guardada em 03 · Drafts como alternativa. Domínio pretendido salto.ooo, ainda sem confirmar a disponibilidade. Família tipográfica Manrope.

| Uso | Marfim (padrão) | Ardósia (opcional) |
| --- | --- | --- |
| Fundo | #F8F5EC | #293548 |
| Texto | #222E29 | #F4F5F6 |
| Secundário | #54605A | #C1CBDA |
| Divisórias | #D6D2C7 | #526178 |
| Peça editável | #E8E4D8 | #404F64 |
| Peça bloqueada | #53B88B | #53B88B |
| Seleção | #166345 | #8CDDB6 |
| Erro | #A6323B | #FFA2A2 |

Usar texto #121416 sobre peças bloqueadas em ambos os temas. Alternar entre os temas em Configurações.

## References

- [Termo](https://term.ooo/) — simplicidade, peças e teclado. O Salto mantém o destino visível e dispensa o amarelo de posição incorreta.
- [Linear](https://linear.app/) — acabamento do tema escuro e cuidado tipográfico. Evitar a densidade de um painel de trabalho.
- [NYT Games no Mobbin](https://mobbin.com/screens/b55f1c23-ebb8-45b6-8c45-0569ec843154) — tabuleiro centralizado e ações secundárias discretas. O histórico cresce sem limite fixo de linhas.
- [Timeleft no Mobbin](https://mobbin.com/screens/3f27803f-f9fa-45d1-a16b-536a18ce6c3f) — referência para um tutorial inferior no celular, com exemplos de peças e uma ação principal.
- [Instagram no Mobbin](https://mobbin.com/screens/2d98c121-1285-42c8-bc6d-aaa7a9007323) — aproximar o botão de compartilhar do resultado.

## Constraints

### Partida

- Web responsiva e instalável, com prioridade para celular. Suportar teclado físico e virtual. Sem cadastro, anúncios, cronômetro, sequência de vitórias ou modo livre.
- Histórico em cima com rolagem, linha ativa vazia e destino logo abaixo dela. O jogador digita a próxima palavra e confirma com Enter, as peças giram da esquerda para a direita e os acertos ficam verdes. Letras verdes descem prontas para a linha seguinte e o cursor pula por cima.
- Bloquear acertos, inclusive os iniciais. A letra certa fica verde, sem cadeado. A última letra digitada fica em peso 800, com contorno na cor do texto. A próxima posição tem fundo claro e um cursor verde mais alto que as letras, para não parecer um “I”. Aceitar entrada sem acentos e exibir a grafia correta.
- Cada troca válida custa um turno. Erros preservam a palavra e contam separadamente. Só as letras trocadas ficam vermelhas, com o cursor na última, e a mensagem aparece embaixo da linha. Permitir palavras repetidas e desfazer quantas vezes for necessário. Cada desfazer custa um turno, restaura os bloqueios anteriores e fica no histórico.
- Salvar o progresso localmente. Uma partida oficial por dia, sem reinício, dicas ou revelação da solução. Na virada do dia, avisar e disponibilizar o novo desafio.
- Mostrar o mínimo de turnos só após a vitória. Compartilhar a evolução dos bloqueios, os turnos e o mínimo, sem revelar palavras intermediárias. Compactar repetições em partidas longas.
- Animar seleção, digitação, confirmação, bloqueio, erro, desfazer e vitória. Diferenciar a vitória perfeita e respeitar a preferência de movimento reduzido.

### Tamanho das peças

O lado padrão é 52 px. A partir de 768 px de largura e 800 px de altura, passa a 64 px.

### Telas pequenas

- A versão compacta entra quando a área visível tem menos de 700 px de altura. Cabeçalho e teclas passam a 48 px. As peças continuam em 52 px e só passam a 40 px quando a altura fica abaixo de 600 px.
- O histórico mostra quantas palavras couberem, no mínimo duas. As mais antigas ficam na rolagem.
- A partir de 320 × 520 px, desafio, linha digitada, destino e teclado cabem sem rolar a página. Abaixo disso, a página rola.
- Palavras de 6 letras usam peças de 40 px em qualquer celular com menos de 390 px de largura, para sobrar espaço para a seta do desfazer.
- Modais nunca passam da altura da tela. Se o conteúdo não couber, ele rola dentro do modal.

### Entregas no Paper

A página 02 · Telas reúne as versões para celular e computador. A página 03 · Drafts guarda as alternativas.

| Tela | Ação principal |
| --- | --- |
| Primeiro acesso e ajuda | Aprender com um exemplo e jogar |
| Partida inicial | Digitar a primeira palavra |
| Partida em andamento | Confirmar uma troca ou desfazer |
| Palavra inválida | Corrigir a tentativa |
| Vitória | Conferir o desempenho e compartilhar |
| Vitória perfeita | Celebrar o mínimo e compartilhar |
| Estatísticas | Consultar resultados acumulados |
| Configurações | Trocar o tema e reduzir animações. Vale na hora, sem botão de salvar |
| Desafio concluído | Rever o resultado e saber quando chega o próximo |

## Components

A tabela usa os nomes das peças do Paper, em 01 · Fundamentos. No código, os controles compartilhados ficam em `src/components/ui/` e os componentes do jogo em `src/components/`. O atributo `data-tema="ardosia"` altera os tokens de `src/app/globals.css` para toda a interface.

| Componente | Uso |
| --- | --- |
| Icone | Traços originais do Lucide 1.96.0. Usar só ícones desse pacote |
| Logo | Símbolo e nome. Usar o Salto |
| Tabuleiro | Histórico, linha digitada, revelação, erro e destino. Peças de 40 px no celular pequeno, 52 px no celular e no notebook baixo e 64 px no computador. Uma seta marca a palavra que voltou ao desfazer |
| Travessia | Só na B2. Palavra atual em cima, destino embaixo e colunas ligadas quando a letra está certa |
| Peca | Letra em 52, 40 ou 24 px, com todos os estados |
| LinhaPalavra | Palavra concluída, carregamento e exemplos do Como jogar |
| Tecla, Teclado | Teclado virtual em grade de 10 colunas, com Apagar no fim da segunda linha e Enter largo. Teclas de 58 px de altura, vãos de 4 e 6 px e margem lateral de 6 px no celular. O Enter acende quando a palavra está completa |
| Botao, BotaoIcone | Primário, secundário, textual e ícone |
| Cabecalho | Logotipo, ajuda, estatísticas e configurações |
| Contador | Turnos da partida |
| Aviso | Falha ao copiar, sucesso e sem internet. Erro de palavra aparece no Tabuleiro |
| Modal | Painel inferior no celular e central no computador |
| SeletorTema | Marfim e Ardósia |
| Chave | Liga e desliga uma preferência, como Reduzir animações |
| Palco | Base das telas de celular e computador, com espaço para um modal |
| Estatisticas | Com histórico e sem partidas |
| Resultado | Vitória e vitória perfeita |
| EstadoSistema | Falha, sem conexão e novo dia |

## Decisions log

- 2026-12-27 — Jogo implementado em Next.js. O lote inicial tem 40 desafios em `src/constants/challenges.ts`, com o mínimo calculado. O dicionário vem do fserb/pt-br (MIT). “Pongo” ficou de fora para manter LONGE → PERTO em 6 turnos.
- 2026-12-27 — O modal Meu caminho foi criado direto no código e ainda não existe no Paper.
- 2026-12-27 — Versão compacta desenhada em 02 · Telas para 320 × 568 e 1366 × 640, com um caso de 6 letras. Aguarda revisão.
- 2026-12-27 — Estado de erro refeito. A letra atual ganhou peso, a pedido. As telas de primeiro acesso, vitória, vitória perfeita, estatísticas, configurações e desafio concluído foram desenhadas em 02 · Telas e aguardam revisão.
- 2026-12-27 — Símbolo Salto escolhido, com a Ponte nova preservada. Partida desenhada em 02 · Telas para celular e computador, em Marfim e Ardósia.
- 2026-12-27 — O jogo passa a se chamar Salto. Arco e Pilar saem da disputa.
- 2026-12-27 — B3 aprovada. As letras verdes descem prontas. Teclado refeito com teclas maiores.
- 2026-12-27 — A pedido, a partida passa a seguir o gesto do Termo, digitar, Enter e pintar de verde. Desenhada como B3 em 03 · Drafts.
- 2026-12-27 — Capa criada em 00 · Capa. Ela mostra o caminho LONGE → MONGE → MONTE → PONTE → PONTO → PORTO → PERTO, usado também nos exemplos. Os testes confirmam o mínimo de 6 turnos com o dicionário atual.
- 2026-12-27 — Escolhida a B · Foco. A versão B2 · Travessia, em revisão, troca os rótulos Agora e Destino pela frase do desafio e por colunas ligadas.
- 2026-12-27 — O logotipo só com texto foi recusado. O cadeado saiu das letras verdes.
- 2026-12-27 — Três propostas da tela principal em 03 · Drafts. A · Escada (recomendada), B · Foco e C · Rodas.
- 2026-12-27 — Componentes aprovados nos dois temas, dentro de 01 · Fundamentos como no bw3sley.dev.
- 2026-12-27 — Fundamentos aprovados nos dois temas, incluindo Manrope. Os componentes seguirão as escalas da página 01 · Fundamentos.

- 2026-12-27 — Marfim substitui Grafite como padrão e Ardósia fica opcional. As duas pranchas seguem a organização de Fundamentos do bw3sley.dev, com Manrope em avaliação.

- 2026-12-27 — Briefing aprovado. [Fundações no Paper](https://app.paper.design/file/01MATVGPZHN1T5PV1THS13X8H6/Pa1) em revisão, com Manrope e texto secundário #ADB6BC propostos.

- 2026-12-27 — Escopo aprovado para celular e computador. Explorar três propostas só na tela principal para validar a interação antes de expandir o desenho.
- 2026-12-27 — Tema escuro, verde-menta e marca tipográfica para manter o foco nas palavras.
- 2026-12-27 — Desfazer consome um turno para permitir sair de impasses e preservar a comparação entre caminhos.

## Open questions

- O domínio salto.ooo está disponível?
