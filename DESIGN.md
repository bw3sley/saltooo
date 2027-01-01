# Salto — Two words. One letter at a time.

## Product

Saltooo is a free daily word game for one player in Brazilian Portuguese. On the main screen, players change one letter at a time to reach the target word in as few turns as possible. Every intermediate word must be valid.

Everyone gets the same challenge each day at midnight Brasília time. Each pair consists of two words related in meaning and equal in length, with 4 to 6 letters each. The initial selection favors solutions that take 4 to 8 turns.

## Audience and voice

Design for people who enjoy solving a puzzle during a short break, usually on their phones. Write in Brazilian Portuguese. Keep messages short and friendly, and tell players what to do next. For example, an invalid word triggers “Essa palavra não vale. Tente outra.”

## Mood

Aim for a calm, elegant, precise feel. Use whitespace and typography to draw attention to the words. Avoid neon, too many colors, a childish look, and dashboards crowded with indicators.

## Brand

Place the Salto symbol beside the uppercase wordmark SALTOOO. Keep Ponte nova as an alternative in 03 · Drafts. The preferred domain is salto.ooo. Availability is unconfirmed. Use Manrope throughout.

| Role | Ivory (default) | Slate (optional) |
| --- | --- | --- |
| Background | #F8F5EC | #293548 |
| Text | #222E29 | #F4F5F6 |
| Secondary text | #54605A | #C1CBDA |
| Dividers | #D6D2C7 | #526178 |
| Editable tile | #E8E4D8 | #404F64 |
| Locked tile | #53B88B | #53B88B |
| Selection | #166345 | #8CDDB6 |
| Error | #A6323B | #FFA2A2 |

Use #121416 for text on locked tiles in both themes. Players can switch themes in “Configurações”.

## References

