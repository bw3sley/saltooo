# Desafios e dicionário

## Calendário

Em `challenges.ts`, cada entrada contém origem, destino e mínimo de turnos. As duas palavras têm o mesmo tamanho, de quatro a seis letras. A posição na lista define o dia a partir de `INICIO`. A lista recomeça ao final e o número do desafio continua crescendo. Reordenar a lista ou mudar a data inicial altera a correspondência com as partidas salvas.

## Verificar uma alteração

1. Use `menorCaminho` de `../utils/game.ts` com o dicionário do jogo. Cada troca altera uma letra e preserva todos os acertos. O mínimo é o número de palavras no caminho menos um.
2. Confira se há uma solução com palavras conhecidas. A busca também aceita grafias raras.
3. Rode `npm test` na raiz. O teste em `../utils/game.spec.ts` verifica os mínimos, a quantidade de pares e o reinício do ciclo. Ao ampliar o lote, revise também os casos que dependem do tamanho dele.

## Regenerar o dicionário

Na raiz, rode `node scripts/build-dictionary.mjs <pasta>` com os arquivos externos `lexico`, `conjugacoes` e `icf` de [fserb/pt-br](https://github.com/fserb/pt-br) na mesma pasta. O comando sobrescreve `public/words.txt`. Preserve `public/words.license.txt`.

O gerador escolhe uma grafia por chave sem acentos. Altere os filtros no gerador e confira a diferença na lista gerada. Repita a verificação de todos os mínimos, pois uma palavra nova pode encurtar vários caminhos.
