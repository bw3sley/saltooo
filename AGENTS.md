# Salto

Jogo solo de palavras em português brasileiro. Todos recebem o mesmo desafio à meia-noite de Brasília. O progresso fica no navegador.

## Ambiente

Use npm. Em um checkout novo, rode `npm ci`. Use `npm run dev` para desenvolvimento e `npm start` para servir o resultado de `npm run build`.

## Organização

- Use nomes em inglês, em `kebab-case` minúsculo, para arquivos e pastas. Preserve os nomes convencionais dos guias de agentes e design. Mantenha a interface em português brasileiro.
- Use exports nomeados nos módulos da aplicação. Os arquivos especiais do Next.js seguem as convenções do framework.
- Use `./` na mesma pasta e `@/` para atravessar pastas. O alias aponta para `src/` em `tsconfig.json` e `vitest.config.ts`.
- Mantenha as páginas e rotas em `src/app/`. A rota dinâmica `GET /api/challenge` entrega apenas o desafio do dia. A lista em `src/constants/challenges.ts` fica fora do código do cliente.
- Centralize as requisições em `src/http/game.ts`. A lógica de partida em `src/utils/game.ts` deve continuar executável sem React, navegador ou rede.
- O estado em `src/stores/game-store.ts` usa Zustand e Immer. Antes de alterar a chave `salto` ou os campos persistidos, confira a leitura inicial do tema em `src/app/layout.tsx` e a reidratação em `src/components/game.tsx`. Preserve as partidas salvas.

## Guias locais

- [Componentes](src/components/AGENTS.md) cobre a divisão entre interface genérica e jogo, teclado e modais. Leia também [DESIGN.md](DESIGN.md) ao alterar a interface.
- [Desafios](src/constants/AGENTS.md) explica como atualizar o calendário e regenerar o dicionário.

## Verificação

Rode `npm test`, `npm run typecheck` e `npm run build`. Mantenha os testes Vitest junto do código, com o sufixo `.spec.ts`. Para mudanças no cache, teste também a versão de produção. O registro de `public/sw.js` só ocorre nela.

Atualize o guia correspondente quando mudar uma convenção. Mantenha `CLAUDE.md` apenas com a importação deste arquivo.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