- [From To](https://www.quickbreak.io/pt/from-to) — Select one tile in a prefilled word and jump back through the path. Credit Quick Break in the help dialog.
- [Termo](https://term.ooo/) — Simplicity, tiles, and keyboard. Salto keeps the target visible and omits yellow feedback for misplaced letters.
- [Linear](https://linear.app/) — Dark theme details and typography. Avoid the density of a work dashboard.
- [NYT Games on Mobbin](https://mobbin.com/screens/b55f1c23-ebb8-45b6-8c45-0569ec843154) — Centered board and understated secondary actions. The history has no fixed row limit.
- [Timeleft on Mobbin](https://mobbin.com/screens/3f27803f-f9fa-45d1-a16b-536a18ce6c3f) — A mobile tutorial in a bottom sheet with example tiles and one primary action.
- [Instagram on Mobbin](https://mobbin.com/screens/2d98c121-1285-42c8-bc6d-aaa7a9007323) — Place the share button close to the result.

## Constraints

### Gameplay

- Build a responsive, installable web app for mobile first. Support physical and on-screen keyboards. Omit registration, ads, timers, winning streaks, and free play.
- Center the header over the keyboard. Label the current word “Agora” and the goal “Destino”. Keep the scrollable path above the prefilled active row and the target below it.
- Select an editable tile by touch or with the left and right arrows. Highlight it with a green border and underline. Typing replaces the pending change. Enter confirms it and Backspace restores the previous word. Skip green tiles, including matches in the starting word.
- Each valid change costs one turn. Keep the word intact on error and count errors separately. Turn only the changed letters red, place the cursor on the last changed letter, and show the message below the row. Allow repeated words and unlimited undos. Each undo costs one turn, restores the previous locks, and appears in the history.
- Save progress locally. Allow one official game per day, with no restarts, hints, or solution reveals. When the day changes, notify players and make the new challenge available.
- Show the minimum turn count only after a win. Shared results show how the locked letters progressed, the player's turn count, and the minimum. Keep intermediate words hidden. Compress repeated patterns in long games.
- Animate selection, typing, confirmation, locking, errors, undo, and victory. Give perfect wins a distinct animation and respect reduced motion preferences.

### Tile size

Tiles are 52 px square by default. Increase them to 64 px when the viewport is at least 768 px wide and 800 px tall.

### Small screens

- Switch to the compact layout below 700 px of viewport height. The header and keys become 48 px tall. Tiles stay at 52 px until the height drops below 600 px, when they shrink to 40 px.
- Show as many words as fit in the history, with a minimum of two. Players can scroll to older words.
- At 320 × 520 px and above, the challenge, active row, target, and keyboard must fit without page scrolling. Allow the page to scroll below that size.
- For 6-letter words on phones narrower than 390 px, use 40 px tiles to leave room for the undo arrow.
- Keep modals within the viewport height. Let their contents scroll internally when needed.

### Paper deliverables

The 02 · Telas page contains mobile and desktop designs. Keep alternatives in 03 · Drafts.

| Screen | Primary action |
| --- | --- |
| First visit and help | Learn from an example and start playing |
| New game | Type the first word |
| Game in progress | Confirm a change or undo a move |
| Invalid word | Correct the entry |
| Win | Review performance and share |
| Perfect win | Celebrate reaching the minimum and share |
| Statistics | Review cumulative results |
| Settings | Switch themes and reduce motion. Changes apply immediately without a save button |
| Completed challenge | Review the result and see when the next challenge arrives |

## Components

The first column uses the component names from 01 · Fundamentos in Paper. In code, shared controls live in `src/components/ui/` and game components in `src/components/`. The `data-tema="ardosia"` attribute switches the design tokens in `src/app/globals.css` across the entire UI.

| Component | Usage |
| --- | --- |
| Icone | Use only icons from Lucide 1.96.0 and preserve their original strokes |
| Logo | Symbol and wordmark. Use the Salto symbol |
| Tabuleiro | History, active row, reveal, error, and target. Use 40 px tiles on small phones, 52 px on phones and laptops with short screens, and 64 px on desktops. Select the arrow next to an earlier word to return to it, spending one turn per step |
| Travessia | B2 only. Place the current word above the target and connect the columns where letters match |
| Peca | Letter tile in all states at 52, 40, or 24 px |
| LinhaPalavra | Completed word, loading state, and examples in “Como jogar” |
| Tecla, Teclado | On-screen keyboard with a 10-column grid, “Apagar” at the end of the second row, and a wide Enter key. On mobile, use 58 px tall keys, 4 and 6 px gaps, and 6 px side margins. Enter lights up after one letter changes |
| Botao, BotaoIcone | Primary, secondary, text, and icon buttons |
| Cabecalho | Logo, help, statistics, and settings |
| Contador | Turn count for the current game |
| Aviso | Copy failure, success, and offline messages. Show word errors on Tabuleiro |
| Modal | Bottom sheet on mobile and centered dialog on desktop |
| SeletorTema | “Marfim” (Ivory) and “Ardósia” (Slate) |
| Chave | Toggle a preference such as “Reduzir animações” |
| Palco | Base layout for mobile and desktop screens, with room for a modal |
| Estatisticas | Statistics with game history and an empty state for players with no games |
| Resultado | Win and perfect win |
| EstadoSistema | Failure, offline, and new day states |

## Decisions log

- 2026-12-27 — Implemented the game in Next.js. The initial batch in `src/constants/challenges.ts` includes 40 challenges with calculated minimum turn counts. The dictionary comes from fserb/pt-br (MIT). Excluded “Pongo” to keep the minimum for LONGE → PERTO at 6 turns.
- 2026-12-27 — Built the “Meu caminho” modal directly in code. It has no Paper design yet.
- 2026-12-27 — Designed compact layouts in 02 · Telas for 320 × 568 and 1366 × 640, including a 6-letter example. Awaiting review.
- 2026-12-27 — Revised the error state and increased the current letter's font weight as requested. The first visit, win, perfect win, statistics, settings, and completed challenge screens in 02 · Telas await review.
- 2026-12-27 — Selected the Salto symbol and kept Ponte nova as an alternative. Designed mobile and desktop gameplay in both Ivory and Slate in 02 · Telas.
- 2026-12-27 — Chose Salto as the game's name. Dropped Arco and Pilar from consideration.
- 2026-12-27 — Approved B3. Green letters now carry over automatically. Redesigned the keyboard with larger keys.
- 2026-12-27 — As requested, adopted Termo's interaction pattern. Players type a word, press Enter, and see correct letters turn green. Designed this as B3 in 03 · Drafts.
- 2026-12-27 — Created the cover in 00 · Capa. It shows the path LONGE → MONGE → MONTE → PONTE → PONTO → PORTO → PERTO, also used in examples. Tests confirm a minimum of 6 turns with the current dictionary.
- 2026-12-27 — Selected B · Foco. The B2 · Travessia variant, under review, replaces the “Agora” and “Destino” labels with the challenge prompt and connected columns.
- 2026-12-27 — Rejected the text-only logo and removed the padlock from green letters.
- 2026-12-27 — Created three main screen concepts in 03 · Drafts, with A · Escada as the recommendation alongside B · Foco and C · Rodas.
- 2026-12-27 — Approved components for both themes in 01 · Fundamentos, following the organization used in bw3sley.dev.
- 2026-12-27 — Approved the foundations for both themes, including Manrope. Components will use the scales in 01 · Fundamentos.
- 2026-12-27 — Ivory replaced Graphite as the default theme. Slate remains optional. Both artboards follow the foundations layout from bw3sley.dev. Manrope is under consideration.
- 2026-12-27 — Approved the brief. [Foundations in Paper](https://app.paper.design/file/01MATVGPZHN1T5PV1THS13X8H6/Pa1) are under review, with Manrope and #ADB6BC proposed for the typeface and secondary text color, respectively.
- 2026-12-27 — Approved the scope for mobile and desktop. Explore three concepts for the main screen alone to validate the interaction before designing other screens.
- 2026-12-27 — Chose a dark theme, mint green, and a wordmark to keep the focus on the words.
- 2026-12-27 — Each undo costs a turn so players can get unstuck while keeping paths comparable.

## Open questions

- Is the domain salto.ooo available?
