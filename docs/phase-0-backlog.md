# Fase 0: Backlog inicial priorizado

## Objetivo
Quebrar o projeto em entregas pequenas e executaveis, reduzindo risco tecnico antes de conectar tudo com LLM.

## Epic 1: Fundacao do monorepo
Prioridade: `P0`

- criar `pnpm-workspace.yaml`
- criar `turbo.json`
- criar `tsconfig` base compartilhado
- configurar `vitest`
- configurar `eslint`
- configurar `pino`
- criar `apps/mcp-server`
- criar `apps/llm-orchestrator`
- criar `packages/shared`
- criar `packages/tool-contracts`

## Epic 2: Integracao Holyrics
Prioridade: `P0`

- [x] implementar client HTTP base do Holyrics
- [x] implementar auth mode `token`
- [x] implementar strategy para auth mode `hash`
- [x] mapear erros locais e remotos para erro tipado
- [x] implementar `GetSchedules`
- [x] implementar `GetEvents`
- [ ] implementar `GetCurrentSchedule`
- [x] implementar `SearchLyrics`
- [x] implementar `SearchText`
- [x] implementar `GetAudios` / `GetVideos` / `GetImages` / `GetFiles`

## Epic 3: Primeiro slice funcional MCP
Prioridade: `P0`

- [x] expor tool `get_schedules`
- [x] expor tool `get_events`
- [x] expor tool `search_media`
- [x] expor tool `search_lyrics`
- [x] expor tool `search_texts`
- validar schemas com `zod`
- padronizar output `{ ok, data, error, warnings, traceId }`
- adicionar logs e `traceId`

## Epic 4: Primeiro slice mutavel seguro
Prioridade: `P1`

- implementar `AddLyricsToPlaylist`
- implementar `AddToPlaylist`
- expor `add_song_to_event_playlist`
- expor `add_media_to_event_playlist`
- validar `event_id` obrigatorio no dominio
- bloquear execucao para Holyrics menor que `2.26.0`
- registrar auditoria das mutacoes

## Epic 5: CRUD premium
Prioridade: `P1`

- implementar `CreateItem`
- implementar `EditItem`
- implementar `DeleteItem`
- suportar `CreateEvent`, `CreateSong`, `CreateText`
- suportar `EditEvent`, `EditSong`, `EditText`
- suportar `DeleteEvent`, `DeleteSong`, `DeleteText`
- validar capability premium no startup
- criar policy de confirmacao em 2 etapas

## Epic 6: Orquestracao por linguagem natural
Prioridade: `P1`

- criar prompt de sistema operacional
- implementar classificador de intencao
- implementar resolvedor de entidades
- implementar desambiguacao
- montar tool calls estruturadas
- impedir mutacao sem ids confiaveis
- implementar fluxo `prepare_execution_confirmation`
- implementar fluxo `confirm_execution`

## Epic 7: Scheduler e auditoria
Prioridade: `P2`

- criar SQLite schema para `jobs`
- criar SQLite schema para `audit_log`
- criar SQLite schema para `pending_confirmations`
- implementar worker com retry
- implementar cancelamento
- implementar consulta de historico

## Epic 8: Painel operacional
Prioridade: `P3`

- listar jobs
- listar execucoes
- mostrar erros
- confirmar operacoes pendentes
- mostrar status do Holyrics

## Ordem recomendada de execucao
1. Epic 1
2. Epic 2
3. Epic 3
4. Epic 4
5. Epic 6
6. Epic 5
7. Epic 7
8. Epic 8

## Justificativa da ordem
- Primeiro validar integracao real e contratos
- Depois provar consulta e insercao em playlist
- So entao adicionar LLM no topo de uma base previsivel
- CRUD premium entra depois da trilha de seguranca e observabilidade
