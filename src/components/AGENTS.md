# Components

## Shared UI

- Keep shared controls in `ui/`. Use `Button` from `button.tsx` for text actions and `size="icon"` with an accessible `aria-label` for icon actions. Preserve native button props.
- Compose controlled Radix dialogs in `dialogs.tsx`. Keep game state in sync through `onOpenChange`.
- Keep the logo and any components that depend on words, turns, or game state outside `ui/`. Follow the design tokens and visual rules in [DESIGN.md](../../DESIGN.md).

## Interaction

- The physical keyboard in `game.tsx` and the virtual keyboard in `keyboard.tsx` share the same actions. Ignore game shortcuts while a dialog is open. Enter confirms a change on the active tile and activates other focused controls normally. Only the selected tile is in the tab order. Arrow keys skip locked letters. Return focus to the tile after closing a dialog.
- Keep the `onMouseDown` handler on virtual keys. Without it, clicking a key and then pressing Enter can repeat the letter.
- In `board.tsx`, the cursor and error indices count only editable positions. Use `buildRow` to include locked letters in the displayed row. Keep the victory transition in sync with `revealDuration`.
- Show the full history in “Meu caminho”. Use `currentPath` to get the current word after an undo. Undoing a move costs one turn and stays in the history.
