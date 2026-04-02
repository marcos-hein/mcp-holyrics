# Fase 0: Matriz da API Holyrics

## Objetivo
Consolidar as acoes da API do Holyrics relevantes para o v1 do projeto, com foco em busca, CRUD, playlist, agenda e seguranca operacional.

## Fonte primaria
- Repositorio: https://github.com/holyrics/API-Server
- Documento principal: https://github.com/holyrics/API-Server/blob/main/README.md

## Baseline de compatibilidade
- Versao minima recomendada do Holyrics para o projeto: `v2.26.0`
- Motivo: `event_id` nas operacoes de playlist depende de `v2.26.0+`
- CRUD (`CreateItem`, `EditItem`, `DeleteItem`) esta disponivel a partir de `v2.25.0+`
- `SetCurrentSchedule` esta disponivel a partir de `v2.26.0+`

## Transporte e autenticacao
### Rede local
- Endpoint base: `http://[IP]:[PORT]/api/{action}`
- Metodo: `POST`
- Header: `Content-Type: application/json`
- Autenticacao suportada:
- `token` na query string
- `Auth` + `sid` + `rid` + `dtoken` com hash SHA-256

### Internet
- Endpoint async: `https://api.holyrics.com.br/send/{action}`
- Endpoint request-response: `https://api.holyrics.com.br/request/{action}`
- Headers obrigatorios:
- `api_key`
- `token`

### Politica recomendada para o projeto
- V1 deve operar por rede local
- Auth padrao: `token`
- Auth alternativo: `hash` habilitavel por config
- Suporte internet fica atras de feature flag e nao entra no caminho feliz inicial

## Convencao de erros observada
- Resposta local de sucesso: `{ "status": "ok", "data": ... }`
- Resposta local de erro: `{ "status": "error", "error": "..." }`
- Resposta remota pode retornar:
- erro no envio
- timeout de resposta
- resposta do Holyrics encapsulada em `response`

## Matriz de acoes do v1
| Categoria | Acao Holyrics | Uso no projeto | Premium | Versao minima | Observacoes |
| --- | --- | --- | --- | --- | --- |
| Busca | `GetSongs` | Listar musicas | Nao | `v2.19.0+` | Base para busca estruturada |
| Busca | `SearchLyrics` | Buscar letras e musicas | Nao | `v2.19.0+` | Principal busca textual de musicas |
| Busca | `GetLyrics` | Obter musica/letra detalhada | Nao | `v2.19.0+` | Usado para detalhes apos resolucao |
| Busca | `GetTexts` | Listar textos | Nao | `v2.19.0+` | Apoia busca e resolucao |
| Busca | `SearchText` | Buscar textos | Nao | `v2.21.0+` | Busca textual de textos |
| Busca | `GetText` | Obter texto detalhado | Nao | `v2.19.0+` | Detalhes de texto |
| Busca | `GetAudios` | Listar audios | Nao | `v2.19.0+` | Filtro por pasta e nome |
| Busca | `GetVideos` | Listar videos | Nao | `v2.19.0+` | Mesmo padrao de listagem |
| Busca | `GetImages` | Listar imagens | Nao | `v2.19.0+` | Mesmo padrao de listagem |
| Busca | `GetFiles` | Listar arquivos/PPT | Nao | `v2.19.0+` | Cobre arquivos adicionais |
| Agenda | `GetSchedules` | Programacao mensal | Nao | `v2.19.0+` | Requer `month` e `year` |
| Agenda | `GetEvents` | Listar eventos | Nao | `v2.19.0+` | Base para resolucao de evento |
| Agenda | `GetCurrentSchedule` | Evento/culto atual | Nao | `v2.19.0+` | Permite estado atual |
| Playlist | `AddLyricsToPlaylist` | Inserir musica em evento | Nao | `v2.19.0+` | `event_id` apenas em `v2.26.0+` |
| Playlist | `AddToPlaylist` | Inserir midia em evento | Nao | `v2.19.0+` | Aceita itens compostos |
| Playlist | `GetLyricsPlaylist` | Ler playlist de musicas | Nao | `v2.19.0+` | Estado atual ou do evento selecionado |
| Playlist | `GetMediaPlaylist` | Ler playlist de midias | Nao | `v2.19.0+` | Estado atual ou do evento selecionado |
| Playlist | `SetLyricsPlaylistItem` | Trocar item de musica | Nao | `v2.22.0+` | `event_id` apenas em `v2.26.0+` |
| Playlist | `SetMediaPlaylistItem` | Trocar item de midia | Nao | `v2.22.0+` | `event_id` apenas em `v2.26.0+` |
| Playlist | `RemoveFromLyricsPlaylist` | Remover musica da playlist | Nao | `v2.19.0+` | `event_id` apenas em `v2.26.0+` |
| Playlist | `RemoveFromMediaPlaylist` | Remover midia da playlist | Nao | `v2.19.0+` | `event_id` apenas em `v2.26.0+` |
| Mutacao | `CreateItem` | Criar musica, texto, evento e outros | Sim | `v2.25.0+` | Requer Holyrics Plan e permissao avancada |
| Mutacao | `EditItem` | Editar musica, texto, evento e outros | Sim | `v2.25.0+` | Requer Holyrics Plan e permissao avancada |
| Mutacao | `DeleteItem` | Apagar musica, texto, evento e outros | Sim | `v2.25.0+` | Requer Holyrics Plan e permissao avancada |
| Mutacao | `SetCurrentSchedule` | Selecionar evento atual | Sim | `v2.26.0+` | Requer Holyrics Plan |

