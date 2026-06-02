# Componentes

## Interface compartilhada

- Coloque os componentes básicos em `ui/`, um por arquivo. Use `button.tsx` para ações com texto, `icon-button.tsx` para ações só com ícone e `modal.tsx` para diálogos.
- Use `ComponentProps<"button">` para preservar as propriedades nativas. Forneça um rótulo acessível a cada botão de ícone. O modal usa `<dialog>` e sincroniza o fechamento nativo com o estado do jogo.
- Mantenha o logo e tudo que conhece palavras, turnos ou o estado da partida fora de `ui/`. Use os tokens e as regras visuais de [DESIGN.md](../../DESIGN.md).

## Interação

- O teclado físico de `game.tsx` e o virtual de `keyboard.tsx` usam as mesmas ações. Ignore atalhos do jogo com um diálogo aberto. Quando um botão tem foco, Enter pertence a ele.
- Preserve o tratamento de `onMouseDown` nas teclas virtuais. Sem ele, um clique seguido de Enter pode repetir a letra.
- Em `board.tsx`, o cursor e os índices de erro contam apenas posições editáveis. Use `montarLinha` para incluir as travas na exibição. Mantenha a transição da vitória sincronizada com `tempoDeRevelar`.
- Mostre o histórico completo em Meu caminho. Para recuperar a palavra atual após desfazer, use `caminhoAtual`. A volta permanece no histórico e custa um turno.
