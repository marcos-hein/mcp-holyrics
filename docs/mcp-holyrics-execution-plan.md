# Documento de Execucao: MCP Holyrics em fases

## Resumo
Objetivo: entregar um monorepo local em TypeScript que interprete linguagem natural em PT-BR e opere o Holyrics por tools MCP, com busca de midias, CRUD, insercao em eventos/playlists, agendamento e trilha de auditoria.

Principios de execucao:
- priorizar confiabilidade antes de autonomia do LLM,
- implementar primeiro o caminho feliz de consulta e insercao,
- liberar mutacoes criticas so com confirmacao em 2 etapas,
- manter o core todo executavel localmente, com baixo custo.

## Fase 0: Preparacao e validacao tecnica
Objetivo: confirmar ambiente, dependencias reais da API e criterios do v1.

Entregas:
- matriz das acoes do Holyrics usadas no projeto
- definicao da versao minima suportada do Holyrics
- definicao dos segredos/configs necessarios
- backlog inicial priorizado

Checklist:
- mapear no README da API quais acoes cobrem `search`, `create`, `edit`, `delete`, `playlist`, `schedule`
- validar quais acoes exigem plano premium
- definir `.env` minimo: host, porta, token, modo de auth, modelo OpenAI, log level
- definir convencao de erros e resposta padrao `{ ok, data, error, warnings, traceId }`
- fechar lista das tools MCP do v1
- fechar politica de confirmacao para `edit` sensivel e `delete`

Criterio de pronto:
- ninguem do time precisa mais decidir "o que a API suporta" durante a implementacao

## Fase 1: Fundacao do monorepo
Objetivo: preparar a base tecnica e os padroes do projeto.

Entregas:
- workspace `pnpm`
- pipeline `turbo`
- packages e apps baseados na arquitetura definida
- convencoes de lint, tipos, testes e logs

Estrutura alvo:
- `apps/mcp-server`
- `apps/llm-orchestrator`
- `apps/ops-ui`
- `packages/domain`
- `packages/holyrics-client`
- `packages/tool-contracts`
- `packages/scheduler`
- `packages/shared`

Checklist:
- inicializar `pnpm-workspace.yaml`
- configurar `turbo.json`
- criar `tsconfig` base compartilhado
- configurar `eslint` e `prettier` se desejar padronizacao automatica
- configurar `vitest`
- configurar `pino`
- criar `packages/shared` com `config`, `logger`, `errors`, `result`

Criterio de pronto:
- monorepo sobe, testa e resolve imports internos sem acoplamento acidental

## Fase 2: Cliente Holyrics e dominio
Objetivo: isolar a integracao com Holyrics e estabilizar o nucleo do sistema.

Entregas:
- adapter HTTP do Holyrics
- strategies de autenticacao
- casos de uso do dominio
- errors tipados e previsiveis

Padroes obrigatorios aqui:
- `Adapter` no cliente Holyrics
- `Strategy` na autenticacao
- `Application Service` nos casos de uso
- `Result Object` como retorno padrao

Checklist:
- implementar cliente base HTTP com timeout e retry curto
- implementar auth por `token`
- implementar auth por `hash/auth` se necessario no ambiente alvo
- mapear erros da API para erros internos tipados
- criar entidades minimas: `Event`, `MediaItem`, `PlaylistItem`, `ScheduledJob`, `ExecutionRequest`
- criar servicos de dominio para:
- busca
- CRUD
- insercao em playlist
- selecao de evento atual
- criar testes de integracao com mocks da API Holyrics

Criterio de pronto:
- qualquer acao do Holyrics usada pelo sistema pode ser chamada sem depender de MCP ou LLM

Status atual:
- cliente HTTP real implementado com auth `token/hash`, timeout e erros tipados
- metodos de leitura implementados para agenda, eventos, letras, textos e midias
- use cases de leitura implementados no dominio
- testes do client e do dominio cobrindo leitura ja existentes
- proximo corte: fluxo mutavel seguro e/ou servidor MCP real

## Fase 3: Contratos MCP e tools seguras
Objetivo: expor as capacidades como tools previsiveis, tipadas e auditaveis.

Entregas:
- catalogo de tools MCP do v1
- schemas Zod
- policies para confirmacao e idempotencia
- outputs padronizados

