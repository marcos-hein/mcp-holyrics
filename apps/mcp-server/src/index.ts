import { createReadUseCases } from "@mcp-holyrics/domain";
import { HolyricsClient } from "@mcp-holyrics/holyrics-client";
import { loadConfig } from "@mcp-holyrics/shared";
import type {
  GetEventsInput,
  GetEventsResult,
  GetSchedulesInput,
  GetSchedulesResult,
  SearchLyricsInput,
  SearchLyricsResult,
  SearchMediaInput,
  SearchMediaResult,
  SearchTextsInput,
  SearchTextsResult,
  ToolName
} from "@mcp-holyrics/tool-contracts";

type ToolHandler<TInput, TResult> = (input: TInput) => Promise<TResult>;

type ToolRegistry = {
  get_schedules: ToolHandler<GetSchedulesInput, GetSchedulesResult>;
  get_events: ToolHandler<GetEventsInput, GetEventsResult>;
  search_lyrics: ToolHandler<SearchLyricsInput, SearchLyricsResult>;
  search_texts: ToolHandler<SearchTextsInput, SearchTextsResult>;
  search_media: ToolHandler<SearchMediaInput, SearchMediaResult>;
};

export const createToolRegistry = (): ToolRegistry => {
  const config = loadConfig();
  const client = new HolyricsClient({
    host: config.holyricsHost,
    port: config.holyricsPort,
    token: config.holyricsToken,
    authMode: config.holyricsAuthMode
  });

  const useCases = createReadUseCases({
    getSchedules: (input) => client.getSchedules(input),
    getEvents: (input) => client.getEvents(input),
    searchLyrics: (input) => client.searchLyrics(input),
    searchTexts: (input) => client.searchText(input),
    getAudios: (input) => client.getAudios({ query: input.query }),
    getVideos: (input) => client.getVideos({ query: input.query }),
    getImages: (input) => client.getImages({ query: input.query }),
    getFiles: (input) => client.getFiles({ query: input.query })
  });

  return {
    get_schedules: (input) => useCases.getSchedules(input),
    get_events: (input) => useCases.getEvents(input),
    search_lyrics: (input) => useCases.searchLyrics(input),
    search_texts: (input) => useCases.searchTexts(input),
    search_media: (input) => useCases.searchMedia(input)
  };
};

export const listTools = (): ToolName[] => [
  "get_schedules",
  "get_events",
  "search_lyrics",
  "search_texts",
  "search_media"
];

const bootstrap = () => {
  const registry = createToolRegistry();

  const message = [
    "mcp-server phase 2 ready",
    `registered tools: ${listTools().join(", ")}`,
    `handlers: ${Object.keys(registry).length}`
  ].join(" | ");

  console.log(message);
};

bootstrap();
