# Challenges and dictionary

## Schedule

Each entry in `challenges.ts` contains a starting word, a target word, and the minimum number of turns. Both words must have the same length, from four to six letters. Each entry's position in the list determines its date, starting from `START_DATE`. The list repeats when it ends, and the challenge number keeps increasing. Reordering the list or changing the start date affects how challenges map to saved games.

## Verify a change

1. Run `shortestPath` from `../utils/game.ts` with the game dictionary. Each move changes one letter and preserves all correct letters in their positions. The minimum number of turns equals the number of words in the path minus one.
2. Check that players can solve the challenge using familiar words. The search also accepts rare spellings.
3. Run `npm test` from the project root. The test in `../utils/game.spec.ts` checks the minimum turn counts, the number of pairs, and when the cycle restarts. When adding pairs, also review cases that depend on the size of the list.

## Regenerate the dictionary

Place the external files `lexico`, `conjugacoes`, and `icf` from [fserb/pt-br](https://github.com/fserb/pt-br) in the same folder. From the project root, run `node scripts/build-dictionary.mjs <folder>`. The command overwrites `public/words.txt`. Preserve `public/words.license.txt`.

The generator selects one spelling per accent-free key. Change the filters in the generator and review the diff for the generated list. Recheck every minimum turn count because one new word can shorten several paths.