Tools do v1:
- `search_lyrics`
- `search_songs`
- `search_texts`
- `search_media`
- `get_events`
- `get_schedules`
- `get_current_schedule`
- `create_item`
- `edit_item`
- `delete_item`
- `add_song_to_event_playlist`
- `add_media_to_event_playlist`
- `set_current_event`
- `schedule_execution`
- `list_scheduled_executions`
- `cancel_scheduled_execution`
- `get_audit_log`
- `prepare_execution_confirmation`
- `confirm_execution`

Checklist:
- definir input/output de cada tool com Zod
- adicionar `requestId` e `idempotencyKey` nas tools mutaveis
- marcar tools criticas com policy de confirmacao
- padronizar warnings para ambiguidade e dados incompletos
- garantir que nenhuma tool aceite texto livre sem schema
- escrever testes por tool para payload valido/invalido

Criterio de pronto:
- MCP server ja consegue operar de forma deterministica mesmo sem o orquestrador LLM

Status atual:
- contratos de leitura ja existem em `packages/tool-contracts`
- `apps/mcp-server` ja possui registry interno para:
- `get_schedules`
- `get_events`
- `search_lyrics`
- `search_texts`
- `search_media`
- ainda falta subir um servidor MCP real usando `@modelcontextprotocol/sdk`

## Fase 4: Orquestrador de linguagem natural
Objetivo: converter frases do usuario em chamadas seguras de tools.

Entregas:
- pipeline NL -> intencao -> entidades -> tool call
- prompts e policies
- mecanismo de desambiguacao

Fluxo obrigatorio:
1. classificar intencao
2. extrair entidades
3. buscar candidatos no Holyrics
4. resolver ambiguidade
5. montar tool call
6. exigir confirmacao se for mutacao critica
7. executar
8. auditar

Checklist:
- definir prompt de sistema com regras operacionais
- implementar classificador de intencao
- implementar resolvedor de entidades
- implementar rotina de desambiguacao por candidatos
- impedir execucao quando faltarem ids confiaveis
- implementar previa humana para `delete` e edicoes sensiveis
- registrar intencao original, interpretacao e tool final
- criar testes e2e com frases reais em PT-BR

Criterio de pronto:
- frases como "coloca a musica X no culto de domingo" e "edita o evento de quarta para 20h" geram fluxo previsivel sem inventar ids

## Fase 5: Scheduler, auditoria e operacao
Objetivo: tornar o sistema utilizavel no dia a dia.

Entregas:
- scheduler persistente em SQLite
- auditoria completa
- comandos operacionais
- servico local gerenciado

Checklist:
- criar tabela `jobs`
- criar tabela `audit_log`
- criar tabela `pending_confirmations`
- implementar worker com retries e lock de execucao
- implementar cancelamento e reexecucao
- implementar consulta de historico
- empacotar com `systemd` ou PM2
- validar startup automatico e restart em falha

Criterio de pronto:
- jobs sobrevivem reinicio do processo e a operacao consegue investigar falhas sem entrar no codigo

## Fase 6: Painel operacional enxuto
Objetivo: dar visibilidade para uso real sem aumentar demais o escopo.

Entregas:
- painel web minimo para jobs, auditoria e confirmacoes
- busca por execucoes e erros
- visao do estado do sistema

Checklist:
- listar jobs agendados
- listar execucoes recentes
- mostrar payload resumido e resultado
- permitir confirmar ou cancelar operacao pendente
- mostrar status do Holyrics e do worker
- manter UI enxuta e focada em operacao

Criterio de pronto:
- operacao diaria nao depende de terminal para tarefas basicas de acompanhamento

## Testes e aceite
Testes minimos por fase:
- Fase 2: integracao do cliente Holyrics
- Fase 3: validacao de schemas e tools
- Fase 4: e2e de linguagem natural
- Fase 5: retries, idempotencia e persistencia de jobs

Cenarios obrigatorios:
- buscar letra por nome parcial
- buscar video, audio e imagem por termo
- criar evento via NL
- editar evento via NL
- deletar item so apos confirmacao
- inserir musica e video no evento correto
- agendar acao futura sem duplicacao
- bloquear execucao ambigua

Aceite final do v1:
- consulta, busca, CRUD, insercao e agendamento funcionando via conversa
- operacoes criticas sempre confirmadas
- logs e auditoria suficientes para suporte
- execucao local estavel por uso continuo

## Assumptions e defaults
- idioma principal: PT-BR
- provedor LLM: OpenAI GPT
- banco local: SQLite
- custo minimo: sem cloud obrigatoria no core
- prioridade do v1: seguranca operacional, previsibilidade e manutencao simples