## Acoes premium confirmadas
As acoes abaixo exigem assinatura `Holyrics Plan` e liberacao manual em:
`menu arquivo > configuracoes > avancado > javascript > configuracoes > permissoes avancadas`

- `CreateItem`
- `EditItem`
- `DeleteItem`
- `SetCurrentSchedule`
- `AddSongsToSongGroup`
- `RemoveSongsFromSongGroup`

## Mapeamento inicial de subacoes de CRUD
### CreateItem
- `CreateSong`
- `CreateText`
- `CreateTheme`
- `CreateTeam`
- `CreateRole`
- `CreateMember`
- `CreateEvent`
- `CreateSongGroup`

### EditItem
- `EditSong`
- `EditText`
- `EditTheme`
- `EditTeam`
- `EditRole`
- `EditMember`
- `EditEvent`
- `EditSongGroup`

### DeleteItem
- `DeleteSong`
- `DeleteText`
- `DeleteTheme`
- `DeleteTeam`
- `DeleteRole`
- `DeleteMember`
- `DeleteEvent`
- `DeleteSongGroup`

## Implicacoes para a arquitetura
- O adapter do Holyrics deve suportar dois transports: local padrao e remoto via cloud como opcional
- O client deve versionar capacidades, principalmente em torno de `event_id` e `SetCurrentSchedule`
- O dominio deve tratar CRUD como capability opcional, bloqueada quando premium/permissao nao estiverem disponiveis
- O fluxo de playlist deve sempre preferir `event_id`, mas recusar execucao se a versao for menor que `2.26.0`

## Riscos tecnicos identificados
- Em versoes anteriores a `2.26.0`, algumas operacoes de playlist ignoram `event_id` e alteram a playlist atualmente selecionada
- As operacoes premium dependem de licenca e tambem de permissao manual, entao nao basta ter a acao documentada
- O modo internet tem contrato de erro diferente do modo local e nao deve entrar no primeiro slice do produto

## Decisoes fechadas na Fase 0
- Versao minima do projeto: `Holyrics v2.26.0`
- Modo padrao do produto: rede local
- Modo padrao de autenticacao: `token`
- Modo `hash` sera suportado, mas nao como requisito para o primeiro slice funcional
