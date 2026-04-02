# AGENTS.md

## Projeto
`mcp-holyrics` e um monorepo em TypeScript para operar o Holyrics via MCP, com suporte a linguagem natural em PT-BR, busca de midias, CRUD de conteudos/eventos, agendamento e trilha de auditoria.

Este arquivo existe para preservar contexto e padroes do projeto entre sessoes. Ele deve orientar implementacao, revisao e criacao de novos componentes.

## Estado atual
- Fase 0 concluida: descoberta tecnica, baseline do v1 e backlog inicial
- Fase 1 concluida: scaffold do monorepo, `pnpm`, `turbo`, TypeScript, lint e testes validados
- Fase 2 em andamento:
- `packages/holyrics-client` implementado para leitura
- `packages/domain` com use cases de leitura
- `apps/mcp-server` com registry inicial das tools de leitura

## Objetivos do produto
- expor tools MCP para consultar e alterar dados do Holyrics
- interpretar comandos em linguagem natural em PT-BR
- buscar letras, musicas, textos, videos, audios, imagens e arquivos
- operar playlists e eventos com seguranca operacional
- manter baixo custo, rodando localmente junto ao Holyrics

## Arquitetura obrigatoria
- usar `Hexagonal Architecture`
- manter separacao clara entre `apps/` e `packages/`
- `apps/` coordenam interfaces e execucao
- `packages/` concentram dominio, contratos e integracoes

Fluxo esperado:
1. `apps/llm-orchestrator` interpreta a solicitacao
2. `apps/mcp-server` seleciona a tool correta
3. `packages/domain` aplica regras de negocio
4. `packages/holyrics-client` executa a chamada HTTP no Holyrics
5. `packages/scheduler` entra no fluxo quando houver execucao futura
6. `apps/ops-ui` acompanha operacao, auditoria e confirmacoes

## Responsabilidade dos modulos
### `apps/mcp-server`
- registrar e expor tools MCP
- nao chamar a API Holyrics diretamente sem passar pelo dominio e client
- estado atual: registry interno pronto, servidor MCP real ainda nao implementado

### `apps/llm-orchestrator`
- interpretar linguagem natural
- classificar intencao
- resolver entidades
- montar chamadas seguras de tools

### `apps/ops-ui`
- exibir jobs, auditoria, status e confirmacoes
- nao concentrar regra de negocio

### `packages/shared`
- `config`, `logger`, `errors`, `result`
- `loadConfig()` deve ser o ponto unico para ler configuracao de ambiente

### `packages/tool-contracts`
- contratos de entrada e saida das tools
- `requestId`, `idempotencyKey` e tipos compartilhados

### `packages/domain`
- entidades
- casos de uso
- politicas de seguranca
- confirmacao
- resolucao de ambiguidade

### `packages/holyrics-client`
- encapsular toda chamada HTTP ao Holyrics
- implementar auth `token` e `hash`
- mapear erros e capacidades da API
- estado atual: leitura implementada para agenda, eventos, letras, textos e midias

### `packages/scheduler`
- jobs agendados
- retries
- idempotencia
- coordenacao com auditoria

## Regras de implementacao
- nao acessar a API do Holyrics diretamente de `apps/`
- tools MCP devem ser schema-first e tipadas
- nunca inventar `id`
- sempre buscar candidatos antes de mutacoes
- bloquear execucao quando houver ambiguidade relevante
- preferir `event_id` em operacoes de playlist
- recusar operacoes de playlist por evento em versoes menores que `v2.26.0`
- tratar CRUD premium como capability opcional

## Regras de seguranca operacional
- `delete` sempre exige confirmacao em 2 etapas
- `edit` exige confirmacao quando alterar horarios, evento existente, playlist ou conteudo relevante
- `set_current_event` deve ser tratado como sensivel
- registrar auditoria de mutacoes e confirmacoes
- idempotencia deve existir em operacoes mutaveis e agendadas

## Compatibilidade e integracao Holyrics
- versao minima do projeto: `Holyrics v2.26.0`
- modo padrao: rede local
- auth padrao: `token`
- auth alternativo suportado: `hash`
- endpoints cloud do Holyrics nao entram no primeiro slice funcional

CRUD premium exige:
- `Holyrics Plan`
- permissao avancada habilitada no Holyrics

## Convencoes de codigo
- TypeScript com `strict`
- ASCII por padrao
- comentarios apenas quando realmente agregarem contexto
- evitar logica de negocio em componentes de interface
- preferir nomes explicitos e contratos pequenos

## Convencoes de contrato
Formato padrao de retorno interno:

```json
{
  "ok": true,
  "data": {},
  "error": null,
  "warnings": [],
  "traceId": "..."
}
```

Todos os fluxos mutaveis devem considerar:
- `requestId`
- `idempotencyKey`
- `traceId`

## Ordem recomendada de implementacao
1. `packages/holyrics-client`
2. tools MCP de leitura: `get_schedules`, `get_events`, `search_lyrics`, `search_texts`, `search_media`
3. servidor MCP real em `apps/mcp-server`
4. primeiro fluxo mutavel seguro: adicionar musica/midia em evento
5. orquestracao por linguagem natural
6. CRUD premium
7. scheduler e auditoria persistente
8. `ops-ui`

## O que evitar
- acoplar MCP diretamente ao client HTTP
- deixar LLM decidir ids sem resolucao estruturada
- introduzir cloud como caminho principal cedo demais
- espalhar regras premium pelo codigo sem uma capability clara
- executar mutacoes criticas sem confirmacao

## Referencias
- [README.md](./README.md)
- [mcp-holyrics-execution-plan.md](./docs/mcp-holyrics-execution-plan.md)
- [phase-0-api-matrix.md](./docs/phase-0-api-matrix.md)
- [phase-0-v1-baseline.md](./docs/phase-0-v1-baseline.md)
- [phase-0-backlog.md](./docs/phase-0-backlog.md)
