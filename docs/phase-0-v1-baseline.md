# Fase 0: Baseline do V1

## Objetivo
Transformar a descoberta tecnica da Fase 0 em defaults executaveis para a implementacao do monorepo.

## Escopo funcional do v1
O v1 deve permitir:
- buscar musicas, letras, textos, audios, videos, imagens e arquivos cadastrados no Holyrics
- consultar eventos, programacoes e evento atual
- inserir musicas e midias em playlists de eventos especificos
- criar, editar e deletar eventos e conteudos suportados
- interpretar solicitacoes em linguagem natural em PT-BR
- exigir confirmacao em 2 etapas para mutacoes sensiveis

## Fora do primeiro slice funcional
- uso do endpoint cloud `send/request` como caminho principal
- automacoes externas nao relacionadas ao Holyrics
- suporte multi-tenant
- politicas complexas de permissao por perfil no primeiro commit

## Configuracao minima do ambiente
Variaveis necessarias no `.env`:
- `HOLYRICS_HOST`
- `HOLYRICS_PORT`
- `HOLYRICS_TOKEN`
- `HOLYRICS_AUTH_MODE`
- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `DATABASE_URL`
- `LOG_LEVEL`

Defaults recomendados:
- `HOLYRICS_AUTH_MODE=token`
- `OPENAI_MODEL=gpt-5-mini`
- `DATABASE_URL=file:./data/app.db`
- `LOG_LEVEL=info`

## Convencoes do sistema
### Formato de resposta interno
Todos os casos de uso e tools devem responder no formato:

```json
{
  "ok": true,
  "data": {},
  "error": null,
  "warnings": [],
  "traceId": "..."
}
```

### Politica de mutacoes
- `create`: pode executar direto quando nao houver ambiguidade critica
- `edit`: exige confirmacao quando alterar evento existente, horarios, playlists ou conteudo relevante
- `delete`: sempre exige confirmacao em 2 etapas
- `set_current_event`: tratar como operacao sensivel

### Politica de resolucao de entidades
- nunca inventar `id`
- sempre buscar candidatos antes de mutacao
- quando houver mais de um candidato plausivel, o sistema deve pedir clarificacao
- quando o evento alvo nao for univoco, bloquear execucao

## Lista fechada de tools MCP do v1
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

## Padrões de projeto obrigatorios
- `Hexagonal Architecture`
- `Adapter`
- `Strategy`
- `Command`
- `Factory`
- `Repository`
- `Policy/Guard`
- `Result Object`

## Critérios de saida da Fase 0
A Fase 0 fica pronta quando:
- a versao minima do Holyrics estiver fechada
- o modo de autenticacao padrao estiver fechado
- a lista de tools do v1 estiver fechada
- a politica de confirmacao estiver fechada
- o backlog inicial estiver priorizado
